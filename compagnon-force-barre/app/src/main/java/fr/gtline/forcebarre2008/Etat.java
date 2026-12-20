package fr.gtline.forcebarre2008;

import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Rect;
import android.os.Build;
import android.provider.Settings;
import android.util.DisplayMetrics;
import android.view.WindowManager;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/** État partagé service / diagnostic, cadre cible mémorisé, texte de diagnostic. */
final class Etat {
    static final String PK_WAZE = "com.waze";
    static final String PK_ACCUEIL = "fr.gtline.accueil2008";
    static final int HAUTEUR_BARRE = 72; // px physiques, hauteur de la barre du poste

    static volatile boolean serviceConnected;
    static volatile boolean overlayShown;
    static volatile boolean wazeVisible;
    static volatile String foregroundPackage = "";
    static volatile String lastEvent = "";
    static volatile String lastResize = "aucun cette session";
    static volatile String overlayError = "";
    static volatile Rect wazeBounds;
    static volatile boolean cadreAccueil;
    static volatile String detection = "aucune";
    static volatile int poseCount;
    static volatile String dernierePose = "";

    private Etat() {}

    static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("forcebarre", Context.MODE_PRIVATE);
    }

    static boolean serviceEnabled(Context c) {
        try {
            String list = Settings.Secure.getString(
                    c.getContentResolver(), Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES);
            if (list == null) return false;
            ComponentName me = new ComponentName(c, ForceBarreService.class);
            for (String part : list.split(":")) {
                ComponentName cn = ComponentName.unflattenFromString(part.trim());
                if (me.equals(cn)) return true;
            }
        } catch (Exception ignored) {}
        return false;
    }

    /** Cadre cible : celui envoyé par l'accueil, sinon tout l'écran sous la barre. */
    static Rect target(Context c) {
        SharedPreferences p = prefs(c);
        int l = p.getInt("cadreLeft", -1), t = p.getInt("cadreTop", -1);
        int r = p.getInt("cadreRight", -1), b = p.getInt("cadreBottom", -1);
        if (r > l && b > t && l >= 0 && t >= 0) return new Rect(l, t, r, b);
        DisplayMetrics dm = new DisplayMetrics();
        try {
            WindowManager wm = (WindowManager) c.getSystemService(Context.WINDOW_SERVICE);
            if (wm != null) wm.getDefaultDisplay().getRealMetrics(dm);
        } catch (Exception ignored) {}
        if (dm.widthPixels <= 0) {
            dm = c.getResources().getDisplayMetrics();
        }
        return new Rect(0, HAUTEUR_BARRE, dm.widthPixels, dm.heightPixels);
    }

    static void saveTarget(Context c, int l, int t, int r, int b) {
        prefs(c).edit().putInt("cadreLeft", l).putInt("cadreTop", t)
                .putInt("cadreRight", r).putInt("cadreBottom", b).apply();
    }

    static int ecart(Rect a, Rect b) {
        if (a == null || b == null) return 9999;
        return Math.max(Math.max(Math.abs(a.left - b.left), Math.abs(a.top - b.top)),
                Math.max(Math.abs(a.right - b.right), Math.abs(a.bottom - b.bottom)));
    }

    static String fmt(Rect r) {
        if (r == null) return "inconnus";
        return r.left + "," + r.top + "," + r.right + "," + r.bottom
                + " (" + r.width() + "×" + r.height() + ")";
    }

    static String heure(long t) {
        return new SimpleDateFormat("dd/MM HH:mm:ss", Locale.FRANCE).format(new Date(t));
    }

    /** Renfort policy_control si la permission a été accordée une fois.
     *  Barre du haut SEULEMENT (immersive.status) : Waze reste dans
     *  son cadre, jamais plein écran grand. */
    static String appliquerPolicy(Context c) {
        String voulu = "immersive.status=" + PK_WAZE + "," + PK_ACCUEIL;
        try {
            String actuel = Settings.Global.getString(c.getContentResolver(), "policy_control");
            if (voulu.equals(actuel)) return "déjà en place ✓";
            boolean ok = Settings.Global.putString(c.getContentResolver(), "policy_control", voulu);
            return ok ? "écrit ✓" : "écriture refusée (retour false)";
        } catch (SecurityException e) {
            return "permission absente (pm grant unique, voir diagnostic)";
        } catch (Exception e) {
            return "erreur : " + e;
        }
    }

    static String diagnostic(Context c) {
        Rect cible = target(c);
        String policy = "";
        try {
            policy = Settings.Global.getString(c.getContentResolver(), "policy_control");
        } catch (Exception ignored) {}
        long boot = prefs(c).getLong("dernierDemarrage", 0);
        StringBuilder s = new StringBuilder();
        s.append("Diagnostic Accueil 2008 Force Barre 1.0 — ")
                .append(heure(System.currentTimeMillis())).append('\n');
        s.append("Service accessibilité : ")
                .append(serviceEnabled(c) ? "activé ✓" : "PAS activé").append('\n');
        s.append("Service connecté : ").append(serviceConnected ? "oui ✓" : "non").append('\n');
        s.append("Bande 72 px au-dessus de la barre : ")
                .append(overlayShown ? "posée ✓" : "pas posée");
        if (!overlayError.isEmpty()) s.append(" — erreur : ").append(overlayError);
        s.append('\n');
        s.append("Waze détecté : ").append(wazeVisible ? "oui ✓" : "non")
                .append(" · détection : ").append(detection).append('\n');
        s.append("Cadre Accueil (Waze dedans, devant = Accueil) : ")
                .append(cadreAccueil ? "oui ✓" : "non").append('\n');
        s.append("Bande reposée : ").append(poseCount).append(" fois")
                .append(dernierePose.isEmpty() ? "" : ", dernière " + dernierePose)
                .append('\n');
        s.append("Application devant : ")
                .append(foregroundPackage.isEmpty() ? "inconnue" : foregroundPackage).append('\n');
        s.append("Fenêtre Waze (bounds réels) : ").append(fmt(wazeBounds)).append('\n');
        s.append("Cadre cible : ").append(fmt(cible)).append('\n');
        s.append("Écart Waze / cadre : ")
                .append(wazeBounds == null ? "inconnu" : ecart(wazeBounds, cible) + " px").append('\n');
        s.append("Dernier recadrage : ").append(lastResize).append('\n');
        s.append("Dernier événement : ").append(lastEvent.isEmpty() ? "aucun" : lastEvent).append('\n');
        s.append("policy_control : ").append(policy == null || policy.isEmpty() ? "(vide)" : policy).append('\n');
        s.append("Dernier démarrage automatique : ")
                .append(boot == 0 ? "jamais vu" : heure(boot)).append('\n');
        s.append("Poste : ").append(Build.MANUFACTURER).append(' ').append(Build.MODEL)
                .append(" · Android ").append(Build.VERSION.RELEASE)
                .append(" (API ").append(Build.VERSION.SDK_INT).append(")\n");
        s.append("Commande unique (plein écran forcé par l'application ensuite) :\n")
                .append("adb shell pm grant fr.gtline.forcebarre2008 ")
                .append("android.permission.WRITE_SECURE_SETTINGS");
        return s.toString();
    }
}
