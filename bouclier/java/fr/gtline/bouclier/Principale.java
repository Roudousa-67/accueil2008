package fr.gtline.bouclier;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Typeface;
import android.net.VpnService;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.content.ComponentName;
import android.provider.Settings;
import android.text.InputType;
import android.view.Gravity;
import android.view.View;
import android.widget.Button;
import android.widget.CheckBox;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.RadioButton;
import android.widget.RadioGroup;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;

/** Écran unique de l'appli, construit sans fichier de mise en page. */
public final class Principale extends Activity {
    private static final int DEMANDE_VPN = 1;

    private final Handler minuteur = new Handler(Looper.getMainLooper());
    private TextView statut;
    private TextView compteur;
    private TextView depuis;
    private TextView attente;
    private Button bouton;
    private final RadioButton[] delais = new RadioButton[Config.DELAIS.length];
    private RadioButton cloudflare;
    private RadioButton cleanbrowsing;
    private CheckBox recherche;
    private final Map<String, CheckBox> reseaux = new LinkedHashMap<>();
    private CheckBox ia;
    private RadioButton iaStricte;
    private RadioButton iaNormale;
    private CheckBox sections;
    private CheckBox mots;
    private CheckBox garde;
    private TextView etatVision;
    private Button boutonVision;
    private EditText bloques;
    private EditText autorises;
    private Button boutonPin;

    private final Runnable rafraichir = new Runnable() {
        @Override
        public void run() {
            afficherEtat();
            minuteur.postDelayed(this, 1000);
        }
    };

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        if (Build.VERSION.SDK_INT >= 33) {
            requestPermissions(new String[] {"android.permission.POST_NOTIFICATIONS"}, 2);
        }
        if (!Reglages.prefs(this).getBoolean("v2", false)) { // première ouverture de la 2.0 : temps de tout régler
            Reglages.ouvrirFenetre(this, 10 * 60 * 1000L);
            Reglages.prefs(this).edit().putBoolean("v2", true).apply();
        }
        setContentView(construire());
        remplir();
    }

    @Override
    protected void onResume() {
        super.onResume();
        minuteur.post(rafraichir);
    }

    @Override
    protected void onPause() {
        minuteur.removeCallbacks(rafraichir);
        super.onPause();
    }

    // ---------- Construction de l'écran ----------

    private int dp(int v) {
        return Math.round(v * getResources().getDisplayMetrics().density);
    }

    private TextView texte(LinearLayout parent, String s, int taille, boolean gras) {
        TextView t = new TextView(this);
        t.setText(s);
        t.setTextSize(taille);
        t.setTextDirection(View.TEXT_DIRECTION_RTL);
        if (gras) t.setTypeface(Typeface.DEFAULT_BOLD);
        t.setPadding(0, dp(10), 0, dp(4));
        parent.addView(t);
        return t;
    }

    private Button bouton(LinearLayout parent, String s, View.OnClickListener l) {
        Button x = new Button(this);
        x.setText(s);
        x.setAllCaps(false);
        x.setOnClickListener(l);
        parent.addView(x, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT));
        return x;
    }

    private EditText zone(LinearLayout parent, String indice) {
        EditText e = new EditText(this);
        e.setHint(indice);
        e.setMinLines(3);
        e.setGravity(Gravity.TOP | Gravity.START);
        e.setTextDirection(View.TEXT_DIRECTION_LTR);
        e.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_MULTI_LINE | InputType.TYPE_TEXT_VARIATION_URI
            | InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS);
        parent.addView(e, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT));
        return e;
    }

    private View construire() {
        ScrollView defil = new ScrollView(this);
        LinearLayout l = new LinearLayout(this);
        l.setOrientation(LinearLayout.VERTICAL);
        l.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
        l.setPadding(dp(18), dp(18), dp(18), dp(28));
        defil.addView(l);

        texte(l, "🛡️ درع", 28, true);
        texte(l, "يحجب المواقع الإباحية فكامل التطبيقات والمتصفحات، بلا ما يقرا وش راك تشوف.", 14, false);

        statut = texte(l, "", 20, true);
        compteur = texte(l, "", 13, false);
        depuis = texte(l, "", 14, true);
        attente = texte(l, "", 14, true);
        attente.setTextColor(Color.rgb(245, 176, 65));
        attente.setOnClickListener(v -> afficherAttente(null));
        bouton = bouton(l, "", v -> basculer());
        Button max = bouton(l, "🛡️ حجب كلش (أقصى حماية)", v -> toutBloquer());
        max.setBackgroundColor(Color.rgb(30, 107, 67));
        max.setTextColor(Color.WHITE);

        texte(l, "⏳ مهلة قبل الإيقاف ولا التنقيص من الحماية", 17, true);
        texte(l, "تزيد فيها كي تحب. تنقصها، ولا توقف، ولا تسمح لموقع: لازم تستنى المهلة كاملة.", 12, false);
        RadioGroup groupeDelai = new RadioGroup(this);
        groupeDelai.setOrientation(RadioGroup.HORIZONTAL);
        for (int i = 0; i < Config.DELAIS.length; i++) {
            delais[i] = new RadioButton(this);
            delais[i].setId(View.generateViewId());
            delais[i].setText(Config.libelleDelai(Config.DELAIS[i]));
            groupeDelai.addView(delais[i]);
        }
        l.addView(groupeDelai);

        texte(l, "مزوّد الفلترة", 17, true);
        RadioGroup groupe = new RadioGroup(this);
        cloudflare = new RadioButton(this);
        cloudflare.setId(View.generateViewId());
        cloudflare.setText("Cloudflare Family (1.1.1.3) — سريع");
        cleanbrowsing = new RadioButton(this);
        cleanbrowsing.setId(View.generateViewId());
        cleanbrowsing.setText("CleanBrowsing Family — يفرض البحث الآمن حتى هو");
        groupe.addView(cloudflare);
        groupe.addView(cleanbrowsing);
        l.addView(groupe);

        recherche = new CheckBox(this);
        recherche.setText("فرض البحث الآمن: Google · YouTube · Bing · DuckDuckGo");
        l.addView(recherche);

        texte(l, "📵 حجب الشبكات الاجتماعية", 17, true);
        texte(l, "الموقع والتطبيق كاملين ما يخدموش.", 12, false);
        for (Map.Entry<String, String> r : Filtre.NOMS_RESEAUX.entrySet()) {
            CheckBox c = new CheckBox(this);
            c.setText(r.getValue());
            l.addView(c);
            reseaux.put(r.getKey(), c);
        }

        texte(l, "👁️ الحماية الذكية", 17, true);
        texte(l, "تشوف الشاشة فكامل التطبيقات (Instagram، X، Telegram، المتصفح…) وتخبّي واش ما يلزمش. "
            + "كلش يتحسب فالتيليفون، حتى صورة ما تخرج ولا تتسجّل.", 12, false);
        etatVision = texte(l, "", 15, true);
        boutonVision = bouton(l, "⚙️ فعّل الحماية الذكية (إمكانية الوصول)", v -> ouvrirAccessibilite());
        texte(l, "إذا Android قالك «إعداد مقيّد»: معلومات التطبيق ← ⋮ ← «السماح بالإعدادات المقيدة»، ومن بعد عاود.", 12, false);
        ia = new CheckBox(this);
        ia.setText("🤖 كشف الصور العارية بالذكاء الاصطناعي (Android 11 وفوق)");
        l.addView(ia);
        RadioGroup groupeIa = new RadioGroup(this);
        iaStricte = new RadioButton(this);
        iaStricte.setId(View.generateViewId());
        iaStricte.setText("صارم: حتى المايوهات واللانجري والصور المثيرة");
        iaNormale = new RadioButton(this);
        iaNormale.setId(View.generateViewId());
        iaNormale.setText("عادي: غير الإباحي الصريح");
        groupeIa.addView(iaStricte);
        groupeIa.addView(iaNormale);
        groupeIa.setPadding(dp(24), 0, 0, 0);
        l.addView(groupeIa);
        sections = new CheckBox(this);
        sections.setText("🎬 حجب Reels (Instagram، Facebook) و Shorts (YouTube) و TikTok");
        l.addView(sections);
        mots = new CheckBox(this);
        mots.setText("⌨️ حجب البحث بالكلمات القبيحة (عربي، فرنسي، إنجليزي)");
        l.addView(mots);
        garde = new CheckBox(this);
        garde.setText("🔐 منع حذف درع ولا إيقافو من الإعدادات وقت القفل");
        l.addView(garde);

        texte(l, "مواقع زيد احجبها (وحد فكل سطر)", 17, true);
        bloques = zone(l, "exemple.com");
        texte(l, "مواقع تحجبت بالغلط وحاب تسمحلها", 17, true);
        texte(l, "ملاحظة: هادي تتخطى غير الكلمات المحجوبة فالتطبيق، ماشي فلتر المزوّد.", 12, false);
        autorises = zone(l, "exemple.org");
        bouton(l, "💾 سجّل الإعدادات", v -> enregistrer());

        texte(l, "القفل", 17, true);
        boutonPin = bouton(l, "", v -> {
            if (Reglages.pinDefini(this)) avecDelai(this::changerPin);
            else changerPin();
        });

        texte(l, "باش ما يتطفاش بالساهل", 17, true);
        texte(l, "1. افتح إعدادات VPN، اضغط على ⚙️ قدام «درع».\n"
            + "2. فعّل «VPN دائم التشغيل» (Always-on VPN).\n"
            + "3. فعّل «حظر الاتصالات بدون VPN».\n"
            + "4. حط رمز PIN هنا وعطيه لواحد تثق فيه.", 14, false);
        bouton(l, "⚙️ فتح إعدادات VPN", v -> ouvrirVpn());
        bouton(l, "🔓 افتح الحماية 5 دقايق (باش تبدّل فـ Android ولا تحذف)", v -> avecDelai(() -> {
            Reglages.ouvrirFenetre(this);
            afficherEtat();
            Toast.makeText(this, "مفتوحة 5 دقايق", Toast.LENGTH_LONG).show();
        }));

        texte(l, "التجربة: بعد التشغيل، حل nudity.testcategory.com فالمتصفح، لازم ما يتحلش.", 12, false);
        return defil;
    }

    // ---------- Formulaire ----------

    private void remplir() {
        Config k = Reglages.config(this);
        for (int i = 0; i < Config.DELAIS.length; i++) delais[i].setChecked(Config.DELAIS[i] == k.delai);
        if (Reglages.AMONT_CLEANBROWSING.equals(k.amont)) cleanbrowsing.setChecked(true);
        else cloudflare.setChecked(true);
        recherche.setChecked(k.recherche);
        for (Map.Entry<String, CheckBox> r : reseaux.entrySet()) r.getValue().setChecked(k.reseaux.contains(r.getKey()));
        bloques.setText(k.bloques);
        autorises.setText(k.autorises);
        ia.setChecked(k.ia);
        if (k.iaStricte) iaStricte.setChecked(true);
        else iaNormale.setChecked(true);
        sections.setChecked(k.sections);
        mots.setChecked(k.mots);
        garde.setChecked(k.garde);
    }

    private Config lireFormulaire() {
        Config k = new Config();
        k.delai = Reglages.config(this).delai;
        for (int i = 0; i < Config.DELAIS.length; i++) if (delais[i].isChecked()) k.delai = Config.DELAIS[i];
        k.amont = cleanbrowsing.isChecked() ? Reglages.AMONT_CLEANBROWSING : Reglages.AMONT_CLOUDFLARE;
        k.recherche = recherche.isChecked();
        for (Map.Entry<String, CheckBox> r : reseaux.entrySet()) if (r.getValue().isChecked()) k.reseaux.add(r.getKey());
        k.bloques = bloques.getText().toString();
        k.autorises = autorises.getText().toString();
        k.ia = ia.isChecked();
        k.iaStricte = iaStricte.isChecked();
        k.sections = sections.isChecked();
        k.mots = mots.isChecked();
        k.garde = garde.isChecked();
        return k;
    }

    /** Met tout au maximum d'un coup. Renforcer ne demande ni attente ni PIN. */
    private void toutBloquer() {
        Config m = Config.maximum(lireFormulaire());
        Reglages.enregistrer(this, m);
        remplir();
        if (ServiceBouclier.enMarche) {
            startService(new Intent(this, ServiceBouclier.class).setAction(ServiceBouclier.RECHARGER));
        }
        String manque = visionActivee() ? "" : "\nمازال: فعّل «الحماية الذكية» من تحت.";
        new AlertDialog.Builder(this)
            .setTitle("🛡️ تفعّل كلش")
            .setMessage("كامل الشبكات، VPN والبروكسي، الذكاء الاصطناعي (صارم)، Reels و Shorts، الكلمات، حماية الإعدادات، "
                + "ومهلة " + Config.libelleDelai(m.delai) + " على الأقل." + manque
                + (ServiceBouclier.enMarche ? "" : "\nمازال: اضغط «شغّل الحماية»."))
            .setPositiveButton("مليح", null)
            .show();
    }

    private void enregistrer() {
        Config nouveau = lireFormulaire();
        Runnable faire = () -> {
            Reglages.enregistrer(this, nouveau);
            if (ServiceBouclier.enMarche) {
                startService(new Intent(this, ServiceBouclier.class).setAction(ServiceBouclier.RECHARGER));
            }
            Toast.makeText(this, "تسجّلت ✔", Toast.LENGTH_SHORT).show();
        };
        if (Config.affaiblit(Reglages.config(this), nouveau)) avecDelai(faire);
        else faire.run(); // renforcer la protection ne demande ni attente ni PIN
    }

    // ---------- État ----------

    private static String duree(long ms) {
        long s = (ms + 999) / 1000;
        if (s >= 3600) return String.format(Locale.ROOT, "%d:%02d:%02d", s / 3600, (s / 60) % 60, s % 60);
        return String.format(Locale.ROOT, "%02d:%02d", s / 60, s % 60);
    }

    private void afficherEtat() {
        boolean marche = ServiceBouclier.enMarche;
        if (marche && Reglages.actif(this) && Reglages.depuis(this) == 0) Reglages.actif(this, true);
        statut.setText(marche ? "✅ الحماية مفعّلة" : "⛔ الحماية متوقفة");
        statut.setTextColor(marche ? Color.rgb(46, 204, 113) : Color.rgb(231, 76, 60));
        compteur.setText(marche
            ? "مواقع محجوبة: " + ServiceBouclier.bloquees.get() + " · صور: " + ServiceVision.imagesBloquees.get()
                + " · Reels/كلمات/تطبيقات: " + ServiceVision.autresBlocages.get()
            : "");
        boolean vision = visionActivee();
        etatVision.setText(vision ? "✅ الحماية الذكية خدامة" : "⛔ الحماية الذكية ماهيش مفعّلة");
        etatVision.setTextColor(vision ? Color.rgb(46, 204, 113) : Color.rgb(231, 76, 60));
        boutonVision.setVisibility(vision ? View.GONE : View.VISIBLE);
        long d = Reglages.depuis(this);
        if (marche && d > 0) {
            long jours = (System.currentTimeMillis() - d) / 86_400_000L;
            depuis.setText(jours < 1 ? "📅 الحماية شاعلة بلا توقف: أقل من يوم" : "📅 الحماية شاعلة بلا توقف: " + jours + " يوم");
            depuis.setVisibility(View.VISIBLE);
        } else {
            depuis.setVisibility(View.GONE);
        }
        long reste = Reglages.attenteRestante(this);
        if (reste > 0) {
            attente.setText("⏳ طلب تنقيص الحماية: باقي " + duree(reste) + " (اضغط هنا باش تلغيه)");
            attente.setVisibility(View.VISIBLE);
        } else if (reste == 0 || Reglages.fenetreRestante(this) > 0) {
            attente.setText("🔓 الحماية مفتوحة: عندك " + duree(Reglages.fenetreRestante(this)) + " باش تبدّل");
            attente.setVisibility(View.VISIBLE);
        } else {
            attente.setVisibility(View.GONE);
        }
        bouton.setText(marche ? "أوقف الحماية" : "شغّل الحماية");
        boutonPin.setText(Reglages.pinDefini(this) ? "🔒 بدّل أو نحّي رمز PIN" : "🔓 حط رمز PIN");
    }

    // ---------- Marche / arrêt ----------

    private void basculer() {
        if (ServiceBouclier.enMarche) {
            avecDelai(() -> {
                Reglages.actif(this, false);
                Reglages.annulerAttente(this);
                startService(new Intent(this, ServiceBouclier.class).setAction(ServiceBouclier.ARRETER));
                minuteur.postDelayed(this::afficherEtat, 300);
            });
            return;
        }
        Intent autorisation = VpnService.prepare(this);
        if (autorisation != null) startActivityForResult(autorisation, DEMANDE_VPN);
        else onActivityResult(DEMANDE_VPN, RESULT_OK, null);
    }

    @Override
    protected void onActivityResult(int code, int resultat, Intent data) {
        super.onActivityResult(code, resultat, data);
        if (code != DEMANDE_VPN) return;
        if (resultat != RESULT_OK) {
            Toast.makeText(this, "لازم تقبل طلب VPN باش يخدم الحجب", Toast.LENGTH_LONG).show();
            return;
        }
        boolean premiereFois = !Reglages.actif(this);
        Reglages.actif(this, true);
        if (premiereFois) Reglages.ouvrirFenetre(this, 10 * 60 * 1000L); // le temps de régler Android
        Intent s = new Intent(this, ServiceBouclier.class);
        if (Build.VERSION.SDK_INT >= 26) startForegroundService(s);
        else startService(s);
        minuteur.postDelayed(this::afficherEtat, 500);
    }

    // ---------- Attente puis PIN ----------

    /** Pour tout ce qui affaiblit la protection : attendre la fin du délai, puis donner le PIN. */
    private void avecDelai(Runnable action) {
        if (Reglages.config(this).delai == 0) {
            avecPin(action);
            return;
        }
        if (Reglages.attenteRestante(this) == 0) {
            avecPin(action);
            return;
        }
        if (Reglages.attenteRestante(this) < 0) Reglages.demarrerAttente(this);
        afficherAttente(action);
    }

    /** Fenêtre du compte à rebours. action == null : simple consultation depuis l'écran principal. */
    private void afficherAttente(Runnable action) {
        if (Reglages.attenteRestante(this) < 0) return;
        LinearLayout v = new LinearLayout(this);
        v.setOrientation(LinearLayout.VERTICAL);
        v.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
        v.setPadding(dp(22), dp(8), dp(22), dp(4));
        TextView c = new TextView(this);
        c.setText("الحماية ما تنقصش حتى تكمل المهلة. إذا مازال حاب، ارجع من بعد: العداد يكمل حتى لو سكّرت التطبيق.\n"
            + "تقدر تلغي فأي وقت.");
        c.setTextSize(14);
        v.addView(c);
        TextView chrono = new TextView(this);
        chrono.setTextSize(40);
        chrono.setTypeface(Typeface.DEFAULT_BOLD);
        chrono.setTextColor(Color.rgb(245, 176, 65));
        chrono.setGravity(Gravity.CENTER);
        chrono.setTextDirection(View.TEXT_DIRECTION_LTR);
        v.addView(chrono);
        ProgressBar barre = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        barre.setMax(1000);
        v.addView(barre);
        TextView pied = new TextView(this);
        pied.setText(Reglages.pinDefini(this) ? "بعد المهلة يطلب منك رمز PIN 🔒" : "");
        pied.setTextSize(12);
        v.addView(pied);

        AlertDialog.Builder b = new AlertDialog.Builder(this)
            .setTitle("⏳ استنى شوية")
            .setView(v)
            .setNegativeButton("إلغاء ✔", (d, w) -> {
                Reglages.annulerAttente(this);
                remplir();
                afficherEtat();
            });
        if (action != null) b.setPositiveButton("كمّل", (d, w) -> avecPin(action));
        else b.setNeutralButton("سكّر", null);
        AlertDialog dialogue = b.create();
        long total = Math.max(1, Reglages.config(this).delai * 60_000L);
        Runnable tic = new Runnable() {
            @Override
            public void run() {
                long reste = Reglages.attenteRestante(Principale.this);
                if (reste < 0) {
                    dialogue.dismiss();
                    return;
                }
                chrono.setText(duree(reste));
                barre.setProgress((int) (1000 - reste * 1000 / total));
                Button suite = dialogue.getButton(AlertDialog.BUTTON_POSITIVE);
                if (suite != null) suite.setEnabled(reste == 0);
                if (reste > 0) minuteur.postDelayed(this, 1000);
            }
        };
        dialogue.setOnShowListener(d -> tic.run());
        dialogue.setOnDismissListener(d -> {
            minuteur.removeCallbacks(tic);
            if (action != null && Reglages.attenteRestante(this) != 0) remplir(); // rien n'a changé
        });
        dialogue.show();
    }

    private EditText champPin() {
        EditText e = new EditText(this);
        e.setInputType(InputType.TYPE_CLASS_NUMBER | InputType.TYPE_NUMBER_VARIATION_PASSWORD);
        e.setGravity(Gravity.CENTER);
        return e;
    }

    /** Lance l'action directement s'il n'y a pas de PIN, sinon après vérification. */
    private void avecPin(Runnable action) {
        if (!Reglages.pinDefini(this)) {
            action.run();
            return;
        }
        EditText e = champPin();
        new AlertDialog.Builder(this)
            .setTitle("دخّل رمز PIN")
            .setView(e)
            .setPositiveButton("موافق", (d, w) -> {
                if (Reglages.pinCorrect(this, e.getText().toString())) action.run();
                else {
                    remplir(); // annule les modifications non autorisées
                    Toast.makeText(this, "رمز غالط", Toast.LENGTH_SHORT).show();
                }
            })
            .setNegativeButton("إلغاء", (d, w) -> remplir())
            .show();
    }

    private void changerPin() {
        EditText e = champPin();
        new AlertDialog.Builder(this)
            .setTitle("رمز PIN جديد (خليه فارغ باش تنحيه)")
            .setView(e)
            .setPositiveButton("موافق", (d, w) -> {
                String pin = e.getText().toString();
                if (!pin.isEmpty() && pin.length() < 4) {
                    Toast.makeText(this, "على الأقل 4 أرقام", Toast.LENGTH_SHORT).show();
                    return;
                }
                Reglages.definirPin(this, pin);
                afficherEtat();
                Toast.makeText(this, pin.isEmpty() ? "تنحّى الرمز" : "تحط الرمز ✔", Toast.LENGTH_SHORT).show();
            })
            .setNegativeButton("إلغاء", null)
            .show();
    }

    private boolean visionActivee() {
        String actives = Settings.Secure.getString(getContentResolver(), Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES);
        String moi = new ComponentName(this, ServiceVision.class).flattenToString();
        return ServiceVision.enMarche || (actives != null && actives.contains(moi));
    }

    private void ouvrirAccessibilite() {
        try {
            startActivity(new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS));
            Toast.makeText(this, "دوّر على «درع» وفعّلو", Toast.LENGTH_LONG).show();
        } catch (ActivityNotFoundException e) {
            startActivity(new Intent(Settings.ACTION_SETTINGS));
        }
    }

    private void ouvrirVpn() {
        try {
            startActivity(new Intent(Settings.ACTION_VPN_SETTINGS));
        } catch (ActivityNotFoundException e) {
            startActivity(new Intent(Settings.ACTION_WIRELESS_SETTINGS));
        }
    }
}
