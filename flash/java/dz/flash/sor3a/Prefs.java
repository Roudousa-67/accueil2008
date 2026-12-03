package dz.flash.sor3a;

import android.content.Context;
import android.content.SharedPreferences;

/** Réglages de l'appli (durées en millisecondes). */
final class Prefs {
    static final String NAME = "flash";
    static final String CALLS = "calls";
    static final String MSGS = "msgs";
    static final String SCREEN_OFF_ONLY = "screen_off_only";
    static final String ON_MS = "on_ms";
    static final String OFF_MS = "off_ms";
    static final String COUNT = "count";

    static final int MIN_MS = 30;
    static final int MAX_MS = 1500;
    static final int MAX_COUNT = 30;
    /** Durée maximale du clignotement pendant une sonnerie. */
    static final long CALL_MAX_MS = 60_000L;

    private Prefs() {}

    static SharedPreferences get(Context c) {
        return c.getApplicationContext().getSharedPreferences(NAME, Context.MODE_PRIVATE);
    }

    static boolean calls(Context c) { return get(c).getBoolean(CALLS, true); }
    static boolean msgs(Context c) { return get(c).getBoolean(MSGS, true); }
    static boolean screenOffOnly(Context c) { return get(c).getBoolean(SCREEN_OFF_ONLY, false); }
    static int onMs(Context c) { return clampMs(get(c).getInt(ON_MS, 120)); }
    static int offMs(Context c) { return clampMs(get(c).getInt(OFF_MS, 120)); }
    static int count(Context c) { return Math.max(1, Math.min(MAX_COUNT, get(c).getInt(COUNT, 6))); }

    static int clampMs(int v) { return Math.max(MIN_MS, Math.min(MAX_MS, v)); }
}
