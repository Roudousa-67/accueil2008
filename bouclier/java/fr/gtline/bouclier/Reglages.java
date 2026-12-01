package fr.gtline.bouclier;

import android.content.Context;
import android.content.SharedPreferences;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Arrays;

/** Réglages enregistrés sur le téléphone. */
final class Reglages {
    private Reglages() {}

    static final String AMONT_CLOUDFLARE = "cloudflare";
    static final String AMONT_CLEANBROWSING = "cleanbrowsing";

    static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("bouclier", Context.MODE_PRIVATE);
    }

    static boolean actif(Context c) {
        return prefs(c).getBoolean("actif", false);
    }

    static void actif(Context c, boolean v) {
        prefs(c).edit().putBoolean("actif", v).apply();
    }

    static String amont(Context c) {
        return prefs(c).getString("amont", AMONT_CLOUDFLARE);
    }

    static boolean rechercheSure(Context c) {
        return prefs(c).getBoolean("recherche", true);
    }

    static String bloques(Context c) {
        return prefs(c).getString("bloques", "");
    }

    static String autorises(Context c) {
        return prefs(c).getString("autorises", "");
    }

    static void enregistrer(Context c, String amont, boolean recherche, String bloques, String autorises) {
        prefs(c).edit()
            .putString("amont", amont)
            .putBoolean("recherche", recherche)
            .putString("bloques", bloques)
            .putString("autorises", autorises)
            .apply();
    }

    static Filtre filtre(Context c) {
        String[] serveurs = AMONT_CLEANBROWSING.equals(amont(c)) ? Filtre.CLEANBROWSING_FAMILLE : Filtre.CLOUDFLARE_FAMILLE;
        return new Filtre(serveurs, rechercheSure(c),
            Arrays.asList(bloques(c).split("[\\s,;]+")), Arrays.asList(autorises(c).split("[\\s,;]+")));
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
