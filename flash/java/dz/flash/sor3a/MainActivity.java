package dz.flash.sor3a;

import android.Manifest;
import android.app.Activity;
import android.content.ComponentName;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Bundle;
import android.os.PowerManager;
import android.provider.Settings;
import android.view.Gravity;
import android.view.View;
import android.widget.Button;
import android.widget.CheckBox;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.SeekBar;
import android.widget.TextView;
import android.widget.Toast;

/** Écran unique : autorisations, choix des alertes et réglage de la vitesse du flash. */
public class MainActivity extends Activity {
    private SharedPreferences sp;
    private LinearLayout root;
    private TextView status;
    private Button notifBtn, phoneBtn, batteryBtn, testBtn;
    private SeekBar onBar, offBar, countBar;
    private TextView onVal, offVal, countVal, speedVal;
    private boolean testing;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        sp = Prefs.get(this);

        ScrollView sv = new ScrollView(this);
        root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
        int p = dp(16);
        root.setPadding(p, p, p, dp(40));
        sv.addView(root);
        setContentView(sv);

        title("⚡ فلاش سرعة");
        small("الفلاش يشعل ويطفي كي يجيك اتصال ولا ميساج، وانت تختار السرعة.");

        // --- Autorisations
        section("1. الصلاحيات");
        status = small("");
        notifBtn = button("فعّل الوصول للإشعارات (الميساجات)", v ->
                startActivity(new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS)));
        phoneBtn = button("اسمح بحالة الهاتف (المكالمات)", v ->
                requestPermissions(new String[]{Manifest.permission.READ_PHONE_STATE}, 1));
        batteryBtn = button("ما تخليش البطارية تحبس التطبيق", v -> askBattery());
        small("إذا الزر تاع الإشعارات راه مقفول (Android 13 وما فوق): روح لـ معلومات التطبيق ← ⋮ ← «السماح بالإعدادات المقيدة»، ومن بعد عاود.");
        button("معلومات التطبيق", v -> startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                Uri.parse("package:" + getPackageName()))));

        // --- Quand clignoter
        section("2. وقتاش يخدم الفلاش");
        check("المكالمات (يبقى يشعل ويطفي حتى ترد ولا تقطع)", Prefs.CALLS, true);
        check("الميساجات والإشعارات (SMS، واتساب، ميسنجر…)", Prefs.MSGS, true);
        check("غير كي تكون الشاشة مطفية", Prefs.SCREEN_OFF_ONLY, false);

        // --- Vitesse
        section("3. السرعة");
        speedVal = small("");
        LinearLayout presets = new LinearLayout(this);
        presets.setOrientation(LinearLayout.HORIZONTAL);
        root.addView(presets, new LinearLayout.LayoutParams(-1, -2));
        preset(presets, "بطيء", 600, 600);
        preset(presets, "متوسط", 250, 250);
        preset(presets, "سريع", 100, 100);
        preset(presets, "سريع بزاف", 40, 50);

        onVal = label("");
        onBar = bar(Prefs.MAX_MS - Prefs.MIN_MS, Prefs.onMs(this) - Prefs.MIN_MS, v -> save(Prefs.ON_MS, v + Prefs.MIN_MS));
        offVal = label("");
        offBar = bar(Prefs.MAX_MS - Prefs.MIN_MS, Prefs.offMs(this) - Prefs.MIN_MS, v -> save(Prefs.OFF_MS, v + Prefs.MIN_MS));
        countVal = label("");
        countBar = bar(Prefs.MAX_COUNT - 1, Prefs.count(this) - 1, v -> save(Prefs.COUNT, v + 1));
        small("الرقم الصغير = أسرع. تحت 50 ms بعض التيليفونات ما يلحقوش ويبان الفلاش مش منتظم.");

        testBtn = button("▶ جرّب السرعة", v -> toggleTest());

        refreshValues();
    }

    @Override
    protected void onResume() {
        super.onResume();
        refreshStatus();
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (testing) toggleTest();
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
        refreshStatus();
    }

    // ---------------------------------------------------------------- logique

    private void toggleTest() {
        Flasher f = Flasher.get(this);
        if (!f.hasFlash()) { Toast.makeText(this, "ما لقيتش فلاش في هاد التيليفون", Toast.LENGTH_LONG).show(); return; }
        testing = !testing;
        if (testing) {
            f.stop();
            f.blink(Prefs.MAX_COUNT * 4, Prefs.onMs(this), Prefs.offMs(this));
            testBtn.setText("■ حبس التجربة");
        } else {
            f.stop();
            testBtn.setText("▶ جرّب السرعة");
        }
    }

    private void restartTestIfRunning() {
        if (!testing) return;
        Flasher f = Flasher.get(this);
        f.stop();
        f.blink(Prefs.MAX_COUNT * 4, Prefs.onMs(this), Prefs.offMs(this));
    }

    private void save(String key, int v) {
        sp.edit().putInt(key, v).apply();
        refreshValues();
        restartTestIfRunning();
    }

    private void refreshValues() {
        int on = Prefs.onMs(this), off = Prefs.offMs(this);
        onVal.setText("مدة الضوء: " + on + " ms");
        offVal.setText("مدة الإطفاء: " + off + " ms");
        countVal.setText("عدد الومضات في كل ميساج: " + Prefs.count(this));
        double perSec = 1000.0 / (on + off);
        speedVal.setText(String.format(java.util.Locale.ROOT, "دروك: %.1f ومضة في الثانية", perSec));
    }

    private void refreshStatus() {
        boolean notif = notifAccess();
        boolean phone = checkSelfPermission(Manifest.permission.READ_PHONE_STATE) == PackageManager.PERMISSION_GRANTED;
        PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
        boolean battery = pm != null && pm.isIgnoringBatteryOptimizations(getPackageName());
        boolean flash = Flasher.get(this).hasFlash();
        status.setText((flash ? "✅ فلاش موجود" : "❌ ما كانش فلاش") + "\n"
                + (notif ? "✅" : "❌") + " الوصول للإشعارات\n"
                + (phone ? "✅" : "❌") + " حالة الهاتف\n"
                + (battery ? "✅" : "⚠️") + " البطارية بلا قيود");
        notifBtn.setVisibility(notif ? View.GONE : View.VISIBLE);
        phoneBtn.setVisibility(phone ? View.GONE : View.VISIBLE);
        batteryBtn.setVisibility(battery ? View.GONE : View.VISIBLE);
    }

    private boolean notifAccess() {
        String flat = Settings.Secure.getString(getContentResolver(), "enabled_notification_listeners");
        if (flat == null) return false;
        ComponentName me = new ComponentName(this, FlashListener.class);
        for (String s : flat.split(":")) {
            ComponentName cn = ComponentName.unflattenFromString(s);
            if (me.equals(cn)) return true;
        }
        return false;
    }

    private void askBattery() {
        try {
            startActivity(new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS,
                    Uri.parse("package:" + getPackageName())));
        } catch (Exception e) {
            startActivity(new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS));
        }
    }

    // ---------------------------------------------------------------- vues

    private interface IntCb { void on(int v); }

    private static final class BarListener implements SeekBar.OnSeekBarChangeListener {
        private final IntCb cb;
        BarListener(IntCb cb) { this.cb = cb; }
        @Override public void onProgressChanged(SeekBar bar, int v, boolean fromUser) { if (fromUser) cb.on(v); }
        @Override public void onStartTrackingTouch(SeekBar bar) { }
        @Override public void onStopTrackingTouch(SeekBar bar) { }
    }

    private int dp(int v) { return Math.round(v * getResources().getDisplayMetrics().density); }

    private TextView title(String s) {
        TextView t = text(s, 26);
        t.setTypeface(Typeface.DEFAULT_BOLD);
        return t;
    }

    private void section(String s) {
        TextView t = text(s, 19);
        t.setTypeface(Typeface.DEFAULT_BOLD);
        t.setTextColor(Color.rgb(255, 200, 40));
        ((LinearLayout.LayoutParams) t.getLayoutParams()).topMargin = dp(22);
    }

    private TextView small(String s) {
        TextView t = text(s, 14);
        t.setAlpha(0.85f);
        return t;
    }

    private TextView label(String s) {
        TextView t = text(s, 16);
        ((LinearLayout.LayoutParams) t.getLayoutParams()).topMargin = dp(12);
        return t;
    }

    private TextView text(String s, int sp) {
        TextView t = new TextView(this);
        t.setText(s);
        t.setTextSize(sp);
        t.setGravity(Gravity.START);
        t.setTextDirection(View.TEXT_DIRECTION_RTL);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2);
        lp.topMargin = dp(6);
        root.addView(t, lp);
        return t;
    }

    private Button button(String s, View.OnClickListener l) {
        Button btn = new Button(this);
        btn.setText(s);
        btn.setAllCaps(false);
        btn.setOnClickListener(l);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2);
        lp.topMargin = dp(8);
        root.addView(btn, lp);
        return btn;
    }

    private void check(String s, String key, boolean def) {
        CheckBox c = new CheckBox(this);
        c.setText(s);
        c.setTextSize(16);
        c.setChecked(sp.getBoolean(key, def));
        c.setOnCheckedChangeListener((v, on) -> sp.edit().putBoolean(key, on).apply());
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2);
        lp.topMargin = dp(6);
        root.addView(c, lp);
    }

    private void preset(LinearLayout row, String s, int on, int off) {
        Button btn = new Button(this);
        btn.setText(s);
        btn.setAllCaps(false);
        btn.setTextSize(13);
        GradientDrawable bg = new GradientDrawable();
        bg.setCornerRadius(dp(10));
        bg.setColor(Color.rgb(60, 60, 75));
        btn.setBackground(bg);
        btn.setTextColor(Color.WHITE);
        btn.setOnClickListener(v -> {
            sp.edit().putInt(Prefs.ON_MS, on).putInt(Prefs.OFF_MS, off).apply();
            onBar.setProgress(on - Prefs.MIN_MS);
            offBar.setProgress(off - Prefs.MIN_MS);
            refreshValues();
            restartTestIfRunning();
        });
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, dp(48), 1f);
        lp.setMargins(dp(3), dp(8), dp(3), 0);
        row.addView(btn, lp);
    }

    private SeekBar bar(int max, int value, IntCb cb) {
        SeekBar s = new SeekBar(this);
        s.setMax(max);
        s.setProgress(value);
        s.setOnSeekBarChangeListener(new BarListener(cb));
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, dp(44));
        root.addView(s, lp);
        return s;
    }
}
