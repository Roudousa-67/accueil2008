package dz.flash.sor3a;

import android.Manifest;
import android.app.Activity;
import android.content.ComponentName;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.os.PowerManager;
import android.provider.Settings;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

/** Écran principal : autorisations, motif des appels, motif général des messages, accès aux applis. */
public class MainActivity extends Activity {
    private SharedPreferences sp;
    private boolean askedNotif;
    private TextView status, strengthVal, logView;
    private Button notifBtn, phoneBtn, batteryBtn;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        sp = Prefs.get(this);
        ScrollView sv = new ScrollView(this);
        LinearLayout root = Ui.column(this);
        int p = Ui.dp(this, 16);
        root.setPadding(p, p, p, Ui.dp(this, 48));
        sv.addView(root);
        setContentView(sv);

        Ui.title(root, "⚡ فلاش سرعة");
        Ui.small(root, "كل حاجة تتحكم فيها: المكالمات عندها النمط تاعها، والرسائل عندها النمط تاعها، وكل تطبيق تقدر تعطيه نمط خاص.");

        // ---- Avertissement : flash du système
        Ui.section(root, "⚠️ مهم: طفّي فلاش النظام");
        Ui.small(root, "إذا الفلاش يخدم كيما ديما (نفس السرعة) كي يجيك اتصال، معناها فلاش النظام تاع التيليفون هو اللي خدام، ماشي هاد التطبيق. لازم تطفيه باش ما يتداخلوش:\n"
                + "• Samsung: الإعدادات ← إمكانية الوصول ← إعدادات متقدمة ← إشعار الفلاش\n"
                + "• Xiaomi/Redmi: الإعدادات ← الإشعارات (ولا تطبيق الهاتف ← الإعدادات) ← فلاش عند الرنين\n"
                + "• Oppo/Realme/Huawei/Honor: دوّر في الإعدادات على «فلاش» ولا «Flash»");
        Ui.button(root, "حل إعدادات إمكانية الوصول", v -> {
            try { startActivity(new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)); } catch (Exception ignored) { }
        });

        // ---- Autorisations
        Ui.section(root, "🔐 الصلاحيات");
        status = Ui.small(root, "");
        notifBtn = Ui.button(root, "فعّل الوصول للإشعارات (الرسائل)", v ->
                startActivity(new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS)));
        phoneBtn = Ui.button(root, "اسمح بحالة الهاتف (المكالمات)", v ->
                requestPermissions(new String[]{Manifest.permission.READ_PHONE_STATE}, 1));
        batteryBtn = Ui.button(root, "ما تخليش البطارية تحبس التطبيق", v -> askBattery());
        Ui.check(root, "خلّي التطبيق خدام ديما في الخلفية (إشعار صغير دايم) — مستحسن", Prefs.keepAlive(this), (v, on) -> {
            sp.edit().putBoolean(Prefs.KEEP_ALIVE, on).apply();
            if (on) KeepAliveService.start(this, "écran"); else KeepAliveService.stop(this);
        });
        Ui.small(root, "Xiaomi/Redmi/Oppo/Huawei: زيد فعّل «التشغيل التلقائي» (Autostart) للتطبيق، وفي قائمة التطبيقات المفتوحة قفّلو بالقفل 🔒.");
        Ui.small(root, "إذا خيار الإشعارات مقفول (Android 13+): معلومات التطبيق ← ⋮ ← «السماح بالإعدادات المقيدة».");
        Ui.button(root, "معلومات التطبيق", v -> startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                Uri.parse("package:" + getPackageName()))));

        // ---- Appels
        Ui.section(root, "📞 المكالمات");
        Profile call = Prefs.call(this);
        Ui.check(root, "فعّل الفلاش كي يجيني اتصال (عادي، واتساب…)", call.enabled,
                (v, on) -> sp.edit().putBoolean(Prefs.CALL + ".en", on).apply());
        new ProfileEditor(root, Prefs.CALL, call, true);

        // ---- Messages
        Ui.section(root, "💬 الرسائل (النمط العام)");
        Profile msg = Prefs.msg(this);
        Ui.check(root, "فعّل الفلاش كي يجيني ميساج ولا إشعار", msg.enabled,
                (v, on) -> sp.edit().putBoolean(Prefs.MSG + ".en", on).apply());
        Ui.small(root, "هاد النمط يخدم لكل تطبيق ما عندوش نمط خاص بيه.");
        new ProfileEditor(root, Prefs.MSG, msg, false);

        Ui.section(root, "📱 التطبيقات");
        Ui.small(root, "اختار شكون يشعل الفلاش (سناب شات، SMS، واتساب، إنستغرام…) وعطي لكل واحد النمط تاعو.");
        Ui.button(root, "اختار التطبيقات ونمط كل واحد ←", v -> startActivity(new Intent(this, AppsActivity.class)));

        // ---- Journal
        Ui.section(root, "🧪 واش صرا (آخر الأحداث)");
        Ui.small(root, "عيّط لروحك ولا بعث ميساج، ومن بعد ارجع هنا: تشوف واش التطبيق حس بيه ولا لا.");
        logView = Ui.text(root, "", 13);
        logView.setTextIsSelectable(true);
        LinearLayout lr = Ui.row(root);
        Ui.chip(lr, "حدّث", v -> logView.setText(EventLog.read(this)));
        Ui.chip(lr, "امسح", v -> { EventLog.clear(this); logView.setText(EventLog.read(this)); });

        // ---- Général
        Ui.section(root, "⚙️ عام");
        Ui.check(root, "غير كي تكون الشاشة مطفية", Prefs.screenOffOnly(this),
                (v, on) -> sp.edit().putBoolean(Prefs.SCREEN_OFF_ONLY, on).apply());
        int max = Flasher.get(this).maxStrength();
        if (max > 1) {
            strengthVal = Ui.label(root, "");
            int cur = Prefs.strength(this);
            Ui.seek(root, max - 1, (cur <= 0 ? max : cur) - 1, v -> {
                int lvl = v + 1;
                sp.edit().putInt(Prefs.STRENGTH, lvl >= max ? 0 : lvl).apply();
                showStrength(max);
            });
            showStrength(max);
        } else {
            Ui.small(root, "قوة الضوء: هاد التيليفون ما يخليش نبدلوها (يلزم Android 13 وفلاش يقبل).");
        }
    }

    private void showStrength(int max) {
        int lvl = Prefs.strength(this);
        strengthVal.setText("قوة الضوء: " + (lvl <= 0 ? max : lvl) + " / " + max);
    }

    @Override
    protected void onResume() {
        super.onResume();
        refreshStatus();
        logView.setText(EventLog.read(this));
        KeepAliveService.start(this, "écran");
    }

    @Override
    protected void onPause() {
        super.onPause();
        ProfileEditor.stopTests(this);
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
        refreshStatus();
    }

    private void refreshStatus() {
        boolean notif = notifAccess();
        boolean phone = checkSelfPermission(Manifest.permission.READ_PHONE_STATE) == PackageManager.PERMISSION_GRANTED;
        PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
        boolean battery = pm != null && pm.isIgnoringBatteryOptimizations(getPackageName());
        boolean flash = Flasher.get(this).hasFlash();
        if (android.os.Build.VERSION.SDK_INT >= 33
                && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED
                && !askedNotif) {
            askedNotif = true;
            requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 2);
        }
        status.setText((flash ? "✅ فلاش موجود" : "❌ ما كانش فلاش") + "\n"
                + (notif ? "✅" : "❌") + " الوصول للإشعارات\n"
                + (phone ? "✅" : "❌") + " حالة الهاتف\n"
                + (battery ? "✅" : "⚠️") + " البطارية بلا قيود");
        notifBtn.setVisibility(notif ? android.view.View.GONE : android.view.View.VISIBLE);
        phoneBtn.setVisibility(phone ? android.view.View.GONE : android.view.View.VISIBLE);
        batteryBtn.setVisibility(battery ? android.view.View.GONE : android.view.View.VISIBLE);
    }

    private boolean notifAccess() {
        String flat = Settings.Secure.getString(getContentResolver(), "enabled_notification_listeners");
        if (flat == null) return false;
        ComponentName me = new ComponentName(this, FlashListener.class);
        for (String s : flat.split(":")) if (me.equals(ComponentName.unflattenFromString(s))) return true;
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
}
