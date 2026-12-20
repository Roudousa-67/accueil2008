package dz.flash.sor3a;

import android.Manifest;
import android.app.Activity;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.ComponentName;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;
import android.provider.Settings;
import android.view.Gravity;
import android.view.View;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

/** Écran principal : interrupteur général, étapes à valider, motifs appels / messages, essai, journal. */
public class MainActivity extends Activity {
    private SharedPreferences sp;
    private TextView masterBtn, steps, strengthVal, logView, engineVal, appsMode;
    private Button fixBtn;
    private Runnable fixAction;
    private String lastSteps = "";
    private final Handler h = new Handler(Looper.getMainLooper());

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

        // ---- Interrupteur général
        masterBtn = new TextView(this);
        masterBtn.setGravity(Gravity.CENTER);
        masterBtn.setTextSize(22);
        masterBtn.setTypeface(Typeface.DEFAULT_BOLD);
        masterBtn.setTextColor(Color.WHITE);
        masterBtn.setOnClickListener(v -> {
            sp.edit().putBoolean(Prefs.MASTER, !Trigger.master(this)).apply();
            if (Trigger.master(this)) KeepAliveService.start(this, "écran", true);
            refreshStatus();
        });
        LinearLayout.LayoutParams mlp = new LinearLayout.LayoutParams(-1, Ui.dp(this, 72));
        mlp.topMargin = Ui.dp(this, 12);
        root.addView(masterBtn, mlp);

        // ---- Étapes
        Ui.section(root, "✅ باش يخدم في الخلفية");
        steps = Ui.text(root, "", 15);
        fixBtn = Ui.button(root, "", v -> { if (fixAction != null) fixAction.run(); });
        Ui.small(root, "دير الخطوات وحدة بوحدة: الزر يوريك الخطوة اللي ناقصة. كي يكملو كامل يولي كلش ✅.");
        Ui.button(root, "🔔 تجربة حقيقية: اضغط وطفّي الشاشة (10 ثواني)", v -> backgroundTest());
        Ui.small(root, "إذا الفلاش شعل والشاشة مطفية، معناها التطبيق يخدم في الخلفية ✅.");
        Ui.button(root, "📋 نسخ التقرير (ولصقو في المحادثة)", v -> copyReport());

        Ui.small(root, "⚠️ طفّي فلاش النظام تاع التيليفون (Samsung: إمكانية الوصول ← إعدادات متقدمة ← إشعار الفلاش؛ Xiaomi: الإعدادات ← الإشعارات ← فلاش) باش ما يتداخلش.");
        Ui.small(root, "Xiaomi/Redmi/Oppo/Huawei: فعّل «التشغيل التلقائي» (Autostart) للتطبيق، وفي قائمة التطبيقات المفتوحة قفّلو بالقفل 🔒.");
        Ui.button(root, "معلومات التطبيق (Autostart، الإعدادات المقيدة…)", v -> openAppInfo());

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
        appsMode = Ui.label(root, "");
        LinearLayout am = Ui.row(root);
        Ui.chip(am, "كل التطبيقات", v -> setAppsMode(true));
        Ui.chip(am, "غير اللي نختارهم", v -> setAppsMode(false));
        Ui.button(root, "اختار التطبيقات ونمط كل واحد ←", v -> startActivity(new Intent(this, AppsActivity.class)));

        // ---- Journal
        Ui.section(root, "🧪 واش صرا (آخر الأحداث)");
        Ui.small(root, "عيّط لروحك ولا بعث ميساج، ومن بعد ارجع هنا وصوّر هاد الجزء.");
        logView = Ui.text(root, "", 13);
        logView.setTextIsSelectable(true);
        LinearLayout lr = Ui.row(root);
        Ui.chip(lr, "حدّث", v -> logView.setText(EventLog.read(this)));
        Ui.chip(lr, "امسح", v -> { EventLog.clear(this); logView.setText(EventLog.read(this)); });

        // ---- Général
        Ui.section(root, "⚙️ عام");
        Ui.check(root, "غير كي تكون الشاشة مطفية", Prefs.screenOffOnly(this),
                (v, on) -> sp.edit().putBoolean(Prefs.SCREEN_OFF_ONLY, on).apply());
        Ui.check(root, "خلّي التطبيق خدام ديما في الخلفية (إشعار صغير دايم) — لازم", Prefs.keepAlive(this), (v, on) -> {
            sp.edit().putBoolean(Prefs.KEEP_ALIVE, on).apply();
            if (on) KeepAliveService.start(this, "écran", true); else KeepAliveService.stop(this);
            refreshStatus();
        });
        engineVal = Ui.label(root, "");
        LinearLayout er = Ui.row(root);
        Ui.chip(er, "تلقائي", v -> setEngine(0));
        Ui.chip(er, "خفيفة", v -> setEngine(1));
        Ui.chip(er, "الكاميرا", v -> setEngine(2));
        Ui.chip(er, "الشاشة", v -> setEngine(3));
        Ui.small(root, "«تلقائي» = الطريقة الخفيفة كي تكون الشاشة شاعلة، والكاميرا كي تكون مطفية (لازم في Samsung). «الكاميرا» = تبدا بعد نص ثانية والومضة ما تنقصش على 80 ms، والسرعة تقريبية. «الشاشة» = الشاشة تشعل لحظة مع الفلاش — هي اللي تعطي السرعة بالضبط كيما راك مريڨلها.");
        showEngine();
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
        }
        Ui.small(root, "Android " + Build.VERSION.RELEASE + " · " + Build.MANUFACTURER + " " + Build.MODEL + " · نسخة التطبيق 3.5");
    }

    private void copyReport() {
        refreshStatus();
        String r = "تقرير فلاش سرعة 3.5\n" + Build.MANUFACTURER + " " + Build.MODEL + " · Android " + Build.VERSION.RELEASE
                + " (API " + Build.VERSION.SDK_INT + ")\nشاعل: " + Trigger.master(this) + " · الطريقة: " + Prefs.engine(this)
                + "\nمكالمات: " + desc(Prefs.call(this)) + "\nرسائل: " + desc(Prefs.msg(this)) + "\n" + lastSteps
                + "\n--- الأحداث ---\n" + EventLog.read(this);
        android.content.ClipboardManager cm = (android.content.ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
        cm.setPrimaryClip(android.content.ClipData.newPlainText("flash", r));
        Toast.makeText(this, "تنسخ ✅ دروك لصقو في المحادثة", Toast.LENGTH_LONG).show();
    }

    private void setAppsMode(boolean all) {
        if (all != sp.getBoolean(Prefs.APPS_DEFAULT, true)) {
            SharedPreferences.Editor e = sp.edit().putBoolean(Prefs.APPS_DEFAULT, all);
            for (String k : sp.getAll().keySet()) if (k.startsWith("app.") && k.endsWith(".en")) e.remove(k);
            e.apply();
        }
        showAppsMode();
        if (!all) {
            Toast.makeText(this, "دروك علّم ✔ على التطبيقات اللي تحبهم", Toast.LENGTH_LONG).show();
            startActivity(new Intent(this, AppsActivity.class));
        }
    }

    private void showAppsMode() {
        boolean all = sp.getBoolean(Prefs.APPS_DEFAULT, true);
        int on = 0, off = 0;
        for (java.util.Map.Entry<String, ?> en : sp.getAll().entrySet()) {
            String k = en.getKey();
            if (k.startsWith("app.") && k.endsWith(".en") && en.getValue() instanceof Boolean) {
                if ((Boolean) en.getValue()) on++; else off++;
            }
        }
        appsMode.setText(all ? "الفلاش يخدم لكل التطبيقات" + (off > 0 ? " غير " + off + " مطفيين" : "")
                : "الفلاش يخدم غير لـ " + on + " تطبيقات اللي اخترتهم");
    }

    private void setEngine(int e) {
        sp.edit().putInt(Prefs.ENGINE, e).apply();
        showEngine();
    }

    private void showEngine() {
        int e = Prefs.engine(this);
        engineVal.setText("طريقة تشعيل الفلاش: " + (e == 1 ? "الخفيفة" : e == 2 ? "الكاميرا" : e == 3 ? "الشاشة" : "تلقائي"));
    }

    private static String desc(Profile p) {
        return (p.enabled ? "" : "(مطفي) ") + p.count + "× on " + p.on + " off " + p.off + " pause " + p.pause + " rep " + p.repeats;
    }

    private void showStrength(int max) {
        int lvl = Prefs.strength(this);
        strengthVal.setText("قوة الضوء: " + (lvl <= 0 ? max : lvl) + " / " + max);
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (Trigger.master(this)) KeepAliveService.start(this, "écran", true);
        h.postDelayed(this::refreshStatus, 400);
        refreshStatus();
        logView.setText(EventLog.read(this));
        showAppsMode();
    }

    @Override
    protected void onPause() {
        super.onPause();
        ProfileEditor.stopTests(this);
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
        if (Trigger.master(this)) KeepAliveService.start(this, "écran", true);
        refreshStatus();
    }

    // ---------------------------------------------------------------- état

    private boolean granted(String perm) { return checkSelfPermission(perm) == PackageManager.PERMISSION_GRANTED; }

    private void refreshStatus() {
        boolean master = Trigger.master(this);
        GradientDrawable bg = new GradientDrawable();
        bg.setCornerRadius(Ui.dp(this, 18));
        bg.setColor(master ? Color.rgb(30, 150, 70) : Color.rgb(150, 40, 40));
        masterBtn.setBackground(bg);
        masterBtn.setText(master ? "🟢 فلاش التطبيق شاعل\n(اضغط باش تطفيه)" : "🔴 فلاش التطبيق مطفي\n(اضغط باش تشعلو)");

        boolean flash = Flasher.get(this).hasFlash();
        boolean listener = enabledIn("enabled_notification_listeners", FlashListener.class);
        boolean access = accessibilityOn();
        boolean phone = granted(Manifest.permission.READ_PHONE_STATE);
        boolean cam = granted(Manifest.permission.CAMERA);
        boolean notifPerm = Build.VERSION.SDK_INT < 33 || granted("android.permission.POST_NOTIFICATIONS");
        PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
        boolean battery = pm != null && pm.isIgnoringBatteryOptimizations(getPackageName());
        boolean service = Prefs.keepAlive(this) && KeepAliveService.isRunning();
        boolean overlay = Settings.canDrawOverlays(this);

        StringBuilder s = new StringBuilder();
        s.append(flash ? "✅" : "❌").append(" فلاش موجود\n");
        s.append(phone ? "✅" : "❌").append(" 1. حالة الهاتف (المكالمات)\n");
        s.append(cam ? "✅" : "❌").append(" 2. الكاميرا (باش يشعل الفلاش في الخلفية)\n");
        s.append(notifPerm ? "✅" : "❌").append(" 3. الإشعارات (باش تبقى الخدمة)\n");
        s.append(listener ? "✅" : "❌").append(" 4. الوصول للإشعارات (الرسائل)\n");
        s.append(access ? "✅" : "➖").append(" 5. إمكانية الوصول (اختياري، أقوى)\n");
        s.append(battery ? "✅" : "❌").append(" 6. البطارية بلا قيود\n");
        s.append(service ? "✅" : "❌").append(" 7. الخدمة خدامة")
                .append(service && KeepAliveService.hasCamera() ? " مع الفلاش" : "").append('\n');
        s.append(overlay ? "✅" : "❌").append(" 8. الظهور فوق التطبيقات (باش يقدر يشعل الفلاش كي يرفض أندرويد)");
        lastSteps = s.toString();
        steps.setText(s);

        fixAction = null;
        String label = null;
        if (!phone || !cam || !notifPerm) {
            label = "👉 اسمح بالصلاحيات (1، 2، 3)";
            fixAction = () -> requestPermissions(new String[]{Manifest.permission.READ_PHONE_STATE, Manifest.permission.CAMERA,
                    "android.permission.POST_NOTIFICATIONS"}, 1);
        } else if (!listener) {
            label = "👉 4. فعّل «فلاش سرعة» في الوصول للإشعارات";
            fixAction = () -> {
                Toast.makeText(this, "إذا كان مقفول: معلومات التطبيق ← ⋮ ← السماح بالإعدادات المقيدة", Toast.LENGTH_LONG).show();
                startActivity(new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS));
            };
        } else if (!battery) {
            label = "👉 6. خلّي البطارية بلا قيود";
            fixAction = this::askBattery;
        } else if (!service && Prefs.keepAlive(this)) {
            label = "👉 7. شغّل الخدمة";
            fixAction = () -> { KeepAliveService.start(this, "écran", true); h.postDelayed(this::refreshStatus, 500); };
        } else if (!overlay) {
            label = "👉 8. اسمح «الظهور فوق التطبيقات» لفلاش سرعة";
            fixAction = () -> {
                try {
                    startActivity(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + getPackageName())));
                } catch (Exception e) {
                    startActivity(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION));
                }
            };
        } else if (!access) {
            label = "➕ 5. (اختياري) فعّل «فلاش سرعة» في إمكانية الوصول";
            fixAction = () -> {
                Toast.makeText(this, "التطبيقات المثبتة ← فلاش سرعة ← شغّل", Toast.LENGTH_LONG).show();
                startActivity(new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS));
            };
        }
        fixBtn.setVisibility(label == null ? View.GONE : View.VISIBLE);
        if (label != null) fixBtn.setText(label);
    }

    private boolean enabledIn(String setting, Class<?> cls) {
        String flat = Settings.Secure.getString(getContentResolver(), setting);
        if (flat == null) return false;
        ComponentName me = new ComponentName(this, cls);
        for (String s : flat.split(":")) if (me.equals(ComponentName.unflattenFromString(s))) return true;
        return false;
    }

    private boolean accessibilityOn() { return enabledIn(Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES, FlashAccessibility.class); }

    private void askBattery() {
        try {
            startActivity(new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS,
                    Uri.parse("package:" + getPackageName())));
        } catch (Exception e) {
            startActivity(new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS));
        }
    }

    private void openAppInfo() {
        startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName())));
    }

    // ---------------------------------------------------------------- essai en arrière-plan

    /** Publie une vraie notification dans 10 s : elle passe par le même chemin qu'un message reçu. */
    private void backgroundTest() {
        if (!Trigger.master(this)) { Toast.makeText(this, "شعّل الزر الأخضر الفوق قبل", Toast.LENGTH_LONG).show(); return; }
        EventLog.add(this, "🔔 التجربة: الإشعار يتبعث بعد 10 ثواني");
        Toast.makeText(this, "طفّي الشاشة دروك واستنى 10 ثواني…", Toast.LENGTH_LONG).show();
        final android.content.Context app = getApplicationContext();
        h.postDelayed(() -> postTest(app), 10_000);
    }

    @SuppressWarnings("deprecation")
    private static void postTest(android.content.Context c) {
        NotificationManager nm = (NotificationManager) c.getSystemService(NOTIFICATION_SERVICE);
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) {
            nm.createNotificationChannel(new NotificationChannel("test", "تجربة", NotificationManager.IMPORTANCE_DEFAULT));
            b = new Notification.Builder(c, "test");
        } else {
            b = new Notification.Builder(c);
        }
        Bundle ex = new Bundle();
        ex.putBoolean(FlashListener.EXTRA_TEST, true);
        Notification n = b.setSmallIcon(android.R.drawable.ic_dialog_info)
                .setContentTitle("⚡ تجربة فلاش سرعة")
                .setContentText("إذا الفلاش شعل، التطبيق يخدم في الخلفية")
                .setAutoCancel(true)
                .addExtras(ex)
                .build();
        try {
            nm.notify(7, n);
        } catch (Exception e) {
            EventLog.add(c, "⚠️ ما قدرتش نبعث إشعار التجربة: " + e.getClass().getSimpleName());
        }
    }
}
