package dz.flash.sor3a;

import android.content.SharedPreferences;

/**
 * Un motif de clignotement : {@code count} éclairs (allumé {@code on} ms, éteint {@code off} ms) forment une
 * salve ; les salves sont séparées par {@code pause} ms et répétées {@code repeats} fois (appel : jusqu'au décroché).
 */
final class Profile {
    static final int MIN_MS = 30, MAX_MS = 1500, MAX_PAUSE = 5000, MAX_COUNT = 20, MAX_REPEATS = 10;

    boolean enabled = true;
    int count = 3, on = 120, off = 120, pause = 600, repeats = 1;

    Profile copy() {
        Profile p = new Profile();
        p.enabled = enabled; p.count = count; p.on = on; p.off = off; p.pause = pause; p.repeats = repeats;
        return p;
    }

    static Profile load(SharedPreferences sp, String pre, Profile def) {
        Profile p = new Profile();
        p.enabled = sp.getBoolean(pre + ".en", def.enabled);
        p.count = clamp(sp.getInt(pre + ".cnt", def.count), 1, MAX_COUNT);
        p.on = clamp(sp.getInt(pre + ".on", def.on), MIN_MS, MAX_MS);
        p.off = clamp(sp.getInt(pre + ".off", def.off), MIN_MS, MAX_MS);
        p.pause = clamp(sp.getInt(pre + ".pause", def.pause), 0, MAX_PAUSE);
        p.repeats = clamp(sp.getInt(pre + ".rep", def.repeats), 1, MAX_REPEATS);
        return p;
    }

    void save(SharedPreferences sp, String pre) {
        sp.edit().putBoolean(pre + ".en", enabled).putInt(pre + ".cnt", count).putInt(pre + ".on", on)
                .putInt(pre + ".off", off).putInt(pre + ".pause", pause).putInt(pre + ".rep", repeats).apply();
    }

    /** Écrit le motif sans toucher à l'activation (pour les applis). */
    void savePattern(SharedPreferences sp, String pre) {
        sp.edit().putInt(pre + ".cnt", count).putInt(pre + ".on", on).putInt(pre + ".off", off)
                .putInt(pre + ".pause", pause).putInt(pre + ".rep", repeats).apply();
    }

    static int clamp(int v, int lo, int hi) { return Math.max(lo, Math.min(hi, v)); }
}
