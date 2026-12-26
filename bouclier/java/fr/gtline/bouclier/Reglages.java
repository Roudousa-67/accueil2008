package fr.gtline.bouclier;

import android.content.Context;
import android.content.SharedPreferences;
import android.os.SystemClock;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Arrays;
import java.util.LinkedHashSet;

/** Réglages enregistrés sur le téléphone. */
final class Reglages {
    private Reglages() {}

    static final String AMONT_CLOUDFLARE = "cloudflare";
    static final String AMONT_CLEANBROWSING = "cleanbrowsing";

    /** Après la fin de l'attente, fenêtre pendant laquelle on peut affaiblir la protection. */
    static final long FENETRE_MS = 5 * 60 * 1000L;

    static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("bouclier", Context.MODE_PRIVATE);
    }

    static boolean actif(Context c) {
        return prefs(c).getBoolean("actif", false);
    }

    /** Active ou coupe la protection ; tient à jour la date du dernier démarrage continu. */
    static void actif(Context c, boolean v) {
        SharedPreferences.Editor e = prefs(c).edit().putBoolean("actif", v);
        if (!v) e.putLong("depuis", 0);
        else if (prefs(c).getLong("depuis", 0) == 0) e.putLong("depuis", System.currentTimeMillis());
        e.apply();
    }

    /** Date (ms) depuis laquelle la protection n'a pas été coupée volontairement, ou 0. */
    static long depuis(Context c) {
        return prefs(c).getLong("depuis", 0);
    }

    static Config config(Context c) {
        SharedPreferences p = prefs(c);
        Config k = new Config();
        k.amont = p.getString("amont", AMONT_CLOUDFLARE);
        k.recherche = p.getBoolean("recherche", true);
        k.bloques = p.getString("bloques", "");
        k.autorises = p.getString("autorises", "");
        int d = p.getInt("delai", 60);
        k.delai = Config.delaiValide(d) ? d : 60;
        k.reseaux = new LinkedHashSet<>(p.getStringSet("reseaux", Filtre.RESEAUX.keySet())); // par défaut : tout bloqué
        k.ia = p.getBoolean("ia", true);
        k.iaStricte = p.getBoolean("iaStricte", true);
        k.sections = p.getBoolean("sections", true);
        k.mots = p.getBoolean("mots", true);
        k.garde = p.getBoolean("garde", true);
        return k;
    }

    static void enregistrer(Context c, Config k) {
        prefs(c).edit()
            .putString("amont", k.amont)
            .putBoolean("recherche", k.recherche)
            .putString("bloques", k.bloques)
            .putString("autorises", k.autorises)
            .putInt("delai", k.delai)
            .putStringSet("reseaux", new LinkedHashSet<>(k.reseaux))
            .putBoolean("ia", k.ia)
            .putBoolean("iaStricte", k.iaStricte)
            .putBoolean("sections", k.sections)
            .putBoolean("mots", k.mots)
            .putBoolean("garde", k.garde)
            .apply();
    }

    static Filtre filtre(Context c) {
        Config k = config(c);
        String[] serveurs = AMONT_CLEANBROWSING.equals(k.amont) ? Filtre.CLEANBROWSING_FAMILLE : Filtre.CLOUDFLARE_FAMILLE;
        return new Filtre(serveurs, k.recherche, Arrays.asList(k.bloques.split("[\\s,;]+")),
            Arrays.asList(k.autorises.split("[\\s,;]+")), k.reseaux);
    }

    // --- Attente avant d'affaiblir la protection ---
    // Mesurée avec l'horloge depuis le démarrage (SystemClock) : changer l'heure du téléphone ne l'abrège pas,
    // et un redémarrage la remet à zéro.

    /** Millisecondes restantes, 0 si l'attente est terminée, -1 si aucune attente en cours. */
    static long attenteRestante(Context c) {
        long debut = prefs(c).getLong("attente", 0);
        if (debut == 0) return -1;
        long maintenant = SystemClock.elapsedRealtime();
        long duree = config(c).delai * 60_000L;
        if (maintenant < debut || maintenant > debut + duree + FENETRE_MS) { // redémarrage ou fenêtre expirée
            annulerAttente(c);
            return -1;
        }
        return Math.max(0, debut + duree - maintenant);
    }

    /** Millisecondes restantes de la fenêtre d'ouverture, ou 0 si elle n'est pas ouverte. */
    static long ouvertureRestante(Context c) {
        if (attenteRestante(c) != 0) return 0;
        long debut = prefs(c).getLong("attente", 0);
        return Math.max(0, debut + config(c).delai * 60_000L + FENETRE_MS - SystemClock.elapsedRealtime());
    }

    /** Millisecondes restantes de la fenêtre ouverte (après attente ou au démarrage), 0 si fermée. */
    static long fenetreRestante(Context c) {
        long ouvert = prefs(c).getLong("ouvert", 0);
        long reste = ouvert - SystemClock.elapsedRealtime();
        long a = reste > 0 && reste <= FENETRE_MAX_MS ? reste : 0;
        return Math.max(a, ouvertureRestante(c));
    }

    /** Ouvre la protection 5 minutes (après attente et PIN) : réglages et désinstallation permis. */
    static void ouvrirFenetre(Context c) {
        ouvrirFenetre(c, FENETRE_MS);
    }

    /** Au démarrage de la protection : le temps de régler le VPN permanent et l'accessibilité. */
    static void ouvrirFenetre(Context c, long duree) {
        prefs(c).edit().putLong("ouvert", SystemClock.elapsedRealtime() + Math.min(duree, FENETRE_MAX_MS)).apply();
    }

    static final long FENETRE_MAX_MS = 15 * 60 * 1000L;

    /** Vrai si l'utilisateur a le droit, en ce moment, de toucher aux réglages de درع dans Android. */
    static boolean fenetreOuverte(Context c) {
        long ouvert = prefs(c).getLong("ouvert", 0);
        long maintenant = SystemClock.elapsedRealtime();
        if (ouvert > 0 && maintenant < ouvert && ouvert - maintenant <= FENETRE_MAX_MS) return true;
        return ouvertureRestante(c) > 0;
    }

    /** La protection des réglages s'applique s'il y a une attente ou un PIN, et qu'aucune fenêtre n'est ouverte. */
    static boolean verrouille(Context c) {
        Config k = config(c);
        if (!k.garde || !actif(c)) return false;
        if (k.delai == 0 && !pinDefini(c)) return false;
        return !fenetreOuverte(c);
    }

    static void demarrerAttente(Context c) {
        prefs(c).edit().putLong("attente", Math.max(1, SystemClock.elapsedRealtime())).apply();
    }

    static void annulerAttente(Context c) {
        prefs(c).edit().remove("attente").apply();
    }

    // --- Code PIN (stocké haché avec un sel, jamais en clair) ---

    static boolean pinDefini(Context c) {
        return !prefs(c).getString("pin", "").isEmpty();
    }

    static boolean pinCorrect(Context c, String pin) {
        if (!pinDefini(c)) return true;
        String sel = prefs(c).getString("sel", "");
        return MessageDigest.isEqual(hacher(sel, pin).getBytes(StandardCharsets.UTF_8),
            prefs(c).getString("pin", "").getBytes(StandardCharsets.UTF_8));
    }

    static void definirPin(Context c, String pin) {
        if (pin == null || pin.isEmpty()) {
            prefs(c).edit().remove("pin").remove("sel").apply();
            return;
        }
        byte[] s = new byte[16];
        new SecureRandom().nextBytes(s);
        String sel = hex(s);
        prefs(c).edit().putString("sel", sel).putString("pin", hacher(sel, pin)).apply();
    }

    private static String hacher(String sel, String pin) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] h = md.digest((sel + ":" + pin).getBytes(StandardCharsets.UTF_8));
            for (int i = 0; i < 9999; i++) h = md.digest(h);
            return hex(h);
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }

    private static String hex(byte[] b) {
        StringBuilder sb = new StringBuilder();
        for (byte x : b) sb.append(String.format("%02x", x));
        return sb.toString();
    }
}
