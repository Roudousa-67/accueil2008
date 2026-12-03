package dz.flash.sor3a;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Relance la garde après un redémarrage ou une mise à jour de l'appli. */
public class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        EventLog.add(c, "🔄 " + (Intent.ACTION_BOOT_COMPLETED.equals(i.getAction()) ? "التيليفون تشعل" : "التطبيق تحدّث"));
        KeepAliveService.start(c, "démarrage", false);
    }
}
