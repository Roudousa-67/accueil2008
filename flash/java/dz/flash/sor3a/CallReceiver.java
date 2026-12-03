package dz.flash.sor3a;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.telephony.TelephonyManager;

/** Sonnerie : clignote. Décroché ou raccroché : arrête. Nécessite READ_PHONE_STATE. */
public class CallReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        if (!TelephonyManager.ACTION_PHONE_STATE_CHANGED.equals(i.getAction())) return;
        String st = i.getStringExtra(TelephonyManager.EXTRA_STATE);
        if (st == null) return;
        Flasher.phoneState = st;
        Flasher f = Flasher.get(c);
        if (TelephonyManager.EXTRA_STATE_RINGING.equals(st)) {
            if (Prefs.calls(c) && !Flasher.blockedByScreen(c)) f.blinkCall(Prefs.onMs(c), Prefs.offMs(c));
        } else if (f.isCallRunning()) {
            f.stop();
        }
    }
}
