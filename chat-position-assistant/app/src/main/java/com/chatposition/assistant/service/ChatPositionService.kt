package com.chatposition.assistant.service

import android.accessibilityservice.AccessibilityService
import android.graphics.Rect
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.accessibility.AccessibilityEvent
import android.view.accessibility.AccessibilityNodeInfo
import android.view.accessibility.AccessibilityNodeInfo.AccessibilityAction
import com.chatposition.assistant.core.AppState
import com.chatposition.assistant.core.Edge
import com.chatposition.assistant.core.Focus
import com.chatposition.assistant.core.FocusKind
import com.chatposition.assistant.core.FocusTracker
import com.chatposition.assistant.core.Jump
import com.chatposition.assistant.core.JumpDetector
import com.chatposition.assistant.core.Mode
import com.chatposition.assistant.core.Prefs
import com.chatposition.assistant.core.RestorePlanner
import com.chatposition.assistant.core.ScrollSample
import com.chatposition.assistant.core.StepRestorer
import com.chatposition.assistant.core.VisibleItem

/**
 * Service d'accessibilité limité à Snapchat (voir accessibility_config.xml),
 * et — par défaut — actif seulement quand une conversation est ouverte.
 *
 * Il lit : des nombres de défilement, la structure des éléments visibles
 * (bornes à l'écran, index, valeur d'une barre de progression), la présence
 * d'un champ de saisie. Il ne lit jamais le texte (getText,
 * getContentDescription), n'empêche pas Snapchat de défiler, ne modifie pas
 * Snapchat et n'envoie rien sur le réseau (pas de permission Internet).
 */
class ChatPositionService : AccessibilityService() {

    private val handler = Handler(Looper.getMainLooper())
    private lateinit var prefs: Prefs
    private lateinit var overlay: Overlay
    private val detector = JumpDetector()
    private val focus = FocusTracker()

    // Conversation
    private var inChat = false
    private var chatCheckedAt = 0L
    private var notChatTicks = 0
    private var composer: AccessibilityNodeInfo? = null

    // Liste de messages suivie
    private var lastNode: AccessibilityNodeInfo? = null
    private var lastSample: ScrollSample? = null
    private var lastScrollMs = 0L
    private var learnedBottom: Pair<String, Edge>? = null

    // Saut détecté / retour
    private var pendingJump: Jump? = null
    private var pendingFocus: Focus? = null
    private var autoPending = false
    private var restorer: StepRestorer? = null
    private var restoreKey: String? = null
    private var restoreTarget = 0
    private var lastFocusLog = ""

    private val checkRunnable = Runnable { restoreCheck() }
    private val autoStartRunnable = Runnable { autoPending = false; startRestore(manual = false) }
    private val tickRunnable = object : Runnable {
        override fun run() { tick(); if (inChat) handler.postDelayed(this, TICK_MS) }
    }

    override fun onServiceConnected() {
        prefs = Prefs(this)
        overlay = Overlay(this, onReturn = { startRestore(manual = true) }, onCancel = {
            stopRestore("annulé"); overlay.hideBanner()
        })
        AppState.update { it.copy(serviceConnected = true) }
        AppState.add("SERVICE connecté")
    }

    override fun onUnbind(intent: android.content.Intent?): Boolean {
        AppState.update { it.copy(serviceConnected = false, inChat = false) }
        AppState.add("SERVICE déconnecté")
        handler.removeCallbacksAndMessages(null)
        if (::overlay.isInitialized) overlay.hideAll()
        return super.onUnbind(intent)
    }

    override fun onInterrupt() {}

    override fun onAccessibilityEvent(event: AccessibilityEvent) {
        if (event.packageName?.toString() != SNAPCHAT) return
        if (!prefs.monitoring) { if (inChat) leaveChat("surveillance coupée"); return }
        when (event.eventType) {
            AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED -> {
                AppState.update { it.copy(lastSnapchatSeen = System.currentTimeMillis()) }
                AppState.add("WINDOW cls=${short(event.className)}")
                // Laisser l'écran se construire avant de chercher le champ de saisie.
                handler.postDelayed({ refreshChatState(force = true) }, 350)
            }
            AccessibilityEvent.TYPE_VIEW_SCROLLED -> onScroll(event)
            AccessibilityEvent.TYPE_VIEW_CLICKED, AccessibilityEvent.TYPE_VIEW_LONG_CLICKED -> onTap(event)
        }
    }

    // ------------------------------------------------------------------
    // Conversation ouverte ?
    // ------------------------------------------------------------------

    /**
     * Une conversation = fenêtre Snapchat au premier plan avec un champ de saisie.
     * On ne la considère fermée qu'après plusieurs confirmations, pour qu'un menu
     * (appui long sur un message) ou un instant sans fenêtre ne remette pas tout à zéro.
     */
    private fun refreshChatState(force: Boolean = false): Boolean {
        val now = System.currentTimeMillis()
        if (!force && now - chatCheckedAt < CHAT_CACHE_MS) return inChat
        chatCheckedAt = now
        val root = rootInActiveWindow
        val foreground = root != null && root.packageName?.toString() == SNAPCHAT
        val chat = foreground && (!prefs.chatOnly || hasEditableField(root!!))
        when {
            chat -> { notChatTicks = 0; if (!inChat) enterChat() }
            inChat -> {
                notChatTicks++
                if (!foreground && notChatTicks >= 2) leaveChat("Snapchat quitté")
                else if (foreground && notChatTicks >= 4) leaveChat("conversation fermée")
            }
        }
        return inChat
    }

    private fun hasEditableField(root: AccessibilityNodeInfo): Boolean {
        composer?.let { c -> if (c.refresh() && c.isEditable && c.windowId == root.windowId && c.isVisibleToUser) return true }
        composer = null
        val queue = ArrayDeque<AccessibilityNodeInfo>()
        queue.add(root)
        var seen = 0
        while (queue.isNotEmpty() && seen < 600) {
            val n = queue.removeFirst(); seen++
            if (n.isEditable) { composer = n; return true }
            for (i in 0 until n.childCount) n.getChild(i)?.let { queue.add(it) }
        }
        return false
    }

    private fun enterChat() {
        inChat = true
        notChatTicks = 0
        AppState.update { it.copy(inChat = true) }
        AppState.add("CHAT ouvert")
        if (prefs.showDot) overlay.showDot()
        handler.removeCallbacks(tickRunnable)
        handler.postDelayed(tickRunnable, TICK_MS)
    }

    private fun leaveChat(reason: String) {
        if (!inChat) return
        inChat = false
        AppState.update { it.copy(inChat = false) }
        AppState.add("CHAT fermé : $reason")
        handler.removeCallbacks(tickRunnable)
        handler.removeCallbacks(autoStartRunnable)
        autoPending = false
        if (restorer != null) stopRestore(reason)
        overlay.hideAll()
        detector.reset(); focus.reset()
        lastNode = null; lastSample = null; pendingJump = null; pendingFocus = null; composer = null
    }

    /** Toutes les secondes, seulement pendant qu'une conversation est ouverte. */
    private fun tick() {
        if (!prefs.monitoring) { leaveChat("surveillance coupée"); return }
        refreshChatState(force = true)
        if (!inChat) return
        if (prefs.showDot) overlay.showDot() else overlay.hideDot()
        val now = System.currentTimeMillis()
        val sample = lastSample ?: return
        if (restorer != null || autoPending || now - lastScrollMs < SETTLE_SNAPSHOT_MS) return
        // Inutile de suivre « où je suis » quand je suis déjà en bas.
        if (sample.atEdge() != null && sample.atEdge() == bottomEdgeFor(sample.containerKey)) return
        snapshot(sample, now)
    }

    // ------------------------------------------------------------------
    // Défilement
    // ------------------------------------------------------------------

    private fun onScroll(event: AccessibilityEvent) {
        if (prefs.chatOnly && !refreshChatState()) return
        if (!inChat) enterChat()
        val src: AccessibilityNodeInfo? = event.source
        val viewId = src?.viewIdResourceName ?: ""
        val rect = Rect()
        src?.getBoundsInScreen(rect)
        val now = System.currentTimeMillis()
        val sample = ScrollSample(
            timeMs = now,
            containerKey = "${event.windowId}|${event.className}|$viewId",
            fromIndex = event.fromIndex,
            toIndex = event.toIndex,
            itemCount = event.itemCount,
            scrollY = event.scrollY,
            maxScrollY = event.maxScrollY,
            viewportPx = rect.height(),
        )
        val dy = if (Build.VERSION.SDK_INT >= 28) event.scrollDeltaY.toString() else "?"
        AppState.add(
            "SCROLL cls=${short(event.className)} id=${viewId.substringAfter(":id/")} " +
                "from=${sample.fromIndex} to=${sample.toIndex} n=${sample.itemCount} " +
                "y=${sample.scrollY}/${sample.maxScrollY} dy=$dy h=${sample.viewportPx} mode=${sample.mode} edge=${sample.atEdge()}"
        )
        AppState.update { it.copy(lastMode = sample.mode, lastSnapchatSeen = now) }
        if (sample.mode == Mode.NONE) return   // ex. : défilement horizontal ou liste sans position
        // Seule la grande liste des messages compte (pas une petite rangée de médias ou d'autocollants).
        if (rect.height() < resources.displayMetrics.heightPixels * 2 / 5) return

        if (src != null) { lastNode = src; lastSample = sample }
        lastScrollMs = now

        if (restorer != null) {
            if (sample.containerKey == restoreKey) {
                handler.removeCallbacks(checkRunnable)
                handler.postDelayed(checkRunnable, SETTLE_MS)
            }
            return
        }
        if (autoPending) {
            // Attendre que l'animation de Snapchat soit finie, puis remonter tout de suite.
            handler.removeCallbacks(autoStartRunnable)
            handler.postDelayed(autoStartRunnable, SETTLE_MS)
            return
        }

        detector.requireGrowth = !prefs.highSensitivity
        val jump = detector.onSample(sample) ?: return
        pendingJump = jump
        learnedBottom = jump.landed.containerKey to jump.bottomEdge
        pendingFocus = focus.best(jump.landed.containerKey, beforeMs = jump.reading.timeMs + 600)
        AppState.update { it.copy(jumpsDetected = it.jumpsDetected + 1) }
        AppState.add(
            "JUMP lecture=${jump.reading.coord} -> ${jump.landed.coord} bord=${jump.bottomEdge} " +
                "taille ${jump.reading.size}->${jump.landed.size} repère=${pendingFocus?.let { "${it.kind}#${it.index}" } ?: "aucun"}"
        )
        if (prefs.autoReturn) {
            autoPending = true
            overlay.showRestoring()
            handler.removeCallbacks(autoStartRunnable)
            handler.postDelayed(autoStartRunnable, SETTLE_MS)
        } else {
            overlay.showJumpDetected()
        }
    }

    private fun bottomEdgeFor(key: String): Edge =
        learnedBottom?.takeIf { it.first == key }?.second ?: Edge.HIGH

    // ------------------------------------------------------------------
    // « Où j'étais » : élément touché, vocal en lecture, ou milieu de l'écran
    // ------------------------------------------------------------------

    private fun onTap(event: AccessibilityEvent) {
        if (prefs.chatOnly && !refreshChatState()) return
        val container = lastNode ?: return
        val sample = lastSample ?: return
        val src = event.source ?: return
        val item = itemAncestor(src, container) ?: return
        val idx = indexOf(item, container, sample) ?: return
        focus.onTapped(idx, sample.size, sample.containerKey, System.currentTimeMillis())
        logFocus("TAPPED#$idx")
    }

    /** Remonte depuis le nœud touché jusqu'à l'enfant direct de la liste. */
    private fun itemAncestor(node: AccessibilityNodeInfo, container: AccessibilityNodeInfo): AccessibilityNodeInfo? {
        var cur = node
        repeat(25) {
            val p = cur.parent ?: return null
            if (p == container) return cur
            cur = p
        }
        return null
    }

    private fun children(container: AccessibilityNodeInfo): List<Pair<AccessibilityNodeInfo, Rect>> =
        (0 until minOf(container.childCount, 40)).mapNotNull { i ->
            container.getChild(i)?.let { c -> c to Rect().also { c.getBoundsInScreen(it) } }
        }.filter { !it.second.isEmpty }.sortedBy { it.second.top }

    /** Index d'adaptateur : donné par la liste si elle le fournit, sinon déduit de l'ordre à l'écran. */
    private fun indexOf(item: AccessibilityNodeInfo, container: AccessibilityNodeInfo, sample: ScrollSample): Int? {
        item.collectionItemInfo?.rowIndex?.takeIf { it >= 0 }?.let { return it }
        if (sample.mode != Mode.INDEX) return null
        val r = Rect().also { item.getBoundsInScreen(it) }
        val pos = children(container).indexOfFirst { it.second == r }.takeIf { it >= 0 } ?: return null
        return if (bottomEdgeFor(sample.containerKey) == Edge.LOW) sample.toIndex - pos else sample.fromIndex + pos
    }

    private fun visibleItems(container: AccessibilityNodeInfo, sample: ScrollSample): List<Pair<AccessibilityNodeInfo, VisibleItem>> {
        val kids = children(container)
        val reversed = bottomEdgeFor(sample.containerKey) == Edge.LOW
        return kids.mapIndexedNotNull { pos, (node, r) ->
            val idx = node.collectionItemInfo?.rowIndex?.takeIf { it >= 0 }
                ?: if (sample.mode == Mode.INDEX) (if (reversed) sample.toIndex - pos else sample.fromIndex + pos) else null
            idx?.let { node to VisibleItem(it, r.top, r.bottom, progressOf(node)) }
        }
    }

    /** Valeur d'une barre de progression (vocal) dans l'élément : seulement un nombre. */
    private fun progressOf(item: AccessibilityNodeInfo): Float? {
        val stack = ArrayDeque<Pair<AccessibilityNodeInfo, Int>>()
        stack.add(item to 0)
        var seen = 0
        while (stack.isNotEmpty() && seen < 80) {
            val (n, depth) = stack.removeLast(); seen++
            n.rangeInfo?.let { return it.current }
            if (depth < 8) for (i in 0 until n.childCount) n.getChild(i)?.let { stack.add(it to depth + 1) }
        }
        return null
    }

    private fun snapshot(sample: ScrollSample, now: Long) {
        val container = lastNode ?: return
        if (!container.refresh()) return
        val items = visibleItems(container, sample).map { it.second }
        val r = Rect().also { container.getBoundsInScreen(it) }
        focus.onSnapshot(items, r.centerY(), sample.size, sample.containerKey, now)
        val best = focus.best(sample.containerKey, now)
        logFocus(best?.let { "${it.kind}#${it.index}" } ?: "—", items.count { it.progress != null })
    }

    private fun logFocus(label: String, withProgress: Int = -1) {
        if (label == lastFocusLog) return
        lastFocusLog = label
        AppState.update { it.copy(lastFocus = label) }
        AppState.add("FOCUS $label" + if (withProgress >= 0) " (barres de progression visibles=$withProgress)" else "")
    }

    // ------------------------------------------------------------------
    // Retour
    // ------------------------------------------------------------------

    private fun startRestore(manual: Boolean) {
        val jump = pendingJump
        val current = lastSample
        if (jump == null || current == null || current.containerKey != jump.landed.containerKey) {
            overlay.showResult(false, "Chat not found"); return
        }
        val f = pendingFocus
        restoreTarget = if (f != null && current.mode == Mode.INDEX)
            FocusTracker.currentIndex(f, current.size, jump.bottomEdge).coerceIn(0, maxOf(0, current.itemCount - 1))
        else RestorePlanner.target(jump.reading, current, jump.bottomEdge)
        restoreKey = current.containerKey
        restorer = StepRestorer(restoreTarget)
        detector.suppressed = true
        overlay.showRestoring()
        AppState.add("RESTORE début (${if (manual) "bouton" else "auto"}) cible=$restoreTarget depuis=${current.coord} repère=${f?.kind}")

        // 1) Si la liste accepte « aller à la position », un seul appel suffit.
        val node = lastNode
        if (current.mode == Mode.INDEX && node != null && node.refresh() &&
            node.actionList.any { it.id == AccessibilityAction.ACTION_SCROLL_TO_POSITION.id }
        ) {
            val args = Bundle().apply {
                putInt(AccessibilityNodeInfo.ACTION_ARGUMENT_ROW_INT, restoreTarget)
                putInt(AccessibilityNodeInfo.ACTION_ARGUMENT_COLUMN_INT, 0)
            }
            AppState.add("RESTORE scrollToPosition -> ${node.performAction(AccessibilityAction.ACTION_SCROLL_TO_POSITION.id, args)}")
        }
        // 2) Sinon (ou en plus), vérification puis pas à pas.
        handler.removeCallbacks(checkRunnable)
        handler.postDelayed(checkRunnable, SETTLE_MS)
    }

    private fun restoreCheck() {
        val r = restorer ?: return
        val current = lastSample
        if (current == null || current.containerKey != restoreKey) { finishRestore(false, "Chat changed"); return }
        when (val d = r.next(current)) {
            is StepRestorer.Decision.Done -> revealFocus(current, d.exact)
            is StepRestorer.Decision.GiveUp -> finishRestore(false, "Couldn't go back (${d.reason})")
            is StepRestorer.Decision.Step -> {
                val node = lastNode
                val ok = node != null && node.refresh() && node.performAction(
                    if (d.forward) AccessibilityNodeInfo.ACTION_SCROLL_FORWARD else AccessibilityNodeInfo.ACTION_SCROLL_BACKWARD
                )
                AppState.add("RESTORE pas ${r.steps} ${if (d.forward) "forward" else "backward"} -> $ok (pos=${current.coord} cible=$restoreTarget)")
                handler.postDelayed(checkRunnable, if (ok) STEP_TIMEOUT_MS else SETTLE_MS)
            }
        }
    }

    /** Arrivé près de la cible : montrer l'élément en entier, puis le faire clignoter. */
    private fun revealFocus(current: ScrollSample, exact: Boolean) {
        val f = pendingFocus
        val container = lastNode
        if (f == null || container == null || !container.refresh()) {
            finishRestore(true, if (exact) "Back to where you were" else "Back near where you were"); return
        }
        val wanted = if (current.mode == Mode.INDEX) restoreTarget
        else FocusTracker.currentIndex(f, current.size, pendingJump?.bottomEdge ?: Edge.HIGH)
        val item = visibleItems(container, current).firstOrNull { it.second.index == wanted }?.first
        if (item == null) {
            finishRestore(true, "Back near where you were"); return
        }
        item.performAction(AccessibilityAction.ACTION_SHOW_ON_SCREEN.id)
        val kind = f.kind
        handler.postDelayed({
            val bounds = Rect()
            if (item.refresh()) item.getBoundsInScreen(bounds)
            val box = Rect().also { container.getBoundsInScreen(it) }
            if (prefs.highlight && !bounds.isEmpty && bounds.intersect(box)) overlay.highlight(bounds, blinks = 2)
            finishRestore(true, when (kind) {
                FocusKind.PLAYING -> "Back to your voice note"
                FocusKind.TAPPED -> "Back to the message you tapped"
                FocusKind.CENTER -> "Back to where you were"
            })
        }, SETTLE_MS)
    }

    private fun finishRestore(ok: Boolean, msg: String) {
        AppState.add("RESTORE fin ok=$ok : $msg")
        AppState.update { if (ok) it.copy(restoresOk = it.restoresOk + 1) else it.copy(restoresFailed = it.restoresFailed + 1) }
        stopRestore(null)
        overlay.showResult(ok, msg)
    }

    private fun stopRestore(reason: String?) {
        if (reason != null) AppState.add("RESTORE arrêt : $reason")
        handler.removeCallbacks(checkRunnable)
        handler.removeCallbacks(autoStartRunnable)
        autoPending = false
        restorer = null
        restoreKey = null
        pendingJump = null
        // Le repère reste valable : je suis revenu dessus.
        // On laisse retomber les derniers événements avant de réarmer la détection.
        handler.postDelayed({
            detector.suppressed = false
            detector.reset()
            // Point de départ = là où on est revenu, pour détecter le prochain saut correctement.
            lastSample?.let { detector.onSample(it.copy(timeMs = System.currentTimeMillis())) }
        }, SETTLE_MS)
    }

    private fun short(cls: CharSequence?): String = cls?.toString()?.substringAfterLast('.') ?: "?"

    companion object {
        const val SNAPCHAT = "com.snapchat.android"
        private const val SETTLE_MS = 250L
        private const val STEP_TIMEOUT_MS = 500L
        private const val TICK_MS = 1_000L
        private const val CHAT_CACHE_MS = 1_500L
        private const val SETTLE_SNAPSHOT_MS = 600L
    }
}
