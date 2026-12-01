package fr.gtline.bouclier;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.net.VpnService;
import android.os.Build;

/** Relance la protection au démarrage du téléphone et après une mise à jour de l'appli. */
public final class Demarrage extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent intent) {
        if (!Reglages.actif(c) || VpnService.prepare(c) != null) return;
        Intent s = new Intent(c, ServiceBouclier.class);
        if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(s);
        else c.startService(s);
    }
}
