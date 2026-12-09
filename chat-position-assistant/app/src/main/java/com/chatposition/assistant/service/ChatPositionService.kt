package com.chatposition.assistant.service

import android.accessibilityservice.AccessibilityService
import android.graphics.Rect
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.accessibility.AccessibilityEvent
import android.view.accessibility.AccessibilityNodeInfo
import com.chatposition.assistant.core.AppState
import com.chatposition.assistant.core.Edge
import com.chatposition.assistant.core.Jump
import com.chatposition.assistant.core.JumpDetector
import com.chatposition.assistant.core.Mode
import com.chatposition.assistant.core.Prefs
import com.chatposition.assistant.core.RestorePlanner
import com.chatposition.assistant.core.ScrollSample
import com.chatposition.assistant.core.StepRestorer

/**
 * Service d'accessibilité limité à Snapchat (voir accessibility_config.xml).
 *
 * Ce qu'il fait : lit les nombres des événements de défilement, détecte un
 * saut automatique vers le bas, affiche un indicateur, et peut faire défiler
 * la liste en arrière avec les actions d'accessibilité standard.
 *
 * Ce qu'il ne fait pas : il ne lit jamais le texte (getText,
 * getContentDescription), n'empêche pas Snapchat de défiler, ne modifie pas
 * Snapchat et n'envoie rien sur le réseau (pas de permission Internet).
 */
class ChatPositionService : AccessibilityService() {

    private val handler = Handler(Looper.getMainLooper())
    private lateinit var prefs: Prefs
    private lateinit var overlay: Overlay
    private val detector = JumpDetector()

    private var lastNode: AccessibilityNodeInfo? = null
    private var lastSample: ScrollSample? = null
    private var pendingJump: Jump? = null

    // Retour en cours
    private var restorer: StepRestorer? = null
    private var restoreKey: String? = null
    private var restoreTarget = 0
    private val checkRunnable = Runnable { restoreCheck() }

    override fun onServiceConnected() {
        prefs = Prefs(this)
        overlay = Overlay(this, onReturn = { startRestore(manual = true) }, onCancel = { stopRestore("annulé"); overlay.hide() })
        AppState.update { it.copy(serviceConnected = true) }
        AppState.add("SERVICE connecté")
    }

    override fun onUnbind(intent: android.content.Intent?): Boolean {
        AppState.update { it.copy(serviceConnected = false) }
        AppState.add("SERVICE déconnecté")
        handler.removeCallbacksAndMessages(null)
        if (::overlay.isInitialized) overlay.hide()
        return super.onUnbind(intent)
    }

    override fun onInterrupt() {}

    override fun onAccessibilityEvent(event: AccessibilityEvent) {
        if (event.packageName?.toString() != SNAPCHAT) return
        when (event.eventType) {
            AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED -> {
                AppState.update { it.copy(lastSnapchatSeen = System.currentTimeMillis()) }
                AppState.add("WINDOW cls=${short(event.className)}")
            }
            AccessibilityEvent.TYPE_VIEW_SCROLLED -> onScroll(event)
        }
    }

    private fun onScroll(event: AccessibilityEvent) {
        if (!prefs.monitoring) return
        val src: AccessibilityNodeInfo? = event.source
        val viewId = src?.viewIdResourceName ?: ""
        val rect = Rect()
        src?.getBoundsInScreen(rect)
        val sample = ScrollSample(
            timeMs = System.currentTimeMillis(),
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
        AppState.update { it.copy(lastMode = sample.mode, lastSnapchatSeen = sample.timeMs) }

        if (src != null) {
            lastNode = src
            lastSample = sample
        }

        if (restorer != null) {
            if (sample.containerKey == restoreKey) {
                handler.removeCallbacks(checkRunnable)
                handler.postDelayed(checkRunnable, SETTLE_MS)
            }
            return
        }

        detector.requireGrowth = !prefs.highSensitivity
        val jump = detector.onSample(sample) ?: return
        pendingJump = jump
        AppState.update { it.copy(jumpsDetected = it.jumpsDetected + 1) }
        AppState.add(
            "JUMP lecture=${jump.reading.coord} -> ${jump.landed.coord} bord=${jump.bottomEdge} " +
                "taille ${jump.reading.size}->${jump.landed.size}"
        )
        if (prefs.autoReturn) {
            // On attend que l'animation de Snapchat se termine avant de remonter.
            handler.postDelayed({ startRestore(manual = false) }, AUTO_DELAY_MS)
            overlay.showRestoring()
        } else {
            overlay.showJumpDetected()
        }
    }

    private fun startRestore(manual: Boolean) {
        val jump = pendingJump
        val current = lastSample
        if (jump == null || current == null || current.containerKey != jump.landed.containerKey) {
            overlay.showResult(false, "ما لقيتش المحادثة")
            return
        }
        restoreTarget = RestorePlanner.target(jump.reading, current, jump.bottomEdge)
        restoreKey = current.containerKey
        restorer = StepRestorer(restoreTarget)
        detector.suppressed = true
        overlay.showRestoring()
        AppState.add("RESTORE début (${if (manual) "bouton" else "auto"}) cible=$restoreTarget depuis=${current.coord}")

        // 1) Si la liste accepte « aller à la position », un seul appel suffit.
        val node = lastNode
        if (current.mode == Mode.INDEX && node != null && node.refresh() &&
            node.actionList.any { it.id == AccessibilityNodeInfo.AccessibilityAction.ACTION_SCROLL_TO_POSITION.id }
        ) {
            val args = Bundle().apply {
                putInt(AccessibilityNodeInfo.ACTION_ARGUMENT_ROW_INT, restoreTarget)
                putInt(AccessibilityNodeInfo.ACTION_ARGUMENT_COLUMN_INT, 0)
            }
            val ok = node.performAction(AccessibilityNodeInfo.AccessibilityAction.ACTION_SCROLL_TO_POSITION.id, args)
            AppState.add("RESTORE scrollToPosition -> $ok")
        }
        // 2) Sinon (ou en plus), vérification puis pas à pas.
        handler.removeCallbacks(checkRunnable)
        handler.postDelayed(checkRunnable, SETTLE_MS)
    }

    private fun restoreCheck() {
        val r = restorer ?: return
        val current = lastSample
        if (current == null || current.containerKey != restoreKey) {
            finishRestore(false, "المحادثة تبدلت"); return
        }
        when (val d = r.next(current)) {
            is StepRestorer.Decision.Done -> finishRestore(true, if (d.exact) "رجعت لبلاصتك" else "رجعت قريب من بلاصتك")
            is StepRestorer.Decision.GiveUp -> finishRestore(false, "ما قدرتش نرجّعك (${d.reason})")
            is StepRestorer.Decision.Step -> {
                val node = lastNode
                val ok = node != null && node.refresh() && node.performAction(
                    if (d.forward) AccessibilityNodeInfo.ACTION_SCROLL_FORWARD else AccessibilityNodeInfo.ACTION_SCROLL_BACKWARD
                )
                AppState.add("RESTORE pas ${r.steps} ${if (d.forward) "forward" else "backward"} -> $ok (pos=${current.coord} cible=$restoreTarget)")
                if (!ok) {
                    // L'action peut échouer au bord : le restorer inversera le sens.
                    handler.postDelayed(checkRunnable, SETTLE_MS)
                } else {
                    handler.postDelayed(checkRunnable, STEP_TIMEOUT_MS)
                }
            }
        }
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
        restorer = null
        restoreKey = null
        pendingJump = null
        // On laisse retomber les derniers événements avant de réarmer la détection.
        handler.postDelayed({ detector.suppressed = false; detector.reset() }, SETTLE_MS)
    }

    private fun short(cls: CharSequence?): String = cls?.toString()?.substringAfterLast('.') ?: "?"

    companion object {
        const val SNAPCHAT = "com.snapchat.android"
        private const val SETTLE_MS = 350L
        private const val STEP_TIMEOUT_MS = 700L
        private const val AUTO_DELAY_MS = 600L
    }
}
