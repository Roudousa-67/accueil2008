package fr.gtline.forcebarre2008;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

/**
 * Démarrage automatique : le service d'accessibilité, une fois activé,
 * est relancé par Android après redémarrage. Ce récepteur journalise le
 * démarrage, retente le renfort policy_control et laisse une notification
 * de diagnostic (utile si le service a été désactivé par le poste).
 */
public class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        Etat.prefs(context).edit()
                .putLong("dernierDemarrage", System.currentTimeMillis()).apply();
        Etat.appliquerPolicy(context);
        try {
            NotificationManager nm = (NotificationManager)
                    context.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return;
            if (Build.VERSION.SDK_INT >= 26) {
                nm.createNotificationChannel(new NotificationChannel(
                        "forcebarre", "Force Barre", NotificationManager.IMPORTANCE_LOW));
            }
            Intent ouvrir = new Intent(context, MainActivity.class)
                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            PendingIntent pi = PendingIntent.getActivity(context, 1, ouvrir,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            boolean actif = Etat.serviceEnabled(context);
            Notification.Builder b = Build.VERSION.SDK_INT >= 26
                    ? new Notification.Builder(context, "forcebarre")
                    : new Notification.Builder(context);
            b.setSmallIcon(android.R.drawable.ic_dialog_info)
                    .setContentTitle("Accueil 2008 Force Barre")
                    .setContentText(actif
                            ? "Prêt : la barre du haut sera cachée dès que Waze s'ouvre."
                            : "Service pas activé : touche pour l'activer une fois.")
                    .setContentIntent(pi)
                    .setAutoCancel(true);
            nm.notify(2008, b.build());
        } catch (Exception ignored) {}
    }
}
