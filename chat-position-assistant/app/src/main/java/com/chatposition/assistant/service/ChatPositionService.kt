package com.chatposition.assistant.service

import android.accessibilityservice.AccessibilityService
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.view.accessibility.AccessibilityEvent
import android.view.accessibility.AccessibilityNodeInfo
import com.chatposition.assistant.core.AppState
import com.chatposition.assistant.core.Edge
import com.chatposition.assistant.core.Focus
import com.chatposition.assistant.core.FocusKind
import com.chatposition.assistant.core.FocusTracker
import com.chatposition.assistant.core.Jump
import com.chatposition.assistant.core.JumpDetector
import com.chatposition.assistant.core.Mode
import com.chatposition.assistant.core.Prefs
import com.chatposition.assistant.core.RecoveryController
import com.chatposition.assistant.core.RestorePlanner
import com.chatposition.assistant.core.ScrollSample

/**
 * Service d'accessibilité (AccessibilityServiceManager + ConversationStateManager).
 *
 * Actif seulement dans une conversation Snapchat (ScreenDetector). Il lit des
 * nombres de défilement et la structure des éléments visibles ; jamais de texte.
 * Il ne fait que défiler : aucun clic, aucun message envoyé, aucune conversation
 * ouverte. Il n'empêche pas Snapchat de descendre : il détecte le saut et ramène.
 *
 * Fiabilité : chaque entrée (événement, minuterie) est protégée contre les
 * exceptions, car Android coupe un service d'accessibilité qui plante.
 */
class ChatPositionService : AccessibilityService() {

    private val handler = Handler(Looper.getMainLooper())
    private lateinit var prefs: Prefs
    private lateinit var overlay: Overlay
    private lateinit var screen: ScreenDetector
    private lateinit var engine: RestorationEngine
    private val detector = JumpDetector()
    private val focus = FocusTracker()
    private val recovery = RecoveryController()
    private var ready = false

    // Conversation
    private var inChat = false
    private var notChatChecks = 0
    private var lastChatCheckMs = 0L

    // Liste des messages suivie
    private var container: AccessibilityNodeInfo? = null
    private var containerKey: String? = null
    private var lastSample: ScrollSample? = null
    private var lastScrollMs = 0L
    private var learnedBottom: Pair<String, Edge>? = null
    private var lastFocusLog = ""

    // Saut détecté
    private var pendingJump: Jump? = null
    private var pendingFocus: Focus? = null
    private var autoPending = false

    private val autoStart = Runnable { safe("auto") { autoPending = false; startRestore(manual = false) } }
    private val tickRunnable = object : Runnable {
        override fun run() {
            safe("tick") { tick() }
            if (inChat) handler.postDelayed(this, TICK_MS)
        }
    }

    // ------------------------------------------------------------------
    // Cycle de vie
    // ------------------------------------------------------------------

    public override fun onServiceConnected() {
        safe("connexion") {
            handler.removeCallbacksAndMessages(null)
            prefs = Prefs(this)
            screen = ScreenDetector(resources.displayMetrics.heightPixels)
            overlay = Overlay(this, onReturn = { safe("bouton") { startRestore(manual = true) } }, onCancel = {
                safe("annuler") { engine.cancel("annulé par l'utilisateur"); afterRestore(); overlay.hideBanner() }
            })
            engine = RestorationEngine(
                handler,
                container = { freshContainer() },
                sample = { currentSample() },
                items = { c, s -> NodeTools.visibleItems(c, s, bottomFor(s.containerKey), false) },
                onDone = { r -> safe("fin retour") { onRestoreDone(r) } },
            )
            resetConversation()
            ready = true
            AppState.update {
                it.copy(serviceConnected = true, connectedSince = System.currentTimeMillis(), lastError = null,
                    jumps = prefs.statJumps, ok = prefs.statOk, failed = prefs.statFailed)
            }
            AppState.add("SERVICE connecté (Android ${Build.VERSION.RELEASE}, ${Build.MODEL})")
            // Snapchat est peut-être déjà ouvert sur une conversation.
            handler.postDelayed({ safe("démarrage") { checkChat(force = true) } }, 500)
        }
    }

    override fun onUnbind(intent: android.content.Intent?): Boolean {
        shutdown("service délié par Android")
        return super.onUnbind(intent)
    }

    override fun onDestroy() {
        shutdown("service arrêté")
        super.onDestroy()
    }

    override fun onInterrupt() {
        AppState.add("SERVICE interrompu par Android")
    }

    private fun shutdown(reason: String) {
        if (!ready) return
        ready = false
        handler.removeCallbacksAndMessages(null)
        runCatching { overlay.hideAll() }
        inChat = false
        AppState.update { it.copy(serviceConnected = false, inChat = false, restoring = false, snapchatForeground = false,
            disconnections = it.disconnections + 1) }
        AppState.add("SERVICE déconnecté : $reason")
    }

    // ------------------------------------------------------------------
    // Événements
    // ------------------------------------------------------------------

    override fun onAccessibilityEvent(event: AccessibilityEvent) {
        if (!ready) return
        safe("événement ${event.eventType}") {
            if (event.packageName?.toString() != SNAPCHAT) return@safe
            if (!prefs.monitoring) { if (inChat) leaveChat("surveillance coupée"); return@safe }
            when (event.eventType) {
                AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED -> {
                    AppState.update { it.copy(lastSnapchatSeen = System.currentTimeMillis()) }
                    log("WINDOW cls=${short(event.className)}", verbose = true)
                    // Laisser l'écran se construire avant de le reconnaître.
                    handler.postDelayed({ safe("fenêtre") { checkChat(force = true) } }, 300)
                }
                // Snapchat n'annonce pas toujours l'ouverture d'une conversation comme
                // une nouvelle fenêtre : on regarde aussi les changements de contenu,
                // au plus une fois toutes les 2 s, et seulement hors conversation.
                AccessibilityEvent.TYPE_WINDOW_CONTENT_CHANGED ->
                    if (!inChat && System.currentTimeMillis() - lastChatCheckMs > 2_000) checkChat(force = true)
                AccessibilityEvent.TYPE_VIEW_SCROLLED -> onScroll(event)
                AccessibilityEvent.TYPE_VIEW_CLICKED, AccessibilityEvent.TYPE_VIEW_LONG_CLICKED -> onTap(event)
            }
        }
    }

    // ------------------------------------------------------------------
    // Conversation ouverte ? (SnapchatScreenDetector)
    // ------------------------------------------------------------------

    private fun checkChat(force: Boolean = false): Boolean {
        val now = System.currentTimeMillis()
        if (!force && now - lastChatCheckMs < 1_000) return inChat
        lastChatCheckMs = now
        val v = screen.evaluate(rootInActiveWindow, prefs.chatOnly)
        AppState.update { it.copy(snapchatForeground = v.foreground) }
        if (v.chat) {
            notChatChecks = 0
            if (!inChat) enterChat(v.reason)
            return true
        }
        if (inChat) {
            notChatChecks++
            overlay.hideDot()   // jamais de point vert hors conversation
            if (notChatChecks == 2) {
                // Peut-être une autre conversation : on oublie les repères de l'ancienne.
                resetAnchors()
            }
            if ((!v.foreground && notChatChecks >= 2) || notChatChecks >= 3) leaveChat(v.reason)
        }
        return inChat
    }

    private fun enterChat(reason: String) {
        inChat = true
        notChatChecks = 0
        resetAnchors()
        AppState.update { it.copy(inChat = true) }
        log("CHAT ouvert ($reason)")
        if (prefs.showDot) overlay.showDot()
        // Liste repérée par le détecteur d'écran : point de départ sans attendre un défilement.
        screen.list?.let { adoptContainer(it) }
        handler.removeCallbacks(tickRunnable)
        handler.postDelayed(tickRunnable, TICK_MS)
    }

    private fun leaveChat(reason: String) {
        if (!inChat) return
        inChat = false
        log("CHAT quitté : $reason")
        handler.removeCallbacks(tickRunnable)
        handler.removeCallbacks(autoStart)
        if (engine.active) engine.cancel(reason)
        overlay.hideAll()
        resetConversation()
        AppState.update { it.copy(inChat = false, restoring = false) }
    }

    private fun resetAnchors() {
        detector.reset(); focus.reset(); recovery.reset()
        pendingJump = null; pendingFocus = null; autoPending = false
        lastFocusLog = ""
        AppState.update { it.copy(lastFocus = "—") }
    }

    private fun resetConversation() {
        resetAnchors()
        container = null; containerKey = null; lastSample = null; learnedBottom = null
        screen.forget()
    }

    /** Toutes les secondes, seulement pendant qu'une conversation est ouverte. */
    private fun tick() {
        if (!prefs.monitoring) { leaveChat("surveillance coupée"); return }
        checkChat(force = true)
        if (!inChat) return
        if (prefs.showDot) overlay.showDot() else overlay.hideDot()
        if (engine.active || autoPending) return
        if (System.currentTimeMillis() - lastScrollMs < SETTLE_SNAPSHOT_MS) return
        snapshot()
    }

    // ------------------------------------------------------------------
    // Liste suivie
    // ------------------------------------------------------------------

    private fun adoptContainer(node: AccessibilityNodeInfo) {
        val key = NodeTools.keyOf(node)
        if (key != containerKey) { detector.reset(); focus.reset() }
        container = node; containerKey = key
        NodeTools.sampleFromNode(node, key, System.currentTimeMillis())?.let { s ->
            if (lastSample == null || lastSample?.mode == Mode.INDEX) lastSample = s
            detector.seed(s)
        }
    }

    /** Liste à jour, ou retrouvée si Snapchat l'a recréée. */
    private fun freshContainer(): AccessibilityNodeInfo? {
        val c = container
        if (c != null && c.refresh()) return c
        val key = containerKey ?: return null
        val found = NodeTools.findContainer(rootInActiveWindow, key, resources.displayMetrics.heightPixels * 2 / 5) ?: return null
        log("LISTE retrouvée après recréation")
        container = found
        containerKey = NodeTools.keyOf(found)
        return found
    }

    /** Position la plus fraîche : lue sur la liste si possible, sinon le dernier événement. */
    private fun currentSample(): ScrollSample? {
        val c = freshContainer()
        val key = containerKey
        if (c != null && key != null) {
            NodeTools.sampleFromNode(c, key, System.currentTimeMillis())?.let { fromNode ->
                val ev = lastSample
                if (ev == null || ev.mode == Mode.INDEX) return fromNode
            }
        }
        return lastSample
    }

    private fun bottomFor(key: String): Edge = learnedBottom?.takeIf { it.first == key }?.second ?: Edge.HIGH

    /** Relevé périodique de la liste posée : point de départ du détecteur et repère « où j'étais ». */
    private fun snapshot() {
        val c = freshContainer() ?: run { screen.list?.let { adoptContainer(it) }; return }
        val key = containerKey ?: return
        val now = System.currentTimeMillis()
        val fromNode = NodeTools.sampleFromNode(c, key, now)
        if (fromNode != null && (lastSample == null || lastSample?.mode == Mode.INDEX)) {
            trackInsertions(lastSample, fromNode)
            lastSample = fromNode
            detector.seed(fromNode)
        }
        val s = lastSample ?: return
        // En bas de la conversation, inutile de suivre « où je suis ».
        if (s.atEdge() != null && s.atEdge() == bottomFor(key)) return
        val items = NodeTools.visibleItems(c, s, bottomFor(key), withProgress = prefs.voiceProtection).map { it.second }
        focus.onSnapshot(items, NodeTools.bounds(c).centerY(), s.size, key, now)
        focus.best(key, now, prefs.voiceProtection)?.let { f ->
            val label = "${f.kind}#${f.index}"
            if (label != lastFocusLog) {
                lastFocusLog = label
                AppState.update { it.copy(lastFocus = label) }
                log("REPÈRE $label" + if (f.kind == FocusKind.PLAYING) " (protection vocal active)" else "")
            }
        }
        if (prefs.voiceProtection && items.none { it.progress != null } && lastFocusLog.isNotEmpty() && !progressInfoReported) {
            progressInfoReported = true
            log("INFO : aucune barre de progression exposée par Snapchat ici (vocal suivi par l'appui seulement)")
        }
    }
    private var progressInfoReported = false

    /** Éléments insérés avant ceux qu'on voit (historique, liste inversée) : décaler les repères. */
    private fun trackInsertions(prev: ScrollSample?, s: ScrollSample) {
        if (prev == null || prev.containerKey != s.containerKey || prev.mode != Mode.INDEX || s.mode != Mode.INDEX) return
        val d = s.itemCount - prev.itemCount
        val fd = s.fromIndex - prev.fromIndex
        if (d > 0 && kotlin.math.abs(fd - d) <= 1) {
            focus.shift(s.containerKey, d)
            log("DÉCALAGE repères +$d (éléments insérés avant la zone lue)", verbose = true)
        }
    }

    // ------------------------------------------------------------------
    // Défilement (AutomaticJumpDetector)
    // ------------------------------------------------------------------

    private fun onScroll(event: AccessibilityEvent) {
        if (!inChat) {
            if (!prefs.chatOnly || checkChat()) { if (!inChat) enterChat("défilement") } else return
        }
        val src: AccessibilityNodeInfo = event.source ?: return
        val rect = NodeTools.bounds(src)
        // Seule la grande liste des messages compte (pas une rangée de médias ou d'autocollants).
        if (rect.height() < resources.displayMetrics.heightPixels * 2 / 5) return
        val key = NodeTools.keyOf(src)
        val now = System.currentTimeMillis()
        var sample = ScrollSample(
            timeMs = now, containerKey = key,
            fromIndex = event.fromIndex, toIndex = event.toIndex, itemCount = event.itemCount,
            scrollY = event.scrollY, maxScrollY = event.maxScrollY, viewportPx = rect.height(),
        )
        if (sample.mode == Mode.NONE) NodeTools.sampleFromNode(src, key, now)?.let { sample = it }
        val dy = if (Build.VERSION.SDK_INT >= 28) event.scrollDeltaY.toString() else "?"
        log(
            "SCROLL id=${(src.viewIdResourceName ?: "").substringAfter(":id/")} from=${sample.fromIndex} to=${sample.toIndex} " +
                "n=${sample.itemCount} y=${sample.scrollY}/${sample.maxScrollY} dy=$dy mode=${sample.mode} bord=${sample.atEdge()}",
            verbose = true,
        )
        AppState.update { it.copy(lastMode = sample.mode, lastSnapchatSeen = now) }
        if (sample.mode == Mode.NONE) return

        if (key != containerKey) { detector.reset(); focus.reset() }
        trackInsertions(lastSample, sample)
        container = src; containerKey = key; lastSample = sample; lastScrollMs = now

        if (engine.active) { engine.onScroll(key); return }
        if (autoPending) {
            // Attendre la fin de l'animation de Snapchat, puis remonter tout de suite.
            handler.removeCallbacks(autoStart)
            handler.postDelayed(autoStart, RestorationEngine.SETTLE_MS)
            return
        }

        detector.requireGrowth = !prefs.highSensitivity
        detector.knownBottom = learnedBottom?.takeIf { it.first == key }?.second
        val jump = detector.onSample(sample) ?: return
        onJump(jump, now)
    }

    private fun onJump(jump: Jump, now: Long) {
        val key = jump.landed.containerKey
        learnedBottom = key to jump.bottomEdge
        pendingJump = jump
        pendingFocus = focus.best(key, jump.reading.timeMs + 600, prefs.voiceProtection)
        prefs.statJumps = prefs.statJumps + 1
        AppState.update { it.copy(jumps = prefs.statJumps) }
        log(
            "SAUT détecté lecture=${jump.reading.coord} -> ${jump.landed.coord} bord=${jump.bottomEdge} " +
                "taille ${jump.reading.size}->${jump.landed.size} confiance=${"%.2f".format(jump.confidence)} (${jump.signals}) " +
                "repère=${pendingFocus?.let { "${it.kind}#${it.index}" } ?: "aucun"}"
        )
        when {
            !prefs.autoReturn -> overlay.showJumpDetected()
            !recovery.allowAuto(now) -> {
                log("ANTI-BOUCLE : 3 retours automatiques en 30 s, retour automatique suspendu")
                if (prefs.emergencyButton) overlay.showJumpDetected()
            }
            else -> {
                autoPending = true
                overlay.showRestoring()
                handler.removeCallbacks(autoStart)
                handler.postDelayed(autoStart, RestorationEngine.SETTLE_MS)
            }
        }
    }

    // ------------------------------------------------------------------
    // « Où j'étais » (ReadingPositionTracker + VoiceMessageProtectionEngine)
    // ------------------------------------------------------------------

    private fun onTap(event: AccessibilityEvent) {
        if (!inChat) return
        val c = freshContainer() ?: return
        val s = lastSample ?: return
        val src = event.source ?: return
        val item = NodeTools.itemAncestor(src, c)
        if (item == null) {
            // Appui sous la liste = zone de saisie (envoyer, champ…) : un envoi est probable.
            if (NodeTools.bounds(src).top >= NodeTools.bounds(c).bottom - 4) {
                detector.onSendTap(System.currentTimeMillis())
                log("APPUI zone de saisie", verbose = true)
            }
            return
        }
        val key = containerKey ?: return
        val idx = NodeTools.indexOf(item, c, s, bottomFor(key)) ?: return
        val voice = prefs.voiceProtection && NodeTools.progressOf(item) != null
        focus.onTapped(idx, s.size, key, System.currentTimeMillis(), voice)
        val label = "${if (voice) FocusKind.VOICE_TAPPED else FocusKind.TAPPED}#$idx"
        lastFocusLog = label
        AppState.update { it.copy(lastFocus = label) }
        log("REPÈRE $label (appui)")
    }

    // ------------------------------------------------------------------
    // Retour (PositionRestorationEngine + RecoveryController)
    // ------------------------------------------------------------------

    private fun startRestore(manual: Boolean) {
        if (engine.active) return
        val jump = pendingJump
        val current = currentSample()
        if (!inChat || jump == null || current == null || current.containerKey != jump.landed.containerKey) {
            overlay.showResult(false, "Nothing to restore here"); return
        }
        val f = pendingFocus
        val focusIdx = f?.let { FocusTracker.currentIndex(it, current.size, jump.bottomEdge) }
        val target = if (focusIdx != null && current.mode == Mode.INDEX) focusIdx.coerceIn(0, maxOf(0, current.itemCount - 1))
        else RestorePlanner.target(jump.reading, current, jump.bottomEdge)
        if (!manual) recovery.record(System.currentTimeMillis())
        detector.suppressed = true
        AppState.update { it.copy(restoring = true) }
        overlay.showRestoring()
        log("RETOUR ${if (manual) "manuel" else "automatique"} vers $target (repère ${f?.kind ?: "aucun"})")
        engine.start(target, current.containerKey, if (current.mode == Mode.INDEX) focusIdx else null)
    }

    private fun onRestoreDone(r: RestorationEngine.Result) {
        log("RETOUR fin ok=${r.ok} exact=${r.exact} passes=${r.passes} pas=${r.steps} : ${r.reason}")
        if (r.ok) prefs.statOk = prefs.statOk + 1 else prefs.statFailed = prefs.statFailed + 1
        AppState.update { it.copy(restoring = false, ok = prefs.statOk, failed = prefs.statFailed) }
        val kind = pendingFocus?.kind
        if (r.ok) {
            if (r.bounds != null && prefs.highlight) overlay.highlight(r.bounds, blinks = 2)
            overlay.showResult(true, when {
                !r.exact -> "Back near where you were"
                kind?.isVoice == true -> "Back to your voice note"
                kind == FocusKind.TAPPED -> "Back to the message you tapped"
                else -> "Back to where you were"
            })
            pendingJump = null
        } else if (prefs.emergencyButton) {
            overlay.showFailed("Couldn't go back")
        } else {
            overlay.showResult(false, "Couldn't go back")
        }
        afterRestore()
    }

    private fun afterRestore() {
        AppState.update { it.copy(restoring = false) }
        handler.postDelayed({
            safe("réarmement") {
                detector.suppressed = false
                detector.reset()
                // Point de départ = là où on est revenu, pour le prochain saut.
                currentSample()?.let { detector.seed(it.copy(timeMs = System.currentTimeMillis())) }
            }
        }, RestorationEngine.SETTLE_MS)
    }

    // ------------------------------------------------------------------
    // Divers
    // ------------------------------------------------------------------

    private fun log(line: String, verbose: Boolean = false) {
        if (verbose && ::prefs.isInitialized && !prefs.verboseLog) return
        AppState.add(line)
    }

    /** Une exception ne doit jamais faire planter le service (Android le couperait). */
    private inline fun safe(where: String, block: () -> Unit) {
        try {
            block()
        } catch (e: RuntimeException) {
            AppState.add("ERREUR $where : ${e.javaClass.simpleName} ${e.message?.take(80) ?: ""}")
            AppState.update { it.copy(lastError = "$where : ${e.javaClass.simpleName}") }
        }
    }

    private fun short(cls: CharSequence?): String = cls?.toString()?.substringAfterLast('.') ?: "?"

    companion object {
        const val SNAPCHAT = "com.snapchat.android"
        private const val TICK_MS = 1_000L
        private const val SETTLE_SNAPSHOT_MS = 600L
    }
}
