package dz.flash.sor3a;

import android.app.Notification;
import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;
import android.telephony.TelephonyManager;

/**
 * Reçoit les notifications (SMS, WhatsApp, Messenger...) et l'appel entrant.
 * Tant que l'accès aux notifications est activé, Android garde l'appli en vie.
 */
public class FlashListener extends NotificationListenerService {
    static final String EXTRA_TEST = "dz.flash.sor3a.TEST";
    private String callKey;
    private final java.util.Set<String> seenKeys = new java.util.HashSet<>();

    @Override
    public void onNotificationPosted(StatusBarNotification sbn) {
        if (sbn == null) return;
        Notification n = sbn.getNotification();
        if (n == null) return;
        if (getPackageName().equals(sbn.getPackageName())) {
            if (n.extras.getBoolean(EXTRA_TEST, false)) Trigger.message(this, sbn.getPackageName(), "إشعارات", true);
            return;
        }
        Flasher f = Flasher.get(this);

        boolean call = Notification.CATEGORY_CALL.equals(n.category);
        if (call) {
            // Appel entrant = notification d'appel avec écran plein ; l'appel en cours n'en a pas.
            // Appel entrant : pas encore de chronomètre (l'appel en cours en a un) et pas décroché.
            boolean incoming = !n.extras.getBoolean(Notification.EXTRA_SHOW_CHRONOMETER, false)
                    && !TelephonyManager.EXTRA_STATE_OFFHOOK.equals(Flasher.phoneState);
            if (incoming) {
                callKey = sbn.getKey();
                Trigger.callRinging(this, "إشعار " + sbn.getPackageName());
            } else if (!incoming && f.isCallRunning()) {
                f.stop();
            }
            return;
        }

        String pkg = sbn.getPackageName();
        if (Prefs.forApp(this, pkg) == null) return;                       // appli non choisie
        if (sbn.isOngoing() || !sbn.isClearable()) { skip(pkg, "إشعار دايم"); return; }
        if ((n.flags & Notification.FLAG_GROUP_SUMMARY) != 0) return;      // résumé de groupe = doublon du message
        boolean seen = !seenKeys.add(sbn.getKey());
        if (seenKeys.size() > 200) seenKeys.clear();
        if (seen && (n.flags & Notification.FLAG_ONLY_ALERT_ONCE) != 0) { skip(pkg, "تحديث بلا تنبيه"); return; }
        if (Notification.CATEGORY_PROGRESS.equals(n.category)
                || Notification.CATEGORY_SERVICE.equals(n.category)
                || Notification.CATEGORY_TRANSPORT.equals(n.category)
                || Notification.CATEGORY_SYSTEM.equals(n.category)) { skip(pkg, "ماشي ميساج (" + n.category + ")"); return; }
        Trigger.message(this, sbn.getPackageName(), "إشعارات", false);
    }

    private void skip(String pkg, String why) { EventLog.add(this, "⏭ " + pkg + ": " + why); }

    @Override
    public void onNotificationRemoved(StatusBarNotification sbn) {
        if (sbn == null) return;
        seenKeys.remove(sbn.getKey());
        if (sbn.getKey().equals(callKey)) {
            callKey = null;
            Flasher f = Flasher.get(this);
            if (f.isCallRunning()) f.stop();
        }
    }

    @Override
    public void onListenerConnected() {
        EventLog.add(this, "✅ الوصول للإشعارات متصل");
        KeepAliveService.start(this, "écoute", false);
    }

    @Override
    public void onListenerDisconnected() {
        EventLog.add(this, "❌ الوصول للإشعارات تقطع");
        Flasher.get(this).stop();
    }
}
