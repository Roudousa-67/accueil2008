package dz.flash.sor3a;

import android.content.Context;
import android.hardware.camera2.CameraCharacteristics;
import android.hardware.camera2.CameraManager;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;
import android.os.SystemClock;

/** Joue un motif sur le flash arrière. Tout se passe sur le fil principal. */
final class Flasher {
    private static Flasher instance;

    static synchronized Flasher get(Context c) {
        if (instance == null) instance = new Flasher(c.getApplicationContext());
        return instance;
    }

    /** Dernier état du téléphone connu (TelephonyManager.EXTRA_STATE_*), mis à jour par CallReceiver. */
    static volatile String phoneState = "IDLE";

    private final Context ctx;
    private final CameraManager cam;
    private final Handler h = new Handler(Looper.getMainLooper());
    private String camId;
    private boolean camSearched;
    private int maxStrength = -1;

    private boolean running, callMode, lit;
    private Profile p;
    private int burstLeft, repeatsLeft;
    private long endAt;
    private Runnable doneCb;
    private boolean busyLogged;
    private PowerManager.WakeLock wl;

    private Flasher(Context c) {
        ctx = c;
        cam = (CameraManager) c.getSystemService(Context.CAMERA_SERVICE);
    }

    boolean hasFlash() { return findCamera() != null; }
    boolean isCallRunning() { return running && callMode; }

    /**
     * Joue {@code prof}. {@code call} : répète les salves jusqu'à stop() (1 min max).
     * Sans {@code force}, un appel en cours n'est jamais interrompu par autre chose.
     */
    void play(Profile prof, boolean call, boolean force, Runnable onDone) {
        play(prof, call, force, onDone, false);
    }

    /** Même chose depuis l'écran de secours : pas de nouveau secours en cas d'échec. */
    void playInActivity(Profile prof, boolean call, Runnable onDone) {
        play(prof, call, true, onDone, true);
    }

    private boolean inActivity, everLit;

    private void play(Profile prof, boolean call, boolean force, Runnable onDone, boolean fromActivity) {
        if (!force && isCallRunning()) return;
        stop();
        p = prof.copy();
        running = true;
        callMode = call;
        doneCb = onDone;
        busyLogged = false;
        inActivity = fromActivity;
        everLit = false;
        burstLeft = p.count;
        repeatsLeft = call ? Integer.MAX_VALUE : p.repeats;
        endAt = SystemClock.uptimeMillis() + Prefs.CALL_MAX_MS;
        try {
            if (wl == null) {
                PowerManager pm = (PowerManager) ctx.getSystemService(Context.POWER_SERVICE);
                wl = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "flashsor3a:blink");
                wl.setReferenceCounted(false);
            }
            wl.acquire(Prefs.CALL_MAX_MS + 5_000L);
        } catch (RuntimeException ignored) { }
        step();
    }

    /** Oublie le rappel de fin sans l'appeler (l'écran de secours relance un motif). */
    void clearDone() { doneCb = null; }

    void stop() {
        h.removeCallbacksAndMessages(null);
        running = false;
        callMode = false;
        setTorch(false);
        if (wl != null && wl.isHeld()) wl.release();
        Runnable cb = doneCb;
        doneCb = null;
        if (cb != null) cb.run();
    }

    private final Runnable tick = this::step;

    private void step() {
        if (!running) return;
        if (SystemClock.uptimeMillis() >= endAt) { stop(); return; }
        if (!lit) {
            if (!setTorch(true)) {
                if (!everLit && !inActivity) {          // refus en arrière-plan : écran de secours
                    Profile prof = p;
                    boolean call = callMode;
                    stop();
                    FlashActivity.launch(ctx, prof, call);
                    return;
                }
                if (!callMode) { stop(); return; }
                h.postDelayed(tick, p.on + p.off); // appel : on réessaie
                return;
            }
            if (!everLit) { everLit = true; EventLog.add(ctx, "💡 الفلاش شعل" + (inActivity ? " (بالشاشة الشفافة)" : "")); }
            burstLeft--;
            h.postDelayed(tick, p.on);
            return;
        }
        setTorch(false);
        if (burstLeft > 0) { h.postDelayed(tick, p.off); return; }
        // fin de salve
        if (repeatsLeft != Integer.MAX_VALUE) repeatsLeft--;
        if (repeatsLeft <= 0) { stop(); return; }
        burstLeft = p.count;
        h.postDelayed(tick, Math.max(p.off, p.pause));
    }

    // ---------------------------------------------------------------- matériel

    /** Niveau de puissance maximal réglable (1 = non réglable sur ce téléphone). */
    int maxStrength() {
        if (maxStrength >= 0) return maxStrength;
        maxStrength = 1;
        String id = findCamera();
        if (id != null && Build.VERSION.SDK_INT >= 33) {
            try {
                Integer m = cam.getCameraCharacteristics(id).get(CameraCharacteristics.FLASH_INFO_STRENGTH_MAXIMUM_LEVEL);
                if (m != null && m > 1) maxStrength = m;
            } catch (Exception ignored) { }
        }
        return maxStrength;
    }

    private boolean setTorch(boolean on) {
        String id = findCamera();
        if (id == null) { lit = false; return false; }
        try {
            int max = on ? maxStrength() : 1;
            int lvl = Prefs.strength(ctx);
            if (on && max > 1 && lvl > 0 && lvl < max && Build.VERSION.SDK_INT >= 33) {
                cam.turnOnTorchWithStrengthLevel(id, lvl);
            } else {
                cam.setTorchMode(id, on);
            }
            lit = on;
            return true;
        } catch (Exception e) { // caméra occupée par une autre appli, accès refusé en arrière-plan...
            if (on && !busyLogged) {
                busyLogged = true;
                EventLog.add(ctx, "⚠️ أندرويد رفض يشعل الفلاش: " + e.getClass().getSimpleName() + " " + e.getMessage());
            }
            lit = false;
            return false;
        }
    }

    private String findCamera() {
        if (camSearched) return camId;
        camSearched = true;
        try {
            String fallback = null;
            for (String id : cam.getCameraIdList()) {
                CameraCharacteristics cc = cam.getCameraCharacteristics(id);
                Boolean flash = cc.get(CameraCharacteristics.FLASH_INFO_AVAILABLE);
                if (flash == null || !flash) continue;
                Integer facing = cc.get(CameraCharacteristics.LENS_FACING);
                if (facing != null && facing == CameraCharacteristics.LENS_FACING_BACK) { camId = id; return id; }
                if (fallback == null) fallback = id;
            }
            camId = fallback;
        } catch (Exception ignored) { }
        return camId;
    }

    /** Vrai si l'option « écran éteint seulement » bloque le flash maintenant. */
    static boolean blockedByScreen(Context c) {
        if (!Prefs.screenOffOnly(c)) return false;
        PowerManager pm = (PowerManager) c.getSystemService(Context.POWER_SERVICE);
        return pm != null && pm.isInteractive();
    }
}
