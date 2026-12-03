package dz.flash.sor3a;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;
import android.telephony.PhoneStateListener;
import android.telephony.TelephonyManager;

/**
 * Service au premier plan : garde l'appli vivante et, lancé depuis l'écran, garde l'accès à la caméra
 * (donc au flash) même en arrière-plan. Écoute aussi l'état du téléphone directement.
 */
public class KeepAliveService extends Service {
    private static final String CH = "keepalive";
    private static final String EXTRA_UI = "ui";
    private static volatile boolean running, withCamera;

    private TelephonyManager tm;
    private PhoneStateListener psl;

    /** {@code fromUi} : appelé depuis l'écran de l'appli (seul moment où Android accorde la caméra). */
    static void start(Context c, String why, boolean fromUi) {
        if (!Prefs.keepAlive(c)) return;
        if (running && (!fromUi || withCamera)) return;
        try {
            Intent i = new Intent(c, KeepAliveService.class).putExtra(EXTRA_UI, fromUi);
            if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i); else c.startService(i);
        } catch (Exception e) {
            EventLog.add(c, "⚠️ ما قدرتش نشغل الخدمة (" + why + "): " + e.getClass().getSimpleName());
        }
    }

    static void stop(Context c) { c.stopService(new Intent(c, KeepAliveService.class)); }

    static boolean isRunning() { return running; }
    static boolean hasCamera() { return withCamera; }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        boolean fromUi = intent != null && intent.getBooleanExtra(EXTRA_UI, false);
        Notification n = buildNotification();
        boolean cam = false;
        if (Build.VERSION.SDK_INT >= 30) {
            int type = Build.VERSION.SDK_INT >= 34 ? ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE : 0;
            boolean camAllowed = fromUi && checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED;
            try {
                if (camAllowed) {
                    startForeground(1, n, type | ServiceInfo.FOREGROUND_SERVICE_TYPE_CAMERA);
                    cam = true;
                } else if (type != 0) {
                    startForeground(1, n, type);
                } else {
                    startForeground(1, n);
                }
            } catch (Exception e) {
                try {
                    if (type != 0) startForeground(1, n, type); else startForeground(1, n);
                } catch (Exception e2) {
                    EventLog.add(this, "⚠️ الخدمة ما تقدرش تبقى: " + e2.getClass().getSimpleName());
                    stopSelf();
                    return START_NOT_STICKY;
                }
            }
        } else {
            startForeground(1, n);
            cam = true; // avant Android 11 : pas de restriction caméra en arrière-plan
        }
        if (!running || cam != withCamera) EventLog.add(this, "🟢 الخدمة خدامة" + (cam ? " (مع صلاحية الفلاش في الخلفية)" : ""));
        running = true;
        withCamera = withCamera || cam;
        listenPhone();
        return START_STICKY;
    }

    private Notification buildNotification() {
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel(CH, "الفلاش خدام", NotificationManager.IMPORTANCE_LOW);
            ch.setShowBadge(false);
            nm.createNotificationChannel(ch);
            b = new Notification.Builder(this, CH);
        } else {
            b = new Notification.Builder(this).setPriority(Notification.PRIORITY_LOW);
        }
        PendingIntent pi = PendingIntent.getActivity(this, 0, new Intent(this, MainActivity.class),
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        return b.setSmallIcon(android.R.drawable.ic_menu_camera)
                .setContentTitle("⚡ فلاش سرعة خدام")
                .setContentText("يستنى المكالمات والرسائل")
                .setContentIntent(pi)
                .setOngoing(true)
                .build();
    }

    /** Écoute directe de l'état d'appel (en plus du récepteur du manifeste, parfois bloqué par le fabricant). */
    @SuppressWarnings("deprecation")
    private void listenPhone() {
        if (psl != null) return;
        if (checkSelfPermission(Manifest.permission.READ_PHONE_STATE) != PackageManager.PERMISSION_GRANTED) return;
        try {
            tm = (TelephonyManager) getSystemService(TELEPHONY_SERVICE);
            psl = new CallListener(this);
            tm.listen(psl, PhoneStateListener.LISTEN_CALL_STATE);
        } catch (Exception e) {
            psl = null;
            EventLog.add(this, "⚠️ ما قدرتش نسمع حالة الهاتف: " + e.getClass().getSimpleName());
        }
    }

    @SuppressWarnings("deprecation")
    private static final class CallListener extends PhoneStateListener {
        private final Context c;
        CallListener(Context c) { this.c = c.getApplicationContext(); }

        @Override
        public void onCallStateChanged(int state, String number) {
            String st = state == TelephonyManager.CALL_STATE_RINGING ? TelephonyManager.EXTRA_STATE_RINGING
                    : state == TelephonyManager.CALL_STATE_OFFHOOK ? TelephonyManager.EXTRA_STATE_OFFHOOK
                    : TelephonyManager.EXTRA_STATE_IDLE;
            if (st.equals(Flasher.phoneState)) return; // déjà traité par CallReceiver
            Flasher.phoneState = st;
            if (state == TelephonyManager.CALL_STATE_RINGING) Trigger.callRinging(c, "خدمة");
            else Trigger.callEnded(c);
        }
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onDestroy() {
        if (tm != null && psl != null) tm.listen(psl, PhoneStateListener.LISTEN_NONE);
        psl = null;
        running = false;
        withCamera = false;
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent i) { return null; }
}
