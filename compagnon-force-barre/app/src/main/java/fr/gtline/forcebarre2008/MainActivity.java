package fr.gtline.forcebarre2008;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.view.View;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

/** Écran de diagnostic en gros caractères, photographiable. */
public class MainActivity extends Activity {
    private TextView statut;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private final Runnable maj = new Runnable() {
        @Override public void run() {
            rafraichir();
            handler.postDelayed(this, 1000);
        }
    };

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        lireCadre(getIntent());

        ScrollView scroll = new ScrollView(this);
        scroll.setBackgroundColor(0xFF101014);
        LinearLayout col = new LinearLayout(this);
        col.setOrientation(LinearLayout.VERTICAL);
        col.setPadding(36, 36, 36, 36);
        scroll.addView(col);

        TextView titre = new TextView(this);
        titre.setText("🧱 Accueil 2008 Force Barre");
        titre.setTextColor(Color.WHITE);
        titre.setTextSize(30);
        titre.setTypeface(android.graphics.Typeface.DEFAULT_BOLD);
        col.addView(titre);

        TextView sous = new TextView(this);
        sous.setText("Plan B séparé : quand Waze s'ouvre, une bande opaque de 72 px "
                + "couvre la barre du haut du poste et Waze est recadré "
                + "automatiquement dans son cadre. Activation une seule fois, "
                + "ensuite tout est automatique, même après redémarrage.");
        sous.setTextColor(0xFFCCCCCC);
        sous.setTextSize(18);
        sous.setPadding(0, 16, 0, 24);
        col.addView(sous);

        statut = new TextView(this);
        statut.setTextColor(Color.WHITE);
        statut.setTextSize(19);
        statut.setTypeface(android.graphics.Typeface.MONOSPACE);
        statut.setBackgroundColor(0xFF1C1C22);
        statut.setPadding(24, 24, 24, 24);
        col.addView(statut);

        col.addView(bouton("1 · Activer dans Accessibilité (une fois)", 0xFFDC2626, v -> {
            try {
                startActivity(new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)
                        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
                toast("Active « Accueil 2008 Force Barre — barre du haut », puis reviens ici.");
            } catch (Exception e) {
                toast("Accessibilité introuvable sur ce poste : " + e);
            }
        }));
        col.addView(bouton("2 · Tester la bande 72 px (10 secondes)", 0xFF1D4ED8, v -> {
            ForceBarreService s = ForceBarreService.get();
            if (s == null) {
                toast("Service pas encore activé : touche le bouton rouge d'abord.");
            } else {
                s.testerBande();
                toast("Bande posée en haut 10 secondes : la barre du poste doit disparaître.");
            }
            rafraichir();
        }));
        col.addView(bouton("3 · Recadrer Waze maintenant", 0xFF166534, v -> {
            ForceBarreService s = ForceBarreService.get();
            toast(s == null ? "Service pas encore activé."
                    : s.recadrer("bouton manuel", true));
            rafraichir();
        }));
        col.addView(bouton("Ouvrir Waze", 0xFF374151, v -> {
            Intent i = getPackageManager().getLaunchIntentForPackage(Etat.PK_WAZE);
            if (i == null) toast("Waze introuvable sur ce poste.");
            else startActivity(i);
        }));
        col.addView(bouton("Retirer la bande", 0xFF374151, v -> {
            ForceBarreService s = ForceBarreService.get();
            if (s != null) s.retirerBande();
            rafraichir();
        }));
        col.addView(bouton("📋 Copier le diagnostic", 0xFF374151, v -> {
            ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
            if (cm != null) {
                cm.setPrimaryClip(ClipData.newPlainText("diagnostic", Etat.diagnostic(this)));
                toast("Diagnostic copié.");
            }
        }));
        col.addView(bouton("Partager le diagnostic", 0xFF374151, v -> {
            Intent i = new Intent(Intent.ACTION_SEND)
                    .setType("text/plain")
                    .putExtra(Intent.EXTRA_SUBJECT, "Diagnostic Force Barre")
                    .putExtra(Intent.EXTRA_TEXT, Etat.diagnostic(this));
            startActivity(Intent.createChooser(i, "Envoyer le diagnostic"));
        }));

        setContentView(scroll);
        rafraichir();
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        lireCadre(intent);
        rafraichir();
    }

    @Override
    protected void onResume() {
        super.onResume();
        handler.removeCallbacks(maj);
        handler.post(maj);
    }

    @Override
    protected void onPause() {
        handler.removeCallbacks(maj);
        super.onPause();
    }

    /** Cadre exact envoyé par l'application principale, mémorisé. */
    private void lireCadre(Intent i) {
        if (i == null) return;
        int l = i.getIntExtra("cadreLeft", -1), t = i.getIntExtra("cadreTop", -1);
        int r = i.getIntExtra("cadreRight", -1), b = i.getIntExtra("cadreBottom", -1);
        if (r > l && b > t && l >= 0 && t >= 0) Etat.saveTarget(this, l, t, r, b);
    }

    private Button bouton(String texte, int fond, View.OnClickListener clic) {
        Button b = new Button(this);
        b.setText(texte);
        b.setTextColor(Color.WHITE);
        b.setTextSize(20);
        b.setAllCaps(false);
        b.setBackgroundColor(fond);
        b.setMinHeight(140);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT);
        lp.topMargin = 20;
        b.setLayoutParams(lp);
        b.setOnClickListener(clic);
        return b;
    }

    private void rafraichir() {
        if (statut != null) statut.setText(Etat.diagnostic(this));
    }

    private void toast(String m) {
        Toast.makeText(this, m, Toast.LENGTH_LONG).show();
    }
}
