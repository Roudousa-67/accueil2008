package dz.flash.sor3a;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;

/** Service au premier plan : garde l'appli vivante pour réagir aux appels même en arrière-plan. */
public class KeepAliveService extends Service {
    private static final String CH = "keepalive";

    static void start(Context c, String why) {
        if (!Prefs.keepAlive(c)) return;
        try {
            Intent i = new Intent(c, KeepAliveService.class);
            if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i); else c.startService(i);
        } catch (Exception e) {
            EventLog.add(c, "⚠️ ما قدرتش نشغل الخدمة (" + why + "): " + e.getClass().getSimpleName());
        }
    }

    static void stop(Context c) { c.stopService(new Intent(c, KeepAliveService.class)); }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel(CH, "الفلاش خدام", NotificationManager.IMPORTANCE_MIN);
            ch.setShowBadge(false);
            nm.createNotificationChannel(ch);
            b = new Notification.Builder(this, CH);
        } else {
            b = new Notification.Builder(this).setPriority(Notification.PRIORITY_MIN);
        }
        PendingIntent pi = PendingIntent.getActivity(this, 0, new Intent(this, MainActivity.class),
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        Notification n = b.setSmallIcon(android.R.drawable.ic_menu_camera)
                .setContentTitle("⚡ فلاش سرعة خدام")
                .setContentText("يستنى المكالمات والرسائل")
                .setContentIntent(pi)
                .setOngoing(true)
                .build();
        try {
            if (Build.VERSION.SDK_INT >= 34) startForeground(1, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE);
            else startForeground(1, n);
        } catch (Exception e) {
            EventLog.add(this, "⚠️ الخدمة ما تقدرش تبقى: " + e.getClass().getSimpleName());
            stopSelf();
        }
        return START_STICKY;
    }

    @Override
    public IBinder onBind(Intent i) { return null; }
}
