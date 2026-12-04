package dz.flash.sor3a;

import android.graphics.ImageFormat;
import android.hardware.camera2.CameraCaptureSession;
import android.hardware.camera2.CameraCharacteristics;
import android.hardware.camera2.CameraDevice;
import android.hardware.camera2.CameraManager;
import android.hardware.camera2.CaptureRequest;
import android.hardware.camera2.params.StreamConfigurationMap;
import android.media.Image;
import android.media.ImageReader;
import android.os.Handler;
import android.util.Size;

import java.util.Collections;

/**
 * Flash piloté par une vraie session caméra (FLASH_MODE_TORCH). Plus lourd que setTorchMode, mais
 * fonctionne écran éteint sur les téléphones (Samsung…) qui ignorent setTorchMode en arrière-plan.
 */
final class CameraTorch {
    interface Ready { void on(boolean ok, String error); }

    private final CameraManager cm;
    private final Handler h;
    private int token;
    private CameraDevice dev;
    private CameraCaptureSession sess;
    private ImageReader reader;
    private CaptureRequest.Builder rb;
    private boolean ready;
    private android.util.Range<Integer> fps;
    /** Vrai dès qu'un résultat de capture indique que le flash a réellement éclairé. */
    volatile boolean fired, stateKnown;
    private final Watch watch = new Watch();

    private final class Watch extends CameraCaptureSession.CaptureCallback {
        @Override
        public void onCaptureCompleted(CameraCaptureSession s, CaptureRequest r, android.hardware.camera2.TotalCaptureResult res) {
            Integer st = res.get(android.hardware.camera2.CaptureResult.FLASH_STATE);
            if (st == null) return;
            stateKnown = true;
            if (st == android.hardware.camera2.CaptureResult.FLASH_STATE_FIRED) fired = true;
        }
    }

    CameraTorch(CameraManager cm, Handler h) { this.cm = cm; this.h = h; }

    boolean isReady() { return ready; }
    String fpsText() { return fps == null ? "?" : fps.getLower() + "-" + fps.getUpper(); }

    void open(String id, Ready cb) {
        close();
        fired = false;
        stateKnown = false;
        final int t = token;
        try {
            CameraCharacteristics cc = cm.getCameraCharacteristics(id);
            StreamConfigurationMap map = cc.get(CameraCharacteristics.SCALER_STREAM_CONFIGURATION_MAP);
            Size best = new Size(320, 240);
            if (map != null) {
                Size[] sizes = map.getOutputSizes(ImageFormat.YUV_420_888);
                if (sizes != null && sizes.length > 0) {
                    best = sizes[0];
                    for (Size s : sizes) if ((long) s.getWidth() * s.getHeight() < (long) best.getWidth() * best.getHeight()) best = s;
                }
            }
            // Cadence fixe la plus haute : dans le noir l'exposition auto baisse la cadence et retarde chaque éclair.
            fps = null;
            android.util.Range<Integer>[] ranges = cc.get(CameraCharacteristics.CONTROL_AE_AVAILABLE_TARGET_FPS_RANGES);
            if (ranges != null) {
                for (android.util.Range<Integer> r : ranges) {
                    if (fps == null || r.getLower() > fps.getLower()
                            || (r.getLower().equals(fps.getLower()) && r.getUpper() < fps.getUpper())) fps = r;
                }
            }
            reader = ImageReader.newInstance(best.getWidth(), best.getHeight(), ImageFormat.YUV_420_888, 2);
            reader.setOnImageAvailableListener(r -> {
                try { Image i = r.acquireLatestImage(); if (i != null) i.close(); } catch (Exception ignored) { }
            }, h);
            cm.openCamera(id, new DevCb(t, cb), h);
        } catch (Exception e) {
            close();
            cb.on(false, e.getClass().getSimpleName() + " " + e.getMessage());
        }
    }

    boolean set(boolean on) {
        if (!ready) return false;
        try {
            rb.set(CaptureRequest.FLASH_MODE, on ? CaptureRequest.FLASH_MODE_TORCH : CaptureRequest.FLASH_MODE_OFF);
            sess.setRepeatingRequest(rb.build(), watch, h);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    void close() {
        token++;
        ready = false;
        try { if (sess != null) sess.close(); } catch (Exception ignored) { }
        try { if (dev != null) dev.close(); } catch (Exception ignored) { }
        try { if (reader != null) reader.close(); } catch (Exception ignored) { }
        sess = null; dev = null; reader = null; rb = null;
    }

    private final class DevCb extends CameraDevice.StateCallback {
        private final int t;
        private final Ready cb;
        DevCb(int t, Ready cb) { this.t = t; this.cb = cb; }

        @Override
        @SuppressWarnings("deprecation")
        public void onOpened(CameraDevice d) {
            if (t != token) { d.close(); return; }
            dev = d;
            try {
                d.createCaptureSession(Collections.singletonList(reader.getSurface()), new SessCb(t, cb), h);
            } catch (Exception e) {
                close();
                cb.on(false, e.getClass().getSimpleName() + " " + e.getMessage());
            }
        }

        @Override public void onDisconnected(CameraDevice d) {
            if (t == token) close(); else d.close();
        }

        @Override public void onError(CameraDevice d, int error) {
            boolean mine = t == token;
            boolean wasReady = ready;
            if (mine) close(); else d.close();
            if (mine && !wasReady) cb.on(false, "erreur caméra " + error);
        }
    }

    private final class SessCb extends CameraCaptureSession.StateCallback {
        private final int t;
        private final Ready cb;
        SessCb(int t, Ready cb) { this.t = t; this.cb = cb; }

        @Override
        public void onConfigured(CameraCaptureSession s) {
            if (t != token) { s.close(); return; }
            sess = s;
            try {
                rb = dev.createCaptureRequest(CameraDevice.TEMPLATE_PREVIEW);
                rb.addTarget(reader.getSurface());
                rb.set(CaptureRequest.CONTROL_AE_MODE, CaptureRequest.CONTROL_AE_MODE_ON);
                if (fps != null) rb.set(CaptureRequest.CONTROL_AE_TARGET_FPS_RANGE, fps);
                ready = true;
                set(false);
                cb.on(true, null);
            } catch (Exception e) {
                close();
                cb.on(false, e.getClass().getSimpleName() + " " + e.getMessage());
            }
        }

        @Override
        public void onConfigureFailed(CameraCaptureSession s) {
            if (t != token) return;
            close();
            cb.on(false, "configuration refusée");
        }
    }
}
