package dz.flash.sor3a;

import android.accessibilityservice.AccessibilityService;
import android.app.Notification;
import android.os.Parcelable;
import android.view.accessibility.AccessibilityEvent;

/**
 * Deuxième voie, plus robuste sur certains téléphones : le service d'accessibilité est gardé en vie par
 * Android et reçoit chaque nouvelle notification (nom de l'appli seulement, rien n'est lu à l'écran).
 */
public class FlashAccessibility extends AccessibilityService {
    @Override
    protected void onServiceConnected() {
        EventLog.add(this, "✅ خدمة إمكانية الوصول متصلة");
        KeepAliveService.start(this, "accessibilité", false);
    }

    @Override
    public void onAccessibilityEvent(AccessibilityEvent e) {
        if (e == null || e.getEventType() != AccessibilityEvent.TYPE_NOTIFICATION_STATE_CHANGED) return;
        CharSequence pkgCs = e.getPackageName();
        if (pkgCs == null) return;
        String pkg = pkgCs.toString();
        Parcelable data = e.getParcelableData();
        if (!(data instanceof Notification)) return; // toasts
        Notification n = (Notification) data;
        boolean test = pkg.equals(getPackageName());
        if (test && !n.extras.getBoolean(FlashListener.EXTRA_TEST, false)) return;
        if (Notification.CATEGORY_CALL.equals(n.category)) {
            if (!n.extras.getBoolean(Notification.EXTRA_SHOW_CHRONOMETER, false)
                    && !"OFFHOOK".equals(Flasher.phoneState)) Trigger.callRinging(this, "accès");
            return;
        }
        if ((n.flags & Notification.FLAG_ONGOING_EVENT) != 0 || (n.flags & Notification.FLAG_GROUP_SUMMARY) != 0) return;
        if (Notification.CATEGORY_PROGRESS.equals(n.category) || Notification.CATEGORY_SERVICE.equals(n.category)
                || Notification.CATEGORY_TRANSPORT.equals(n.category) || Notification.CATEGORY_SYSTEM.equals(n.category)) return;
        Trigger.message(this, pkg, "accès", test);
    }

    @Override
    public void onInterrupt() { }
}
