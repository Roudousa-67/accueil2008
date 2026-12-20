package fr.gtline.forcebarre2008;

import android.accessibilityservice.AccessibilityService;
import android.app.ActivityManager;
import android.content.ComponentName;
import android.content.Context;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.graphics.Rect;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.view.accessibility.AccessibilityEvent;
import android.view.accessibility.AccessibilityNodeInfo;
import android.view.accessibility.AccessibilityWindowInfo;
import android.widget.LinearLayout;
import android.widget.TextView;

import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.util.List;

/**
 * Plan B séparé : dès que Waze est devant ou visible dans le cadre
 * Accueil, pose une bande opaque de 72 px AU-DESSUS de la barre du
 * poste (TYPE_ACCESSIBILITY_OVERLAY, seul type au-dessus sans root)
 * et recadre la tâche Waze dans le cadre cible (mode libre +
 * resizeTask, bounds relus). 8.50 : détection par le cadre Accueil
 * (devant = Accueil, pas Waze, quand Waze est dans le cadre),
 * bande reposée immédiatement au premier plan, surveillance
 * 700 ms, diagnostic détection/poses.
 */
public class ForceBarreService extends AccessibilityService {
    private static volatile ForceBarreService instance;

    private final Handler handler = new Handler(Looper.getMainLooper());
    private WindowManager wm;
    private View bande;
    private boolean testEnCours;
    private long dernierRecadrage;
    private long dernierePose;
    private long dernierWazeVu;

    private final Runnable surveillance = new Runnable() {
        @Override public void run() {
            verifier("surveillance");
            handler.postDelayed(this, 700);
        }
    };

    static ForceBarreService get() { return instance; }

    @Override
    protected void onServiceConnected() {
        super.onServiceConnected();
        instance = this;
        Etat.serviceConnected = true;
        Etat.lastEvent = "service connecté " + Etat.heure(System.currentTimeMillis());
        wm = (WindowManager) getSystemService(Context.WINDOW_SERVICE);
        Etat.appliquerPolicy(this);
        handler.removeCallbacks(surveillance);
        handler.post(surveillance);
        rafale("connexion du service");
    }

    @Override
    public void onAccessibilityEvent(AccessibilityEvent event) {
        if (event == null) return;
        CharSequence pkg = event.getPackageName();
        if (pkg != null && event.getEventType() == AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED) {
            Etat.foregroundPackage = pkg.toString();
        }
        boolean concerne = pkg != null && (Etat.PK_WAZE.contentEquals(pkg)
                || Etat.PK_ACCUEIL.contentEquals(pkg));
        if (concerne || event.getEventType() == AccessibilityEvent.TYPE_WINDOWS_CHANGED) {
            Etat.lastEvent = "fenêtre " + (pkg == null ? "?" : pkg) + " "
                    + Etat.heure(System.currentTimeMillis());
            rafale("changement de fenêtre");
        }
    }

    @Override
    public void onInterrupt() {}

    @Override
    public boolean onUnbind(android.content.Intent intent) {
        retirerBande();
        Etat.serviceConnected = false;
        if (instance == this) instance = null;
        handler.removeCallbacks(surveillance);
        return super.onUnbind(intent);
    }

    @Override
    public void onDestroy() {
        retirerBande();
        Etat.serviceConnected = false;
        if (instance == this) instance = null;
        handler.removeCallbacks(surveillance);
        super.onDestroy();
    }

    private void rafale(String raison) {
        verifier(raison);
        handler.postDelayed(() -> verifier(raison + " +400ms"), 400);
        handler.postDelayed(() -> verifier(raison + " +1200ms"), 1200);
    }

    /** Détection Waze par les fenêtres visibles (devant ou dans le cadre). */
    private Rect boundsWaze() {
        Rect trouve = null;
        try {
            List<AccessibilityWindowInfo> fenetres = getWindows();
            if (fenetres != null) {
                for (AccessibilityWindowInfo f : fenetres) {
                    AccessibilityNodeInfo racine = null;
                    try {
                        racine = f.getRoot();
                        CharSequence pkg = racine == null ? null : racine.getPackageName();
                        CharSequence titre = f.getTitle();
                        boolean estWaze = (pkg != null && Etat.PK_WAZE.contentEquals(pkg))
                                || (titre != null && titre.toString().toLowerCase().contains("waze"));
                        if (estWaze) {
                            Rect r = new Rect();
                            f.getBoundsInScreen(r);
                            if (r.width() > 0 && r.height() > 0) trouve = r;
                        }
                    } catch (Exception ignored) {
                    } finally {
                        if (racine != null) racine.recycle();
                    }
                }
            }
        } catch (Exception ignored) {}
        return trouve;
    }

    synchronized void verifier(String raison) {
        Rect waze = boundsWaze();
        long now = System.currentTimeMillis();
        if (waze != null || Etat.PK_WAZE.equals(Etat.foregroundPackage)) {
            dernierWazeVu = now;
        }
        // 8.50 cadre Accueil : devant = Accueil et Waze vu dans son
        // cadre (fenêtre présente ou vue il y a moins de 30 s) =
        // bande posée tout de suite, sans attendre « Waze devant ».
        boolean cadreAccueil = Etat.PK_ACCUEIL.equals(Etat.foregroundPackage)
                && (waze != null || now - dernierWazeVu < 30000);
        boolean visible = waze != null || Etat.PK_WAZE.equals(Etat.foregroundPackage)
                || cadreAccueil;
        Etat.wazeVisible = visible;
        Etat.cadreAccueil = cadreAccueil;
        Etat.detection = waze != null ? "fenêtre Waze visible"
                : Etat.PK_WAZE.equals(Etat.foregroundPackage) ? "Waze devant"
                : cadreAccueil ? "cadre Accueil (devant = Accueil, Waze dans le cadre)"
                : "aucune";
        Etat.wazeBounds = waze;
        if (visible || testEnCours) {
            // Re-pose au premier plan seulement sur événement
            // fenêtre, pas à chaque surveillance (anti-clignotement).
            poserBande(!"surveillance".equals(raison));
        } else {
            retirerBande();
        }
        if (visible) recadrer(raison, false);
    }

    synchronized void poserBande() { poserBande(false); }

    synchronized void poserBande(boolean reposer) {
        long now = System.currentTimeMillis();
        if (bande != null && bande.isAttachedToWindow()
                && (!reposer || now - dernierePose <= 800)) {
            Etat.overlayShown = true;
            return;
        }
        // Déjà posée mais événement cadre/Waze : re-poser ramène la
        // bande au-dessus de la barre système (throttle 800 ms).
        dernierePose = now;
        if (wm == null) wm = (WindowManager) getSystemService(Context.WINDOW_SERVICE);
        if (wm == null) return;
        retirerBande();
        try {
            LinearLayout barre = new LinearLayout(this);
            barre.setOrientation(LinearLayout.HORIZONTAL);
            barre.setGravity(Gravity.CENTER_VERTICAL);
            barre.setBackgroundColor(Color.BLACK); // opaque : la barre du poste disparaît
            barre.setPadding(24, 0, 24, 0);
            TextView titre = new TextView(this);
            titre.setText("2008 GT");
            titre.setTextColor(Color.WHITE);
            titre.setTextSize(20);
            titre.setTypeface(android.graphics.Typeface.DEFAULT_BOLD);
            barre.addView(titre);
            TextView droite = new TextView(this);
            droite.setText("Waze plein cadre");
            droite.setTextColor(0xFFBDBDBD);
            droite.setTextSize(16);
            droite.setGravity(Gravity.END);
            barre.addView(droite, new LinearLayout.LayoutParams(
                    0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f));
            // Toucher la bande ne fait rien : elle bloque la barre du poste.
            barre.setOnClickListener(v -> {});

            WindowManager.LayoutParams lp = new WindowManager.LayoutParams(
                    WindowManager.LayoutParams.MATCH_PARENT,
                    Etat.HAUTEUR_BARRE,
                    WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
                    WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE
                            | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN
                            | WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
                    PixelFormat.OPAQUE);
            lp.gravity = Gravity.TOP | Gravity.START;
            lp.x = 0;
            lp.y = 0;
            wm.addView(barre, lp);
            bande = barre;
            Etat.overlayShown = true;
            Etat.overlayError = "";
            Etat.poseCount++;
            Etat.dernierePose = Etat.heure(now);
        } catch (Exception e) {
            Etat.overlayShown = false;
            Etat.overlayError = String.valueOf(e);
        }
    }

    synchronized void retirerBande() {
        if (bande != null && wm != null) {
            try { wm.removeView(bande); } catch (Exception ignored) {}
        }
        bande = null;
        Etat.overlayShown = false;
    }

    /** Test depuis le diagnostic : bande posée 10 s même sans Waze. */
    void testerBande() {
        testEnCours = true;
        poserBande();
        handler.postDelayed(() -> {
            testEnCours = false;
            verifier("fin du test");
        }, 10000);
    }

    /**
     * Recadrage forcé : tâche Waze en mode libre puis resizeTask sur le
     * cadre cible, bounds relus après coup. Tout échec (permission
     * système refusée par le poste) est écrit tel quel dans le diagnostic.
     */
    synchronized String recadrer(String raison, boolean manuel) {
        Rect cible = Etat.target(this);
        Rect avant = boundsWaze();
        Etat.wazeBounds = avant;
        long now = System.currentTimeMillis();
        if (!manuel && now - dernierRecadrage < 700) return Etat.lastResize;
        if (avant != null && Etat.ecart(avant, cible) <= 16) {
            Etat.lastResize = "déjà dans le cadre ✓ " + Etat.fmt(avant)
                    + " (" + raison + ", " + Etat.heure(now) + ")";
            return Etat.lastResize;
        }
        dernierRecadrage = now;
        String resultat;
        try {
            int taskId = trouverTacheWaze();
            if (taskId < 0) throw new IllegalStateException("tâche Waze introuvable");
            Object atm = Class.forName("android.app.ActivityTaskManager")
                    .getMethod("getService").invoke(null);
            // Mode libre (5) d'abord, sinon le resize est ignoré.
            try {
                Method m = atm.getClass().getMethod("setTaskWindowingMode",
                        int.class, int.class, boolean.class);
                m.invoke(atm, taskId, 5, true);
            } catch (Exception ignored) {}
            Exception derniere = null;
            boolean ok = false;
            for (int mode : new int[]{1, 0, 2}) {
                try {
                    Method resize = atm.getClass().getMethod("resizeTask",
                            int.class, Rect.class, int.class);
                    resize.invoke(atm, taskId, new Rect(cible), mode);
                    ok = true;
                    break;
                } catch (Exception e) {
                    derniere = e;
                }
            }
            if (!ok) throw derniere == null
                    ? new IllegalStateException("resizeTask refusé") : derniere;
            resultat = "demandé ✓ tâche " + taskId + " avant " + Etat.fmt(avant)
                    + " cible " + Etat.fmt(cible) + " (" + raison + ", "
                    + Etat.heure(now) + ")";
            handler.postDelayed(() -> {
                Rect apres = boundsWaze();
                Etat.wazeBounds = apres;
                Etat.lastResize = "relus après recadrage : " + Etat.fmt(apres)
                        + " · écart " + Etat.ecart(apres, Etat.target(this)) + " px";
            }, 500);
        } catch (Exception e) {
            Throwable cause = e.getCause() != null ? e.getCause() : e;
            resultat = "refusé par le poste : " + cause + " · avant " + Etat.fmt(avant)
                    + " cible " + Etat.fmt(cible) + " (" + raison + ", "
                    + Etat.heure(now) + ")";
        }
        Etat.lastResize = resultat;
        poserBande();
        return resultat;
    }

    private int trouverTacheWaze() {
        // 1) ActivityTaskManager.getTasks (réflexion, peut être refusé).
        try {
            Object atm = Class.forName("android.app.ActivityTaskManager")
                    .getMethod("getService").invoke(null);
            for (Method m : atm.getClass().getMethods()) {
                if (!m.getName().equals("getTasks")) continue;
                Object[] args = new Object[m.getParameterTypes().length];
                for (int i = 0; i < args.length; i++) {
                    Class<?> t = m.getParameterTypes()[i];
                    args[i] = t == int.class ? 50 : t == boolean.class ? false : null;
                }
                Object res = m.invoke(atm, args);
                int id = chercherDansListe(res);
                if (id >= 0) return id;
            }
        } catch (Exception ignored) {}
        // 2) ActivityManager.getRunningTasks (ancien, limité sur certains postes).
        try {
            ActivityManager am = (ActivityManager) getSystemService(Context.ACTIVITY_SERVICE);
            if (am != null) {
                @SuppressWarnings("deprecation")
                List<ActivityManager.RunningTaskInfo> taches = am.getRunningTasks(50);
                if (taches != null) {
                    for (ActivityManager.RunningTaskInfo t : taches) {
                        ComponentName top = t.topActivity;
                        if (top != null && Etat.PK_WAZE.equals(top.getPackageName())) {
                            return t.id;
                        }
                    }
                }
            }
        } catch (Exception ignored) {}
        return -1;
    }

    private int chercherDansListe(Object res) {
        if (!(res instanceof List)) return -1;
        for (Object tache : (List<?>) res) {
            try {
                Object top = lireChamp(tache, "topActivity");
                if (top == null) top = lireChamp(tache, "baseActivity");
                if (top instanceof ComponentName
                        && Etat.PK_WAZE.equals(((ComponentName) top).getPackageName())) {
                    Object id = lireChamp(tache, "taskId");
                    if (id == null) id = lireChamp(tache, "id");
                    if (id instanceof Integer) return (Integer) id;
                }
            } catch (Exception ignored) {}
        }
        return -1;
    }

    private Object lireChamp(Object o, String nom) {
        try {
            Field f = o.getClass().getField(nom);
            return f.get(o);
        } catch (Exception e) {
            return null;
        }
    }
}
