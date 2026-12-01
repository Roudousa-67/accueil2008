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
import android.provider.Settings;
import android.text.InputType;
import android.view.Gravity;
import android.view.View;
import android.widget.Button;
import android.widget.CheckBox;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.RadioButton;
import android.widget.RadioGroup;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

/** Écran unique de l'appli, construit sans fichier de mise en page. */
public final class Principale extends Activity {
    private static final int DEMANDE_VPN = 1;

    private final Handler minuteur = new Handler(Looper.getMainLooper());
    private TextView statut;
    private TextView compteur;
    private Button bouton;
    private RadioButton cloudflare;
    private RadioButton cleanbrowsing;
    private CheckBox recherche;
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
        bouton = bouton(l, "", v -> basculer());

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

        texte(l, "مواقع زيد احجبها (وحد فكل سطر)", 17, true);
        bloques = zone(l, "exemple.com");
        texte(l, "مواقع تحجبت بالغلط وحاب تسمحلها", 17, true);
        texte(l, "ملاحظة: هادي تتخطى غير الكلمات المحجوبة فالتطبيق، ماشي فلتر المزوّد.", 12, false);
        autorises = zone(l, "exemple.org");
        bouton(l, "💾 سجّل الإعدادات", v -> avecPin(this::enregistrer));

        texte(l, "القفل", 17, true);
        boutonPin = bouton(l, "", v -> avecPin(this::changerPin));

        texte(l, "باش ما يتطفاش بالساهل", 17, true);
        texte(l, "1. افتح إعدادات VPN، اضغط على ⚙️ قدام «درع».\n"
            + "2. فعّل «VPN دائم التشغيل» (Always-on VPN).\n"
            + "3. فعّل «حظر الاتصالات بدون VPN».\n"
            + "4. حط رمز PIN هنا وعطيه لواحد تثق فيه إذا حبيت.", 14, false);
        bouton(l, "⚙️ فتح إعدادات VPN", v -> ouvrirVpn());

        texte(l, "التجربة: بعد التشغيل، حل nudity.testcategory.com فالمتصفح، لازم ما يتحلش.", 12, false);
        return defil;
    }

    private void remplir() {
        if (Reglages.AMONT_CLEANBROWSING.equals(Reglages.amont(this))) cleanbrowsing.setChecked(true);
        else cloudflare.setChecked(true);
        recherche.setChecked(Reglages.rechercheSure(this));
        bloques.setText(Reglages.bloques(this));
        autorises.setText(Reglages.autorises(this));
    }

    private void afficherEtat() {
        boolean marche = ServiceBouclier.enMarche;
        statut.setText(marche ? "✅ الحماية مفعّلة" : "⛔ الحماية متوقفة");
        statut.setTextColor(marche ? Color.rgb(46, 204, 113) : Color.rgb(231, 76, 60));
        compteur.setText(marche
            ? "طلبات: " + ServiceBouclier.requetes.get() + " · محجوبة: " + ServiceBouclier.bloquees.get()
            : "");
        bouton.setText(marche ? "أوقف الحماية" : "شغّل الحماية");
        boutonPin.setText(Reglages.pinDefini(this) ? "🔒 بدّل أو نحّي رمز PIN" : "🔓 حط رمز PIN");
    }

    private void basculer() {
        if (ServiceBouclier.enMarche) {
            avecPin(() -> {
                Reglages.actif(this, false);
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
        Reglages.actif(this, true);
        Intent s = new Intent(this, ServiceBouclier.class);
        if (Build.VERSION.SDK_INT >= 26) startForegroundService(s);
        else startService(s);
        minuteur.postDelayed(this::afficherEtat, 500);
    }

    private void enregistrer() {
        Reglages.enregistrer(this,
            cleanbrowsing.isChecked() ? Reglages.AMONT_CLEANBROWSING : Reglages.AMONT_CLOUDFLARE,
            recherche.isChecked(), bloques.getText().toString(), autorises.getText().toString());
        if (ServiceBouclier.enMarche) {
            startService(new Intent(this, ServiceBouclier.class).setAction(ServiceBouclier.RECHARGER));
        }
        Toast.makeText(this, "تسجّلت ✔", Toast.LENGTH_SHORT).show();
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

    private void ouvrirVpn() {
        try {
            startActivity(new Intent(Settings.ACTION_VPN_SETTINGS));
        } catch (ActivityNotFoundException e) {
            startActivity(new Intent(Settings.ACTION_WIRELESS_SETTINGS));
        }
    }
}
