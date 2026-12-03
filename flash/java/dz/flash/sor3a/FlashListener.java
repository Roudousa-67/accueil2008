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
    private String callKey;
    private final java.util.Set<String> seenKeys = new java.util.HashSet<>();

    @Override
    public void onNotificationPosted(StatusBarNotification sbn) {
        if (sbn == null || getPackageName().equals(sbn.getPackageName())) return;
        Notification n = sbn.getNotification();
        if (n == null) return;
        Flasher f = Flasher.get(this);

        boolean call = Notification.CATEGORY_CALL.equals(n.category);
        if (call) {
            // Appel entrant = notification d'appel avec écran plein ; l'appel en cours n'en a pas.
            boolean incoming = n.fullScreenIntent != null
                    && !TelephonyManager.EXTRA_STATE_OFFHOOK.equals(Flasher.phoneState);
            if (incoming && Prefs.calls(this) && !Flasher.blockedByScreen(this)) {
                callKey = sbn.getKey();
                f.blinkCall(Prefs.onMs(this), Prefs.offMs(this));
            } else if (!incoming && f.isCallRunning()) {
                f.stop();
            }
            return;
        }

        if (!Prefs.msgs(this)) return;
        if (sbn.isOngoing() || !sbn.isClearable()) return;                 // musique, GPS, téléchargements...
        if ((n.flags & Notification.FLAG_GROUP_SUMMARY) != 0) return;      // résumé de groupe = doublon
        boolean seen = !seenKeys.add(sbn.getKey());
        if (seenKeys.size() > 200) seenKeys.clear();
        if (seen && (n.flags & Notification.FLAG_ONLY_ALERT_ONCE) != 0) return; // simple mise à jour
        if (Notification.CATEGORY_PROGRESS.equals(n.category)
                || Notification.CATEGORY_SERVICE.equals(n.category)
                || Notification.CATEGORY_TRANSPORT.equals(n.category)
                || Notification.CATEGORY_SYSTEM.equals(n.category)) return;
        if (!TelephonyManager.EXTRA_STATE_IDLE.equals(Flasher.phoneState)) return; // pas pendant un appel
        if (Flasher.blockedByScreen(this)) return;
        f.blink(Prefs.count(this), Prefs.onMs(this), Prefs.offMs(this));
    }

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
    public void onListenerDisconnected() {
        Flasher.get(this).stop();
    }
}
