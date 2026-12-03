package dz.flash.sor3a;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.graphics.drawable.Drawable;
import android.os.Bundle;
import android.provider.Telephony;
import android.text.Editable;
import android.text.TextWatcher;
import android.view.View;
import android.view.ViewGroup;
import android.widget.BaseAdapter;
import android.widget.CheckBox;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ListView;
import android.widget.TextView;

import java.text.Collator;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

/** Liste des applis : activer/désactiver le flash et ouvrir le réglage propre à chacune. */
public class AppsActivity extends Activity {
    /** Applis de messagerie courantes, affichées en tête. */
    private static final List<String> MESSAGING = Arrays.asList(
            "com.snapchat.android", "com.whatsapp", "com.whatsapp.w4b", "com.facebook.orca", "com.facebook.mlite",
            "com.instagram.android", "org.telegram.messenger", "com.viber.voip", "com.imo.android.imoim",
            "org.thoughtcrime.securesms", "com.google.android.apps.messaging", "com.samsung.android.messaging",
            "com.android.mms", "com.facebook.katana", "com.zhiliaoapp.musically", "com.google.android.gm",
            "com.discord", "com.microsoft.teams", "jp.naver.line.android", "com.tencent.mm");

    static final class App {
        String pkg, name;
        boolean top;
    }

    private final List<App> all = new ArrayList<>();
    private final List<App> shown = new ArrayList<>();
    private final Map<String, Drawable> icons = new HashMap<>();
    private Adapter adapter;
    private String filter = "";

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        LinearLayout root = Ui.column(this);
        int p = Ui.dp(this, 14);
        root.setPadding(p, p, p, 0);
        setContentView(root);

        Ui.title(root, "📱 التطبيقات");
        Ui.small(root, "✔ = يشعل الفلاش. اضغط على تطبيق باش تعطيه نمط خاص (عدد الومضات والسرعة).");

        LinearLayout r = Ui.row(root);
        Ui.chip(r, "فعّل الكل", v -> setAll(true));
        Ui.chip(r, "طفّي الكل", v -> setAll(false));

        EditText search = new EditText(this);
        search.setHint("🔍 دوّر على تطبيق…");
        search.setSingleLine(true);
        search.addTextChangedListener(new Search());
        root.addView(search, new LinearLayout.LayoutParams(-1, -2));

        ListView list = new ListView(this);
        adapter = new Adapter();
        list.setAdapter(adapter);
        list.setOnItemClickListener((parent, view, pos, id) -> {
            Intent i = new Intent(this, AppActivity.class);
            i.putExtra(AppActivity.EXTRA_PKG, shown.get(pos).pkg);
            i.putExtra(AppActivity.EXTRA_NAME, shown.get(pos).name);
            startActivity(i);
        });
        root.addView(list, new LinearLayout.LayoutParams(-1, 0, 1f));

        loadApps();
    }

    @Override
    protected void onResume() {
        super.onResume();
        adapter.notifyDataSetChanged();
    }

    private void loadApps() {
        PackageManager pm = getPackageManager();
        Intent launcher = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER);
        Set<String> seen = new HashSet<>();
        String sms = null;
        try { sms = Telephony.Sms.getDefaultSmsPackage(this); } catch (Exception ignored) { }
        for (ResolveInfo ri : pm.queryIntentActivities(launcher, 0)) {
            String pkg = ri.activityInfo.packageName;
            if (pkg.equals(getPackageName()) || !seen.add(pkg)) continue;
            App a = new App();
            a.pkg = pkg;
            a.name = String.valueOf(ri.loadLabel(pm));
            a.top = MESSAGING.contains(pkg) || pkg.equals(sms);
            all.add(a);
        }
        Collator col = Collator.getInstance();
        java.util.Collections.sort(all, (x, y) -> {
            if (x.top != y.top) return x.top ? -1 : 1;
            return col.compare(x.name, y.name);
        });
        applyFilter();
    }

    private void applyFilter() {
        shown.clear();
        String f = filter.toLowerCase(Locale.ROOT);
        for (App a : all) {
            if (f.isEmpty() || a.name.toLowerCase(Locale.ROOT).contains(f) || a.pkg.contains(f)) shown.add(a);
        }
        adapter.notifyDataSetChanged();
    }

    /** « Tout activer / désactiver » : change le défaut et efface les choix individuels (pas les motifs). */
    private void setAll(boolean on) {
        SharedPreferences sp = Prefs.get(this);
        SharedPreferences.Editor e = sp.edit().putBoolean(Prefs.APPS_DEFAULT, on);
        for (String k : sp.getAll().keySet()) if (k.startsWith("app.") && k.endsWith(".en")) e.remove(k);
        e.apply();
        adapter.notifyDataSetChanged();
    }

    private Drawable icon(String pkg) {
        Drawable d = icons.get(pkg);
        if (d == null) {
            try { d = getPackageManager().getApplicationIcon(pkg); } catch (Exception e) { d = getDrawable(android.R.drawable.sym_def_app_icon); }
            icons.put(pkg, d);
        }
        return d;
    }

    private final class Search implements TextWatcher {
        @Override public void beforeTextChanged(CharSequence s, int a, int b, int c) { }
        @Override public void onTextChanged(CharSequence s, int a, int b, int c) { }
        @Override public void afterTextChanged(Editable s) { filter = s.toString().trim(); applyFilter(); }
    }

    private static final class Holder {
        ImageView icon;
        TextView name, sub;
        CheckBox box;
    }

    private final class Adapter extends BaseAdapter {
        @Override public int getCount() { return shown.size(); }
        @Override public Object getItem(int i) { return shown.get(i); }
        @Override public long getItemId(int i) { return i; }

        @Override
        public View getView(int pos, View v, ViewGroup parent) {
            Context c = AppsActivity.this;
            Holder h;
            if (v == null) {
                LinearLayout row = new LinearLayout(c);
                row.setOrientation(LinearLayout.HORIZONTAL);
                row.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
                row.setGravity(android.view.Gravity.CENTER_VERTICAL);
                int p = Ui.dp(c, 8);
                row.setPadding(p, p, p, p);
                h = new Holder();
                h.icon = new ImageView(c);
                row.addView(h.icon, new LinearLayout.LayoutParams(Ui.dp(c, 42), Ui.dp(c, 42)));
                LinearLayout texts = Ui.column(c);
                texts.setPadding(Ui.dp(c, 12), 0, Ui.dp(c, 12), 0);
                h.name = new TextView(c);
                h.name.setTextSize(17);
                h.sub = new TextView(c);
                h.sub.setTextSize(13);
                h.sub.setAlpha(0.75f);
                texts.addView(h.name);
                texts.addView(h.sub);
                row.addView(texts, new LinearLayout.LayoutParams(0, -2, 1f));
                h.box = new CheckBox(c);
                h.box.setFocusable(false);
                row.addView(h.box);
                row.setDescendantFocusability(ViewGroup.FOCUS_BLOCK_DESCENDANTS);
                row.setTag(h);
                v = row;
            } else {
                h = (Holder) v.getTag();
            }
            App a = shown.get(pos);
            h.icon.setImageDrawable(icon(a.pkg));
            h.name.setText(a.name);
            boolean en = Prefs.appEnabled(c, a.pkg);
            String sub;
            if (!en) sub = "مطفي";
            else if (Prefs.appCustom(c, a.pkg)) {
                Profile p = Prefs.appPattern(c, a.pkg);
                sub = "نمط خاص: " + p.count + " ومضات · " + p.on + "/" + p.off + " ms";
            } else sub = "النمط العام";
            h.sub.setText(sub);
            h.box.setOnCheckedChangeListener(null);
            h.box.setChecked(en);
            h.box.setOnCheckedChangeListener((btn, on) -> {
                Prefs.get(c).edit().putBoolean(Prefs.appKey(a.pkg) + ".en", on).apply();
                notifyDataSetChanged();
            });
            return v;
        }
    }
}
