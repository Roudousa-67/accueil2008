package dz.flash.sor3a;

import android.content.Context;
import android.os.SystemClock;
import android.telephony.TelephonyManager;

/** Point d'entrée unique : décide si un appel ou un message doit faire clignoter, et évite les doublons. */
final class Trigger {
    private static String lastPkg;
    private static long lastAt;

    private Trigger() {}

    /** État d'appel lu en direct (l'état mémorisé peut rester bloqué si un changement a été manqué). */
    @SuppressWarnings("deprecation")
    static boolean inCall(Context c) {
        try {
            if (c.checkSelfPermission(android.Manifest.permission.READ_PHONE_STATE) == android.content.pm.PackageManager.PERMISSION_GRANTED) {
                TelephonyManager tm = (TelephonyManager) c.getSystemService(Context.TELEPHONY_SERVICE);
                int st = tm.getCallState();
                Flasher.phoneState = st == TelephonyManager.CALL_STATE_IDLE ? TelephonyManager.EXTRA_STATE_IDLE
                        : st == TelephonyManager.CALL_STATE_RINGING ? TelephonyManager.EXTRA_STATE_RINGING
                        : TelephonyManager.EXTRA_STATE_OFFHOOK;
                return st != TelephonyManager.CALL_STATE_IDLE;
            }
        } catch (Exception ignored) { }
        return !TelephonyManager.EXTRA_STATE_IDLE.equals(Flasher.phoneState);
    }

    static boolean master(Context c) { return Prefs.get(c).getBoolean(Prefs.MASTER, true); }

    static void callRinging(Context c, String source) {
        if (!master(c)) { EventLog.add(c, "↳ التطبيق مطفي (الزر الكبير)"); return; }
        Profile call = Prefs.call(c);
        Flasher f = Flasher.get(c);
        if (!call.enabled) EventLog.add(c, "↳ المكالمات مطفية في الإعدادات");
        else if (Flasher.blockedByScreen(c)) EventLog.add(c, "↳ الشاشة شاعلة (خيار «غير كي تكون الشاشة مطفية»)");
        else if (!f.isCallRunning()) { f.play(call, true, false, null); EventLog.add(c, "⚡ فلاش المكالمة بدا (" + source + ")"); }
    }

    static void callEnded(Context c) {
        Flasher f = Flasher.get(c);
        if (f.isCallRunning()) f.stop();
        FlashActivity.finishIfOpen();
    }

    /** {@code test} : notification d'essai de l'appli, jouée avec le motif général même si les filtres l'excluent. */
    static void message(Context c, String pkg, String source, boolean test) {
        if (!master(c)) return;
        long now = SystemClock.uptimeMillis();
        synchronized (Trigger.class) {
            if (pkg.equals(lastPkg) && now - lastAt < 1200) return; // déjà reçu par l'autre voie
            lastPkg = pkg;
            lastAt = now;
        }
        Profile prof = test ? Prefs.msg(c) : Prefs.forApp(c, pkg);
        if (prof == null) return;
        if (!test && inCall(c)) { EventLog.add(c, "⏭ " + pkg + ": راك في مكالمة"); return; }
        if (!test && Flasher.blockedByScreen(c)) { EventLog.add(c, "⏭ " + pkg + ": الشاشة شاعلة (خيار)"); return; }
        Flasher.get(c).play(prof, false, false, null);
        EventLog.add(c, (test ? "🔔 التجربة وصلت" : "💬 ميساج من " + pkg) + " (" + source + ") ← ⚡ " + prof.count + "×" + prof.repeats);
    }
}
