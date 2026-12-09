package com.chatposition.assistant.service

import android.accessibilityservice.AccessibilityService
import android.graphics.Color
import android.graphics.PixelFormat
import android.graphics.drawable.GradientDrawable
import android.os.Handler
import android.os.Looper
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.view.WindowManager
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView

/**
 * Petit bandeau affiché par-dessus Snapchat avec une fenêtre
 * TYPE_ACCESSIBILITY_OVERLAY : réservée aux services d'accessibilité,
 * elle ne demande pas la permission « afficher par-dessus les autres applis ».
 */
class Overlay(
    private val service: AccessibilityService,
    private val onReturn: () -> Unit,
    private val onCancel: () -> Unit,
) {
    private val wm = service.getSystemService(AccessibilityService.WINDOW_SERVICE) as WindowManager
    private val handler = Handler(Looper.getMainLooper())
    private var root: LinearLayout? = null
    private lateinit var label: TextView
    private lateinit var action: Button
    private lateinit var close: Button
    private val hideRunnable = Runnable { hide() }

    private fun dp(v: Int) = TypedValue.applyDimension(
        TypedValue.COMPLEX_UNIT_DIP, v.toFloat(), service.resources.displayMetrics
    ).toInt()

    private fun ensure() {
        if (root != null) return
        val bg = GradientDrawable().apply {
            setColor(Color.parseColor("#E61E293B"))
            cornerRadius = dp(22).toFloat()
        }
        label = TextView(service).apply {
            setTextColor(Color.WHITE)
            textSize = 14f
            setPadding(dp(6), 0, dp(10), 0)
        }
        action = Button(service).apply {
            textSize = 14f
            isAllCaps = false
            setOnClickListener { onReturn() }
        }
        close = Button(service).apply {
            text = "✕"
            textSize = 14f
            minWidth = dp(44)
            setOnClickListener { onCancel() }
        }
        root = LinearLayout(service).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            background = bg
            setPadding(dp(14), dp(6), dp(6), dp(6))
            addView(label)
            addView(action)
            addView(close)
        }
        val lp = WindowManager.LayoutParams(
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
                WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
            PixelFormat.TRANSLUCENT,
        ).apply {
            gravity = Gravity.TOP or Gravity.CENTER_HORIZONTAL
            y = dp(120)
        }
        wm.addView(root, lp)
    }

    private fun show(text: String, actionText: String?, autoHideMs: Long) {
        ensure()
        label.text = text
        if (actionText == null) action.visibility = View.GONE
        else { action.visibility = View.VISIBLE; action.text = actionText }
        handler.removeCallbacks(hideRunnable)
        if (autoHideMs > 0) handler.postDelayed(hideRunnable, autoHideMs)
    }

    fun showJumpDetected() = show("↓ المحادثة هبطت وحدها", "↩ رجّعني", 10_000)

    fun showRestoring() = show("↩ راني نرجّعك…", null, 0)

    fun showResult(ok: Boolean, msg: String) = show(if (ok) "✓ $msg" else "⚠ $msg", null, if (ok) 2_500 else 5_000)

    fun hide() {
        handler.removeCallbacks(hideRunnable)
        root?.let { runCatching { wm.removeView(it) } }
        root = null
    }
}
