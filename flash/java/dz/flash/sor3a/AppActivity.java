package dz.flash.sor3a;

import android.app.Activity;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.View;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

/** Réglage d'une appli : flash oui/non, motif général ou motif propre. */
public class AppActivity extends Activity {
    static final String EXTRA_PKG = "pkg", EXTRA_NAME = "name";

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        String pkg = getIntent().getStringExtra(EXTRA_PKG);
        String name = getIntent().getStringExtra(EXTRA_NAME);
        if (pkg == null) { finish(); return; }
        if (name == null) name = pkg;
        SharedPreferences sp = Prefs.get(this);
        String key = Prefs.appKey(pkg);

        ScrollView sv = new ScrollView(this);
        LinearLayout root = Ui.column(this);
        int p = Ui.dp(this, 16);
        root.setPadding(p, p, p, Ui.dp(this, 48));
        sv.addView(root);
        setContentView(sv);

        Ui.title(root, name);
        Ui.small(root, pkg);

        Ui.check(root, "الفلاش يخدم كي يجيني إشعار من هاد التطبيق", Prefs.appEnabled(this, pkg),
                (v, on) -> sp.edit().putBoolean(key + ".en", on).apply());
        TextView hint = Ui.small(root, "");

        LinearLayout holder = Ui.column(this);
        Ui.check(root, "نمط خاص بهاد التطبيق (ماشي النمط العام تاع الرسائل)", Prefs.appCustom(this, pkg),
                (v, on) -> {
                    sp.edit().putBoolean(key + ".custom", on).apply();
                    holder.setVisibility(on ? View.VISIBLE : View.GONE);
                    hint.setText(on ? "" : "دروك يستعمل النمط العام تاع الرسائل.");
                });
        root.addView(holder, new LinearLayout.LayoutParams(-1, -2));
        new ProfileEditor(holder, key, Prefs.appPattern(this, pkg), false);
        boolean custom = Prefs.appCustom(this, pkg);
        holder.setVisibility(custom ? View.VISIBLE : View.GONE);
        hint.setText(custom ? "" : "دروك يستعمل النمط العام تاع الرسائل.");

        if (!Prefs.msg(this).enabled) {
            Ui.small(root, "⚠️ الرسائل مطفية في الصفحة الرئيسية: حتى تطبيق ما يشعل الفلاش حتى تفعّلها.");
        }
    }

    @Override
    protected void onPause() {
        super.onPause();
        ProfileEditor.stopTests(this);
    }
}
