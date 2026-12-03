package dz.flash.sor3a;

import android.content.Context;
import android.content.SharedPreferences;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/** Journal court des derniers événements (pour comprendre pourquoi le flash n'a pas réagi). */
final class EventLog {
    private static final String KEY = "log";
    private static final int MAX = 40;

    private EventLog() {}

    static synchronized void add(Context c, String msg) {
        SharedPreferences sp = Prefs.get(c);
        String t = new SimpleDateFormat("dd/MM HH:mm:ss", Locale.ROOT).format(new Date());
        String all = t + "  " + msg + "\n" + sp.getString(KEY, "");
        String[] lines = all.split("\n");
        if (lines.length > MAX) {
            StringBuilder b = new StringBuilder();
            for (int i = 0; i < MAX; i++) b.append(lines[i]).append('\n');
            all = b.toString();
        }
        sp.edit().putString(KEY, all).apply();
    }

    static String read(Context c) {
        String s = Prefs.get(c).getString(KEY, "");
        return s.isEmpty() ? "(ما كان والو حتى لدروك)" : s;
    }

    static void clear(Context c) { Prefs.get(c).edit().remove(KEY).apply(); }
}
