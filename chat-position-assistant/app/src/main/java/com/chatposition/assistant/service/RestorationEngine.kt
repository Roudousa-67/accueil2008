package com.chatposition.assistant.service

import android.graphics.Rect
import android.os.Bundle
import android.os.Handler
import android.view.accessibility.AccessibilityNodeInfo
import android.view.accessibility.AccessibilityNodeInfo.AccessibilityAction
import com.chatposition.assistant.core.AppState
import com.chatposition.assistant.core.Mode
import com.chatposition.assistant.core.ScrollSample
import com.chatposition.assistant.core.StepRestorer
import com.chatposition.assistant.core.VisibleItem

/**
 * Ramène la liste vers la cible, puis vérifie.
 *
 * 1. « aller à la position » si la liste l'accepte ;
 * 2. sinon pages précédente/suivante, sens vérifié à chaque pas ;
 * 3. vérification : l'élément repéré est-il visible ? Si non, une 2e passe ;
 * 4. l'élément est affiché en entier (ACTION_SHOW_ON_SCREEN), ses bornes sont rendues.
 *
 * Bornes : 2 passes, 60 pas par passe, 8 s au total. Aucune autre action que le
 * défilement : jamais de clic, donc jamais d'effet sur la lecture d'un vocal.
 */
class RestorationEngine(
    private val handler: Handler,
    private val container: () -> AccessibilityNodeInfo?,
    private val sample: () -> ScrollSample?,
    private val items: (AccessibilityNodeInfo, ScrollSample) -> List<Pair<AccessibilityNodeInfo, VisibleItem>>,
    private val onDone: (Result) -> Unit,
) {
    data class Result(val ok: Boolean, val exact: Boolean, val bounds: Rect?, val reason: String, val passes: Int, val steps: Int)

    var active = false
        private set
    private var key = ""
    private var target = 0
    private var focusIndex: Int? = null
    private var restorer: StepRestorer? = null
    private var passes = 0
    private var totalSteps = 0

    private val check = Runnable { safe { step() } }
    private val timeout = Runnable { safe { finish(false, false, null, "timeout") } }

    fun start(target: Int, key: String, focusIndex: Int?) {
        cancelCallbacks()
        this.target = target; this.key = key; this.focusIndex = focusIndex
        active = true; passes = 0; totalSteps = 0
        handler.postDelayed(timeout, TOTAL_TIMEOUT_MS)
        newPass()
    }

    fun cancel(reason: String) {
        if (!active) return
        AppState.add("RESTORE annulé : $reason")
        cancelCallbacks()
        active = false
    }

    /** Un défilement de la liste suivie : attendre qu'elle se pose avant de vérifier. */
    fun onScroll(eventKey: String) {
        if (!active || eventKey != key) return
        handler.removeCallbacks(check)
        handler.postDelayed(check, SETTLE_MS)
    }

    private fun newPass() {
        passes++
        restorer = StepRestorer(target)
        val c = container()
        val s = sample()
        AppState.add("RESTORE passe $passes cible=$target depuis=${s?.coord} repère=${focusIndex ?: "aucun"}")
        if (c != null && s?.mode == Mode.INDEX &&
            c.actionList.any { it.id == AccessibilityAction.ACTION_SCROLL_TO_POSITION.id }
        ) {
            val args = Bundle().apply {
                putInt(AccessibilityNodeInfo.ACTION_ARGUMENT_ROW_INT, target)
                putInt(AccessibilityNodeInfo.ACTION_ARGUMENT_COLUMN_INT, 0)
            }
            AppState.add("RESTORE scrollToPosition -> ${c.performAction(AccessibilityAction.ACTION_SCROLL_TO_POSITION.id, args)}")
        }
        handler.removeCallbacks(check)
        handler.postDelayed(check, SETTLE_MS)
    }

    private fun step() {
        if (!active) return
        val r = restorer ?: return
        val s = sample()
        if (s == null || s.containerKey != key) { finish(false, false, null, "conversation changée"); return }
        when (val d = r.next(s)) {
            is StepRestorer.Decision.Done -> verify(s)
            is StepRestorer.Decision.GiveUp -> retryOrFail(d.reason)
            is StepRestorer.Decision.Step -> {
                totalSteps++
                val c = container()
                val ok = c != null && c.performAction(
                    if (d.forward) AccessibilityNodeInfo.ACTION_SCROLL_FORWARD else AccessibilityNodeInfo.ACTION_SCROLL_BACKWARD
                )
                AppState.add("RESTORE pas ${r.steps} ${if (d.forward) "forward" else "backward"} -> $ok (pos=${s.coord} cible=$target)")
                handler.postDelayed(check, if (ok) STEP_TIMEOUT_MS else SETTLE_MS)
            }
        }
    }

    private fun retryOrFail(reason: String) {
        if (passes < MAX_PASSES) { AppState.add("RESTORE reprise : $reason"); newPass() }
        else finish(false, false, null, reason)
    }

    /** Arrivé : l'élément repéré est-il vraiment à l'écran ? */
    private fun verify(s: ScrollSample) {
        val idx = focusIndex
        val c = container()
        if (idx == null || c == null) { finish(true, false, null, "position approchée (pas de repère)"); return }
        val item = items(c, s).firstOrNull { it.second.index == idx }?.first
        if (item == null) {
            if (passes < MAX_PASSES) { AppState.add("RESTORE vérif : repère #$idx pas visible, 2e passe"); newPass() }
            else finish(true, false, null, "repère #$idx pas retrouvé, position approchée")
            return
        }
        item.performAction(AccessibilityAction.ACTION_SHOW_ON_SCREEN.id)
        handler.postDelayed({
            safe {
                val b = Rect()
                if (item.refresh()) item.getBoundsInScreen(b)
                val box = container()?.let { NodeTools.bounds(it) }
                val visible = !b.isEmpty && box != null && b.intersect(box)
                finish(true, visible, if (visible) b else null, if (visible) "repère #$idx visible" else "repère #$idx hors cadre")
            }
        }, SETTLE_MS)
    }

    private fun finish(ok: Boolean, exact: Boolean, bounds: Rect?, reason: String) {
        if (!active) return
        cancelCallbacks()
        active = false
        onDone(Result(ok, exact, bounds, reason, passes, totalSteps))
    }

    private fun cancelCallbacks() {
        handler.removeCallbacks(check)
        handler.removeCallbacks(timeout)
    }

    private inline fun safe(block: () -> Unit) {
        try { block() } catch (e: RuntimeException) {
            AppState.add("ERREUR restauration : ${e.javaClass.simpleName}")
            AppState.update { it.copy(lastError = "restauration : ${e.javaClass.simpleName}") }
            if (active) finish(false, false, null, "erreur interne")
        }
    }

    companion object {
        const val SETTLE_MS = 250L
        private const val STEP_TIMEOUT_MS = 500L
        private const val TOTAL_TIMEOUT_MS = 8_000L
        private const val MAX_PASSES = 2
    }
}
