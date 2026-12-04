package dz.flash.sor3a;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowManager;

/**
 * Secours : écran transparent d'un instant. Quand Android refuse le flash à une appli en arrière-plan,
 * il l'accepte pour une appli au premier plan ; cette activité joue le motif puis se ferme.
 */
public class FlashActivity extends Activity {
    private static FlashActivity current;

    static void launch(Context c, Profile p, boolean call) {
        Intent i = new Intent(c, FlashActivity.class)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_NO_ANIMATION
                        | Intent.FLAG_ACTIVITY_EXCLUDE_FROM_RECENTS | Intent.FLAG_ACTIVITY_SINGLE_TOP)
                .putExtra("call", call).putExtra("cnt", p.count).putExtra("on", p.on).putExtra("off", p.off)
                .putExtra("pause", p.pause).putExtra("rep", p.repeats);
        try {
            c.startActivity(i);
            EventLog.add(c, "↳ 🪟 جربت بالشاشة الشفافة");
        } catch (Exception e) {
            EventLog.add(c, "⚠️ ما قدرتش نحل الشاشة الشفافة: " + e.getClass().getSimpleName());
        }
    }

    static void finishIfOpen() {
        FlashActivity a = current;
        if (a != null) a.finish();
    }

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        current = this;
        if (Build.VERSION.SDK_INT >= 27) setShowWhenLocked(true);
        else getWindow().addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE);
        start(getIntent());
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        start(i);
    }

    private void start(Intent i) {
        Profile p = new Profile();
        p.count = i.getIntExtra("cnt", 3); p.on = i.getIntExtra("on", 120); p.off = i.getIntExtra("off", 120);
        p.pause = i.getIntExtra("pause", 500); p.repeats = i.getIntExtra("rep", 1);
        boolean call = i.getBooleanExtra("call", false);
        Flasher.get(this).clearDone();
        Flasher.get(this).playInActivity(p, call, this::finish);
    }

    @Override
    protected void onDestroy() {
        if (current == this) current = null;
        super.onDestroy();
    }
}
