package dz.flash.sor3a;

import android.content.Context;
import android.content.SharedPreferences;

/** Réglages : motif des appels, motif général des messages, motif et activation par appli. */
final class Prefs {
    static final String NAME = "flash";
    static final String CALL = "call";
    static final String MSG = "msg";
    static final String SCREEN_OFF_ONLY = "screen_off_only";
    static final String STRENGTH = "strength";       // 0 = puissance maximale
    static final String APPS_DEFAULT = "apps.def";   // appli sans réglage propre : active ou non
    /** Durée maximale du clignotement pendant une sonnerie. */
    static final long CALL_MAX_MS = 60_000L;

    private Prefs() {}

    static SharedPreferences get(Context c) {
        return c.getApplicationContext().getSharedPreferences(NAME, Context.MODE_PRIVATE);
    }

    static final String MASTER = "master";
    static final String ENGINE = "engine";
    static int engine(Context c) { return get(c).getInt(ENGINE, 0); }
    static final String KEEP_ALIVE = "keep_alive";
    static boolean keepAlive(Context c) { return get(c).getBoolean(KEEP_ALIVE, true); }
    static boolean screenOffOnly(Context c) { return get(c).getBoolean(SCREEN_OFF_ONLY, false); }
    static int strength(Context c) { return get(c).getInt(STRENGTH, 0); }

    static Profile callDefault() {
        Profile p = new Profile();
        p.count = 3; p.on = 120; p.off = 120; p.pause = 700; p.repeats = 1;
        return p;
    }

    /** Défaut des messages ; reprend la vitesse de la version 1.0 si elle existe. */
    static Profile msgDefault(SharedPreferences sp) {
        Profile p = new Profile();
        p.on = Profile.clamp(sp.getInt("on_ms", 120), Profile.MIN_MS, Profile.MAX_MS);
        p.off = Profile.clamp(sp.getInt("off_ms", 120), Profile.MIN_MS, Profile.MAX_MS);
        p.count = Profile.clamp(sp.getInt("count", 3), 1, Profile.MAX_COUNT);
        p.enabled = sp.getBoolean("msgs", true);
        p.pause = 500; p.repeats = 1;
        return p;
    }

    static Profile call(Context c) {
        SharedPreferences sp = get(c);
        Profile d = callDefault();
        d.enabled = sp.getBoolean("calls", true);
        return Profile.load(sp, CALL, d);
    }

    static Profile msg(Context c) {
        SharedPreferences sp = get(c);
        return Profile.load(sp, MSG, msgDefault(sp));
    }

    static String appKey(String pkg) { return "app." + pkg; }

    static boolean appEnabled(Context c, String pkg) {
        SharedPreferences sp = get(c);
        return sp.getBoolean(appKey(pkg) + ".en", sp.getBoolean(APPS_DEFAULT, true));
    }

    static boolean appCustom(Context c, String pkg) {
        return get(c).getBoolean(appKey(pkg) + ".custom", false);
    }

    /** Motif propre à l'appli (initialisé sur le motif général). */
    static Profile appPattern(Context c, String pkg) {
        Profile p = Profile.load(get(c), appKey(pkg), msg(c));
        p.enabled = true;
        return p;
    }

    /** Motif à jouer pour une notification de cette appli, ou null si elle ne doit pas faire clignoter. */
    static Profile forApp(Context c, String pkg) {
        Profile m = msg(c);
        if (!m.enabled || !appEnabled(c, pkg)) return null;
        return appCustom(c, pkg) ? appPattern(c, pkg) : m;
    }
}
