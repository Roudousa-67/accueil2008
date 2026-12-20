package fr.gtline.bouclier;

import android.accessibilityservice.AccessibilityService;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.graphics.Typeface;
import android.hardware.HardwareBuffer;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.view.Display;
import android.view.Gravity;
import android.view.WindowManager;
import android.view.accessibility.AccessibilityEvent;
import android.view.accessibility.AccessibilityNodeInfo;
import android.widget.TextView;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicLong;

/**
 * Service d'accessibilité : regarde l'écran pour cacher ce que le DNS ne voit pas (images dans les réseaux
 * sociaux, Reels, Shorts, recherches), et empêche de couper درع depuis les réglages pendant le verrouillage.
 * Rien n'est enregistré ni envoyé : chaque capture est analysée en mémoire puis effacée.
 */
public final class ServiceVision extends AccessibilityService {
    private static final long INTERVALLE_CAPTURE_MS = 1200;
    private static final long PAUSE_APRES_BLOCAGE_MS = 2500;

    static volatile boolean enMarche;
    static final AtomicLong imagesBloquees = new AtomicLong();
    static final AtomicLong autresBlocages = new AtomicLong();

    private final Handler principal = new Handler(Looper.getMainLooper());
    private final ExecutorService calcul = Executors.newSingleThreadExecutor();
    private volatile Config config;
    private volatile boolean verrouille;
    private Analyseur analyseur;
    private boolean analyseurEnPanne;
    private volatile boolean captureEnCours;
    private long derniereCapture;
    private long dernierBlocage;
    private int blocagesRapproches;
    private TextView voile;

    private final SharedPreferences.OnSharedPreferenceChangeListener ecoute = (p, cle) -> recharger();

    @Override
    protected void onServiceConnected() {
        enMarche = true;
        recharger();
        Reglages.prefs(this).registerOnSharedPreferenceChangeListener(ecoute);
        principal.postDelayed(new Runnable() { // l'état « verrouillé » dépend aussi du temps qui passe
            @Override
            public void run() {
                verrouille = Reglages.verrouille(ServiceVision.this);
                principal.postDelayed(this, 5000);
            }
        }, 5000);
    }

    private void recharger() {
        config = Reglages.config(this);
        verrouille = Reglages.verrouille(this);
    }

    @Override
    public void onAccessibilityEvent(AccessibilityEvent e) {
        Config k = config;
        if (e == null || k == null || !Reglages.actif(this)) return;
        CharSequence cs = e.getPackageName();
        String paquet = cs == null ? null : cs.toString();
        if (paquet == null || paquet.equals(getPackageName())) return;
        long maintenant = SystemClock.uptimeMillis();
        if (maintenant - dernierBlocage < 700) return;
        int type = e.getEventType();

        // 1. Applis entièrement bloquées (réseaux cochés, TikTok)
        if (type == AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED && Regles.appliBloquee(paquet, k.reseaux, k.sections)) {
            bloquer("التطبيق هادا محجوب", true, false);
            return;
        }

        // 2. Mots interdits tapés (recherche Google, X, YouTube…) ou adresse dans le navigateur
        if (k.mots && type == AccessibilityEvent.TYPE_VIEW_TEXT_CHANGED) {
            StringBuilder sb = new StringBuilder();
            for (CharSequence t : e.getText()) sb.append(t).append(' ');
            if (Regles.texteInterdit(sb)) {
                effacerChamp(e.getSource());
                bloquer("كلمة محجوبة", false, false);
                return;
            }
        }

        if (type == AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED || type == AccessibilityEvent.TYPE_WINDOW_CONTENT_CHANGED) {
            AccessibilityNodeInfo racine = getRootInActiveWindow();
            if (racine != null) {
                // 3. Protection des réglages
                if (k.garde && verrouille && (Regles.PAQUETS_REGLAGES.contains(paquet) || Regles.PAQUETS_INSTALLATEUR.contains(paquet))) {
                    List<String> textes = new ArrayList<>();
                    boolean[] interrupteur = {false};
                    lireTextes(racine, textes, interrupteur, 0);
                    if (Regles.ecranDangereux(paquet, textes, interrupteur[0])) {
                        bloquer("درع مقفول. افتحو من التطبيق (المهلة + PIN) باش تبدّل", false, false);
                        return;
                    }
                }
                // 4. Reels, Shorts
                String[] ids = k.sections ? Regles.SECTIONS.get(paquet) : null;
                if (ids != null) {
                    for (String id : ids) {
                        List<AccessibilityNodeInfo> trouves = racine.findAccessibilityNodeInfosByViewId(id);
                        if (trouves != null && !trouves.isEmpty()) {
                            bloquer("Reels و Shorts محجوبين", false, false);
                            return;
                        }
                    }
                }
            }
        }

        // 5. Images à l'écran
        if (k.ia && Build.VERSION.SDK_INT >= 30 && !analyseurEnPanne && !captureEnCours && voile == null
            && maintenant - derniereCapture >= INTERVALLE_CAPTURE_MS
            && maintenant - dernierBlocage >= PAUSE_APRES_BLOCAGE_MS
            && (type == AccessibilityEvent.TYPE_WINDOW_CONTENT_CHANGED || type == AccessibilityEvent.TYPE_VIEW_SCROLLED
                || type == AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED)
            && !paquet.equals("com.android.systemui")) {
            derniereCapture = maintenant;
            capturer(k.iaStricte);
        }
    }

    private void lireTextes(AccessibilityNodeInfo n, List<String> textes, boolean[] interrupteur, int profondeur) {
        if (n == null || profondeur > 30 || textes.size() > 400) return;
        if (n.getText() != null) textes.add(n.getText().toString());
        if (n.getContentDescription() != null) textes.add(n.getContentDescription().toString());
        if (n.isCheckable()) interrupteur[0] = true;
        for (int i = 0; i < n.getChildCount(); i++) lireTextes(n.getChild(i), textes, interrupteur, profondeur + 1);
    }

    private void effacerChamp(AccessibilityNodeInfo champ) {
        if (champ == null || !champ.isEditable()) return;
        android.os.Bundle b = new android.os.Bundle();
        b.putCharSequence(AccessibilityNodeInfo.ACTION_ARGUMENT_SET_TEXT_CHARSEQUENCE, "");
        champ.performAction(AccessibilityNodeInfo.ACTION_SET_TEXT, b);
    }

    private void capturer(boolean strict) {
        captureEnCours = true;
        try {
            takeScreenshot(Display.DEFAULT_DISPLAY, calcul, new TakeScreenshotCallback() {
                @Override
                public void onSuccess(ScreenshotResult r) {
                    boolean interdit = false;
                    HardwareBuffer hb = r.getHardwareBuffer();
                    try {
                        Bitmap materiel = Bitmap.wrapHardwareBuffer(hb, r.getColorSpace());
                        if (materiel != null) {
                            Bitmap ecran = materiel.copy(Bitmap.Config.ARGB_8888, false);
                            materiel.recycle();
                            if (ecran != null) {
                                if (analyseur == null) analyseur = new Analyseur(ServiceVision.this);
                                interdit = analyseur.ecranInterdit(ecran, strict);
                                ecran.recycle();
                            }
                        }
                    } catch (Throwable t) {
                        analyseurEnPanne = true; // modèle absent ou appareil non pris en charge : le reste continue
                    } finally {
                        hb.close();
                        captureEnCours = false;
                    }
                    if (interdit) {
                        imagesBloquees.incrementAndGet();
                        principal.post(() -> bloquer("صورة محجوبة", false, true));
                    }
                }

                @Override
                public void onFailure(int code) {
                    captureEnCours = false;
                }
            });
        } catch (Throwable t) {
            captureEnCours = false;
        }
    }

    /** Recule (ou revient à l'accueil si ça se répète) et couvre l'écran un instant. */
    private void bloquer(String message, boolean accueil, boolean image) {
        long maintenant = SystemClock.uptimeMillis();
        blocagesRapproches = maintenant - dernierBlocage < 8000 ? blocagesRapproches + 1 : 0;
        dernierBlocage = maintenant;
        if (!image) autresBlocages.incrementAndGet();
        performGlobalAction(accueil || blocagesRapproches >= 2 ? GLOBAL_ACTION_HOME : GLOBAL_ACTION_BACK);
        afficherVoile(message);
    }

    private void afficherVoile(String message) {
        if (voile != null) return;
        WindowManager wm = (WindowManager) getSystemService(WINDOW_SERVICE);
        TextView v = new TextView(this);
        v.setText("🛡️\n" + message);
        v.setTextSize(22);
        v.setTypeface(Typeface.DEFAULT_BOLD);
        v.setTextColor(Color.WHITE);
        v.setGravity(Gravity.CENTER);
        v.setBackgroundColor(Color.rgb(12, 30, 48));
        WindowManager.LayoutParams lp = new WindowManager.LayoutParams(
            WindowManager.LayoutParams.MATCH_PARENT, WindowManager.LayoutParams.MATCH_PARENT,
            WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
            PixelFormat.OPAQUE);
        try {
            wm.addView(v, lp);
            voile = v;
            principal.postDelayed(() -> {
                try {
                    wm.removeView(v);
                } catch (Exception ignore) {
                }
                voile = null;
            }, 1500);
        } catch (Exception ignore) {
            voile = null;
        }
    }

    @Override
    public void onInterrupt() {
    }

    @Override
    public void onDestroy() {
        enMarche = false;
        Reglages.prefs(this).unregisterOnSharedPreferenceChangeListener(ecoute);
        principal.removeCallbacksAndMessages(null);
        calcul.execute(() -> {
            if (analyseur != null) analyseur.fermer();
        });
        calcul.shutdown();
        super.onDestroy();
    }
}
