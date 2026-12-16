package com.chatposition.assistant.service

import android.accessibilityservice.AccessibilityService
import android.animation.ValueAnimator
import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.PixelFormat
import android.graphics.Rect
import android.graphics.RectF
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.view.WindowManager
import android.view.animation.LinearInterpolator
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView

/**
 * Fenêtres affichées par-dessus Snapchat, de type TYPE_ACCESSIBILITY_OVERLAY :
 * réservées aux services d'accessibilité, sans la permission
 * « afficher par-dessus les autres applis ».
 *
 *  - bandeau : messages en anglais (« Jumped to latest », « Back »…)
 *  - point vert discret : visible seulement quand une conversation est ouverte
 *  - surlignage : cadre lumineux qui clignote sur l'élément retrouvé
 */
class Overlay(
    private val service: AccessibilityService,
    private val onReturn: () -> Unit,
    private val onCancel: () -> Unit,
) {
    private val wm = service.getSystemService(Context.WINDOW_SERVICE) as WindowManager
    private val handler = Handler(Looper.getMainLooper())

    private fun dp(v: Int) = TypedValue.applyDimension(
        TypedValue.COMPLEX_UNIT_DIP, v.toFloat(), service.resources.displayMetrics
    ).toInt()

    private fun params(w: Int, h: Int, touchable: Boolean) = WindowManager.LayoutParams(
        w, h,
        WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
        WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
            WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN or
            (if (touchable) 0 else WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE),
        PixelFormat.TRANSLUCENT,
    ).apply {
        if (Build.VERSION.SDK_INT >= 28) {
            layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
        }
    }

    // ---------------- Bandeau ----------------

    private var banner: LinearLayout? = null
    private lateinit var label: TextView
    private lateinit var action: Button
    private val hideBannerRunnable = Runnable { hideBanner() }

    private fun ensureBanner() {
        if (banner != null) return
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
        val close = Button(service).apply {
            text = "✕"
            textSize = 14f
            minWidth = dp(44)
            setOnClickListener { onCancel() }
        }
        banner = LinearLayout(service).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            background = bg
            layoutDirection = View.LAYOUT_DIRECTION_LTR
            setPadding(dp(14), dp(6), dp(6), dp(6))
            addView(label)
            addView(action)
            addView(close)
        }
        val lp = params(WindowManager.LayoutParams.WRAP_CONTENT, WindowManager.LayoutParams.WRAP_CONTENT, true).apply {
            gravity = Gravity.TOP or Gravity.CENTER_HORIZONTAL
            y = dp(120)
        }
        runCatching { wm.addView(banner, lp) }.onFailure { banner = null }
    }

    private fun show(text: String, actionText: String?, autoHideMs: Long) {
        ensureBanner()
        if (banner == null) return
        label.text = text
        if (actionText == null) action.visibility = View.GONE
        else { action.visibility = View.VISIBLE; action.text = actionText }
        handler.removeCallbacks(hideBannerRunnable)
        if (autoHideMs > 0) handler.postDelayed(hideBannerRunnable, autoHideMs)
    }

    fun showJumpDetected() = show("↓ Jumped to latest", "↩ Back", 10_000)

    fun showRestoring() = show("↩ Taking you back…", null, 0)

    fun showResult(ok: Boolean, msg: String) = show(if (ok) "✓ $msg" else "⚠ $msg", null, if (ok) 2_500 else 4_000)

    /** Échec ou retour automatique bloqué par l'anti-boucle : bouton de secours. */
    fun showFailed(msg: String) = show("⚠ $msg", "↩ Try again", 10_000)

    fun hideBanner() {
        handler.removeCallbacks(hideBannerRunnable)
        banner?.let { runCatching { wm.removeView(it) } }
        banner = null
    }

    // ---------------- Point « actif » ----------------

    private var dot: View? = null

    fun showDot() {
        if (dot != null) return
        val v = View(service).apply {
            background = GradientDrawable().apply {
                shape = GradientDrawable.OVAL
                setColor(Color.parseColor("#B322C55E"))
                setStroke(dp(1), Color.parseColor("#80FFFFFF"))
            }
        }
        val lp = params(dp(9), dp(9), false).apply {
            gravity = Gravity.TOP or Gravity.END
            x = dp(6)
            y = dp(64)
        }
        runCatching { wm.addView(v, lp); dot = v }
    }

    fun hideDot() {
        dot?.let { runCatching { wm.removeView(it) } }
        dot = null
    }

    // ---------------- Surlignage clignotant ----------------

    private var glow: GlowView? = null
    private var glowAnimator: ValueAnimator? = null

    /** Fait clignoter un cadre lumineux autour de `screenRect` (coordonnées écran). */
    fun highlight(screenRect: Rect, blinks: Int = 2) {
        hideHighlight()
        val v = GlowView(service, RectF(screenRect), dp(3).toFloat(), dp(14).toFloat())
        val lp = params(WindowManager.LayoutParams.MATCH_PARENT, WindowManager.LayoutParams.MATCH_PARENT, false).apply {
            gravity = Gravity.TOP or Gravity.START
            flags = flags or WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS
        }
        if (runCatching { wm.addView(v, lp) }.isFailure) return
        glow = v
        // 0 → 1 → 0, `blinks` fois.
        val values = FloatArray(blinks * 2 + 1) { if (it % 2 == 0) 0f else 1f }
        glowAnimator = ValueAnimator.ofFloat(*values).apply {
            duration = 650L * blinks
            interpolator = LinearInterpolator()
            addUpdateListener { v.level = it.animatedValue as Float; v.invalidate() }
            start()
        }
        handler.postDelayed({ hideHighlight() }, 650L * blinks + 100)
    }

    fun hideHighlight() {
        glowAnimator?.cancel(); glowAnimator = null
        glow?.let { runCatching { wm.removeView(it) } }
        glow = null
    }

    fun hideAll() { hideBanner(); hideDot(); hideHighlight() }

    private class GlowView(ctx: Context, private val target: RectF, stroke: Float, private val radius: Float) : View(ctx) {
        var level = 0f
        private val fill = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.FILL; color = Color.parseColor("#FACC15") }
        private val border = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.STROKE; strokeWidth = stroke; color = Color.parseColor("#FDE047") }
        private val loc = IntArray(2)
        private val r = RectF()

        override fun onDraw(canvas: Canvas) {
            // La fenêtre peut être décalée (barre d'état, encoche) : on se recale sur l'écran.
            getLocationOnScreen(loc)
            r.set(target); r.offset(-loc[0].toFloat(), -loc[1].toFloat()); r.inset(2f, 2f)
            fill.alpha = (level * 70).toInt()
            border.alpha = (level * 255).toInt()
            canvas.drawRoundRect(r, radius, radius, fill)
            canvas.drawRoundRect(r, radius, radius, border)
        }
    }
}
