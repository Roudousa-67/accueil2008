package fr.gtline.accueil2008;

import android.accessibilityservice.AccessibilityService;
import android.content.Context;
import android.content.BroadcastReceiver;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.view.accessibility.AccessibilityEvent;
import android.widget.LinearLayout;
import android.widget.TextView;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/**
 * 8.41 : solution forcée pour la barre du haut du poste (photo 8.40 :
 * policy_control actif ou non, la barre du ROCO K706 reste affichée
 * par-dessus le cadran Waze).
 *
 * Le seul type de fenêtre d'application qui passe AU-DESSUS de la barre
 * système est TYPE_ACCESSIBILITY_OVERLAY (2032), réservé à un service
 * d'accessibilité activé par l'utilisateur. TYPE_APPLICATION_OVERLAY,
 * lui, reste sous la barre (constat 8.39). Ce service pose donc, tout
 * en haut de l'écran, une bande opaque de la hauteur exacte de la barre
 * système (72 px sur le K706, lue dans la ressource système) qui la
 * couvre entièrement et porte l'en-tête de l'application : salutation
 * et profil à gauche, onglets Accueil / Route / Voiture / Loisirs /
 * Outils / TV au centre (touchables, ils envoient l'action à la page),
 * horloge et engrenage à droite. La scène WebView réserve la même
 * hauteur et masque son propre en-tête (ecran837, classe
 * r830-barre841) : aucun doublon, rien de coupé, le bas reste entier.
 *
 * Activation : l'utilisateur active « Accueil 2008 GT — barre du haut »
 * une fois dans Paramètres Android › Accessibilité (bouton guidé dans
 * Paramètres › Apparence › Cadran Waze et barre du haut). Android ne
 * permet pas à une application de s'activer toute seule sans
 * WRITE_SECURE_SETTINGS ou ADB ; la commande ADB exacte est fournie
 * dans les réglages, avec l'avertissement qu'elle remplace la liste.
 *
 * Le service ne lit pas le contenu de l'écran : il ne reçoit que les
 * changements de fenêtre (config can_reader.xml réutilisée) pour savoir
 * si Waze ou l'accueil est devant, ré-poser la bande si le poste l'a
 * retirée, et garder l'horloge à jour. État partagé avec le pont
 * GpsDockInit via les préférences "barre841" (overlay posé ou non,
 * hauteur, dernière application devant, dernière erreur) pour le
 * diagnostic photo/envoi. Désactivation : couper le service dans
 * Accessibilité, ou le bouton « Retirer le cache forcé » (préférence
 * enabled=false, la bande se retire sans désactiver le service).
 */
public final class Barre841Service extends AccessibilityService {

    static final String PREFS = "barre841";
    static final String ACTION_TAB = "fr.gtline.accueil2008.BARRE841_TAB";
    static final String ACTION_REFRESH = "fr.gtline.accueil2008.BARRE841_REFRESH";

    private WindowManager wm;
    private LinearLayout bande;
    private TextView horloge;
    private TextView salutation;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private boolean pose = false;

    private final Runnable tic = new Runnable() {
        @Override public void run() {
            majHorloge();
            // Ré-application forcée : si le poste a retiré la bande
            // (changement de fenêtre Waze, retour d'Android Auto),
            // on la repose. Vérification légère toutes les 2 s.
            if (actif() && !pose) poser();
            handler.postDelayed(this, 2000L);
        }
    };

    private SharedPreferences prefs() {
        return getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    private boolean actif() {
        return prefs().getBoolean("enabled", true);
    }

    /** Hauteur réelle de la barre système (72 px sur le K706). */
    static int hauteurBarre(Context c) {
        try {
            int id = c.getResources().getIdentifier("status_bar_height", "dimen", "android");
            if (id > 0) {
                int h = c.getResources().getDimensionPixelSize(id);
                if (h >= 24 && h <= 200) return h;
            }
        } catch (Throwable ignored) { }
        return 72;
    }

    /** Le service est-il activé dans les réglages d'accessibilité ? */
    static boolean serviceActive(Context c) {
        try {
            String liste = Settings.Secure.getString(
                    c.getContentResolver(), Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES);
            if (liste == null) return false;
            String cible = c.getPackageName() + "/" + Barre841Service.class.getName();
            String courte = c.getPackageName() + "/.Barre841Service";
            for (String item : liste.split(":")) {
                if (cible.equals(item.trim()) || courte.equals(item.trim())) return true;
            }
        } catch (Throwable ignored) { }
        return false;
    }

    @Override
    protected void onServiceConnected() {
        super.onServiceConnected();
        wm = (WindowManager) getSystemService(Context.WINDOW_SERVICE);
        prefs().edit().putBoolean("serviceConnected", true)
                .putLong("connectedAt", System.currentTimeMillis()).apply();
        try {
            registerReceiver(new BroadcastReceiver() {
                @Override public void onReceive(Context c, Intent i) {
                    if (actif()) { retirer(); poser(); } else retirer();
                }
            }, new IntentFilter(ACTION_REFRESH));
        } catch (Throwable ignored) { }
        if (actif()) poser();
        handler.removeCallbacks(tic);
        handler.postDelayed(tic, 2000L);
    }

    @Override
    public void onAccessibilityEvent(AccessibilityEvent event) {
        if (event == null) return;
        int type = event.getEventType();
        if (type != AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED
                && type != AccessibilityEvent.TYPE_WINDOWS_CHANGED) return;
        CharSequence pkg = event.getPackageName();
        if (pkg != null && pkg.length() > 0) {
            prefs().edit().putString("foregroundPackage", pkg.toString())
                    .putLong("foregroundAt", System.currentTimeMillis()).apply();
        }
        // Waze ou l'accueil passe devant : la bande doit rester dessus.
        if (actif()) {
            if (!pose) poser();
            majSalutation();
        }
    }

    @Override
    public void onInterrupt() { }

    @Override
    public boolean onUnbind(Intent intent) {
        retirer();
        prefs().edit().putBoolean("serviceConnected", false).apply();
        handler.removeCallbacks(tic);
        return super.onUnbind(intent);
    }

    @Override
    public void onDestroy() {
        retirer();
        handler.removeCallbacks(tic);
        super.onDestroy();
    }

    private TextView bouton(String texte, final String action, boolean actifOnglet) {
        TextView t = new TextView(this);
        t.setText(texte);
        t.setTextSize(17f);
        t.setTypeface(Typeface.DEFAULT_BOLD);
        t.setGravity(Gravity.CENTER);
        t.setTextColor(actifOnglet ? Color.WHITE : 0xFFC9CCD4);
        t.setPadding(22, 10, 22, 10);
        if (actifOnglet) {
            GradientDrawable fond = new GradientDrawable();
            fond.setColor(0xFF2A2D36);
            fond.setCornerRadius(14f);
            t.setBackground(fond);
        }
        t.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) {
                // Premier plan forcé + action d'onglet : le pont
                // GpsDockInit reçoit, ramène l'accueil devant,
                // ré-applique l'immersif et joue l'action dans la page.
                try {
                    Intent i = new Intent(ACTION_TAB);
                    i.setPackage(getPackageName());
                    i.putExtra("act", action);
                    sendBroadcast(i);
                } catch (Throwable ignored) { }
            }
        });
        return t;
    }

    private LinearLayout construireBande(int hauteur) {
        LinearLayout racine = new LinearLayout(this);
        racine.setOrientation(LinearLayout.HORIZONTAL);
        racine.setGravity(Gravity.CENTER_VERTICAL);
        racine.setBackgroundColor(0xFF0B0C10);
        racine.setPadding(18, 0, 18, 0);

        salutation = new TextView(this);
        salutation.setTextSize(19f);
        salutation.setTypeface(Typeface.DEFAULT_BOLD);
        salutation.setTextColor(Color.WHITE);
        salutation.setSingleLine(true);
        racine.addView(salutation, new LinearLayout.LayoutParams(
                0, LinearLayout.LayoutParams.WRAP_CONTENT, 1.2f));

        String[][] onglets = {
            {"Accueil", "tab:home"}, {"Route", "nav830:grp:route"},
            {"Voiture", "nav830:grp:car"}, {"Loisirs", "nav830:grp:fun"},
            {"Outils", "nav830:grp:tools"}, {"TV", "tab:tv"}
        };
        String ongletActif = prefs().getString("tab", "Accueil");
        for (String[] o : onglets) {
            racine.addView(bouton(o[0], o[1], o[0].equals(ongletActif)));
        }

        horloge = new TextView(this);
        horloge.setTextSize(20f);
        horloge.setTypeface(Typeface.DEFAULT_BOLD);
        horloge.setTextColor(Color.WHITE);
        horloge.setPadding(24, 0, 6, 0);
        racine.addView(horloge);
        racine.addView(bouton("⚙", "tab:settings", false));
        majSalutation();
        majHorloge();
        return racine;
    }

    private void majSalutation() {
        if (salutation == null) return;
        String texte = prefs().getString("header", "");
        if (texte == null || texte.length() == 0) texte = "Accueil 2008 GT";
        salutation.setText(texte);
    }

    private void majHorloge() {
        if (horloge == null) return;
        horloge.setText(new SimpleDateFormat("HH:mm", Locale.FRANCE).format(new Date()));
    }

    /** Pose la bande au-dessus de la barre système. Idempotent. */
    private synchronized void poser() {
        if (pose || wm == null) return;
        int hauteur = hauteurBarre(this);
        try {
            bande = construireBande(hauteur);
            WindowManager.LayoutParams lp = new WindowManager.LayoutParams(
                    WindowManager.LayoutParams.MATCH_PARENT, hauteur,
                    WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
                    WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE
                            | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN
                            | WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
                    PixelFormat.OPAQUE);
            lp.gravity = Gravity.TOP | Gravity.START;
            lp.x = 0;
            lp.y = 0;
            wm.addView(bande, lp);
            pose = true;
            prefs().edit().putBoolean("overlay", true)
                    .putInt("overlayHeight", hauteur)
                    .putString("overlayError", "")
                    .putLong("overlayAt", System.currentTimeMillis()).apply();
        } catch (Throwable refused) {
            pose = false;
            prefs().edit().putBoolean("overlay", false)
                    .putString("overlayError", refused.getClass().getSimpleName()
                            + (refused.getMessage() != null ? " : " + refused.getMessage() : ""))
                    .apply();
        }
    }

    private synchronized void retirer() {
        if (bande != null && wm != null) {
            try { wm.removeView(bande); } catch (Throwable ignored) { }
        }
        bande = null;
        pose = false;
        try {
            prefs().edit().putBoolean("overlay", false).apply();
        } catch (Throwable ignored) { }
    }

    /** Appelé par le pont via broadcast quand l'utilisateur change le réglage. */
    static void demanderRefresh(Context c) {
        try {
            Intent i = new Intent(ACTION_REFRESH);
            i.setPackage(c.getPackageName());
            c.sendBroadcast(i);
        } catch (Throwable ignored) { }
    }
}
