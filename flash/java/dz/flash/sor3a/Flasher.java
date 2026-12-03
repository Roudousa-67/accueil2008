package dz.flash.sor3a;

import android.content.Context;
import android.hardware.camera2.CameraCharacteristics;
import android.hardware.camera2.CameraManager;
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;
import android.os.SystemClock;

/** Fait clignoter le flash arrière. Tout se passe sur le fil principal. */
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

    private boolean running;
    private boolean callMode;
    private boolean lit;
    private int onMs, offMs;
    private int remainingOn;          // nombre d'allumages restants (mode message)
    private long endAt;               // fin forcée (mode appel)
    private PowerManager.WakeLock wl;

    private Flasher(Context c) {
        ctx = c;
        cam = (CameraManager) c.getSystemService(Context.CAMERA_SERVICE);
    }

    boolean hasFlash() { return findCamera() != null; }

    boolean isCallRunning() { return running && callMode; }

    /** Clignote {@code count} fois puis s'arrête (message, notification, essai). */
    void blink(int count, int on, int off) {
        if (isCallRunning()) return; // un appel est prioritaire
        start(false, on, off);
        remainingOn = Math.max(1, count);
        step();
    }

    /** Clignote jusqu'à stop() ou au bout d'une minute (sonnerie). */
    void blinkCall(int on, int off) {
        if (isCallRunning()) return;
        start(true, on, off);
        remainingOn = Integer.MAX_VALUE;
        endAt = SystemClock.uptimeMillis() + Prefs.CALL_MAX_MS;
        step();
    }

    void stop() {
        h.removeCallbacksAndMessages(null);
        running = false;
        callMode = false;
        setTorch(false);
        if (wl != null && wl.isHeld()) wl.release();
    }

    private void start(boolean call, int on, int off) {
        h.removeCallbacksAndMessages(null);
        setTorch(false);
        running = true;
        callMode = call;
        onMs = Prefs.clampMs(on);
        offMs = Prefs.clampMs(off);
        try {
            if (wl == null) {
                PowerManager pm = (PowerManager) ctx.getSystemService(Context.POWER_SERVICE);
                wl = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "flashsor3a:blink");
                wl.setReferenceCounted(false);
            }
            wl.acquire(Prefs.CALL_MAX_MS + 5_000L);
        } catch (RuntimeException ignored) { }
    }

    private final Runnable tick = this::step;

    private void step() {
        if (!running) return;
        if (lit) {
            setTorch(false);
            if (remainingOn <= 0 || (callMode && SystemClock.uptimeMillis() >= endAt)) { stop(); return; }
            h.postDelayed(tick, offMs);
        } else {
            if (remainingOn <= 0 || (callMode && SystemClock.uptimeMillis() >= endAt)) { stop(); return; }
            if (!setTorch(true)) { stop(); return; }
            if (!callMode) remainingOn--;
            h.postDelayed(tick, onMs);
        }
    }

    private boolean setTorch(boolean on) {
        String id = findCamera();
        if (id == null) { lit = false; return false; }
        try {
            cam.setTorchMode(id, on);
            lit = on;
            return true;
        } catch (Exception e) { // caméra occupée par une autre appli, etc.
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
