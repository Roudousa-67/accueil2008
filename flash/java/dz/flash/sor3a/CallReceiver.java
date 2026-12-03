package dz.flash.sor3a;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.telephony.TelephonyManager;

/** Sonnerie : motif des appels. Décroché ou raccroché : arrêt. Nécessite READ_PHONE_STATE. */
public class CallReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        if (!TelephonyManager.ACTION_PHONE_STATE_CHANGED.equals(i.getAction())) return;
        String st = i.getStringExtra(TelephonyManager.EXTRA_STATE);
        if (st == null) return;
        Flasher.phoneState = st;
        EventLog.add(c, "📞 حالة الهاتف: " + (TelephonyManager.EXTRA_STATE_RINGING.equals(st) ? "يرن"
                : TelephonyManager.EXTRA_STATE_OFFHOOK.equals(st) ? "رديت" : "تقطع"));
        Flasher f = Flasher.get(c);
        if (TelephonyManager.EXTRA_STATE_RINGING.equals(st)) {
            Profile call = Prefs.call(c);
            if (!call.enabled) EventLog.add(c, "↳ المكالمات مطفية في الإعدادات");
            else if (Flasher.blockedByScreen(c)) EventLog.add(c, "↳ الشاشة شاعلة (خيار «غير كي تكون الشاشة مطفية»)");
            else if (!f.isCallRunning()) { f.play(call, true, false, null); EventLog.add(c, "↳ ⚡ الفلاش بدا (نمط المكالمات)"); }
        } else if (f.isCallRunning()) {
            f.stop();
        }
    }
}
