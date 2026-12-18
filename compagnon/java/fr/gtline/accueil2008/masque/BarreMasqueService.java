package fr.gtline.accueil2008.masque;

import android.accessibilityservice.AccessibilityService;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.graphics.Typeface;
import android.os.Handler;
import android.os.Looper;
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
 * 8.41 / compagnon 2.0 : même bande forcée que Barre841Service de
 * l'application principale, mais portée par l'appli compagnon
 * « Accueil 2008 Masque » (manifeste XML ordinaire, déclaration du
 * service triviale, aucun patch binaire). Bande
 * TYPE_ACCESSIBILITY_OVERLAY de la hauteur exacte de la barre système
 * (72 px sur le K706), en-tête simple (nom + horloge), toucher la
 * bande ramène Accueil 2008 GT au premier plan. Ré-posée si retirée.
 * Activation une fois dans Accessibilité : « Accueil 2008 Masque —
 * barre du haut ». Ne lit pas le contenu de l'écran.
 */
public final class BarreMasqueService extends AccessibilityService {

    private WindowManager wm;
    private LinearLayout bande;
    private TextView horloge;
    private boolean pose = false;
    private final Handler handler = new Handler(Looper.getMainLooper());

    private final Runnable tic = new Runnable() {
        @Override public void run() {
            majHorloge();
            if (!pose) poser();
            handler.postDelayed(this, 2000L);
        }
    };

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

    @Override
    protected void onServiceConnected() {
        super.onServiceConnected();
        wm = (WindowManager) getSystemService(Context.WINDOW_SERVICE);
        poser();
        handler.removeCallbacks(tic);
        handler.postDelayed(tic, 2000L);
    }

    @Override
    public void onAccessibilityEvent(AccessibilityEvent event) {
        if (event == null) return;
        int type = event.getEventType();
        if ((type == AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED
                || type == AccessibilityEvent.TYPE_WINDOWS_CHANGED) && !pose) poser();
    }

    @Override
    public void onInterrupt() { }

    @Override
    public boolean onUnbind(Intent intent) {
        retirer();
        handler.removeCallbacks(tic);
        return super.onUnbind(intent);
    }

    @Override
    public void onDestroy() {
        retirer();
        handler.removeCallbacks(tic);
        super.onDestroy();
    }

    private void majHorloge() {
        if (horloge != null) {
            horloge.setText(new SimpleDateFormat("HH:mm", Locale.FRANCE).format(new Date()));
        }
    }

    private synchronized void poser() {
        if (pose || wm == null) return;
        try {
            bande = new LinearLayout(this);
            bande.setOrientation(LinearLayout.HORIZONTAL);
            bande.setGravity(Gravity.CENTER_VERTICAL);
            bande.setBackgroundColor(0xFF0B0C10);
            bande.setPadding(18, 0, 18, 0);
            TextView titre = new TextView(this);
            titre.setText("Accueil 2008 GT");
            titre.setTextSize(19f);
            titre.setTypeface(Typeface.DEFAULT_BOLD);
            titre.setTextColor(Color.WHITE);
            bande.addView(titre, new LinearLayout.LayoutParams(
                    0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f));
            horloge = new TextView(this);
            horloge.setTextSize(20f);
            horloge.setTypeface(Typeface.DEFAULT_BOLD);
            horloge.setTextColor(Color.WHITE);
            bande.addView(horloge);
            majHorloge();
            bande.setOnClickListener(new View.OnClickListener() {
                @Override public void onClick(View v) {
                    try {
                        Intent i = getPackageManager()
                                .getLaunchIntentForPackage("fr.gtline.accueil2008");
                        if (i != null) {
                            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK
                                    | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                            startActivity(i);
                        }
                    } catch (Throwable ignored) { }
                }
            });
            WindowManager.LayoutParams lp = new WindowManager.LayoutParams(
                    WindowManager.LayoutParams.MATCH_PARENT, hauteurBarre(this),
                    WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
                    WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE
                            | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN
                            | WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
                    PixelFormat.OPAQUE);
            lp.gravity = Gravity.TOP | Gravity.START;
            wm.addView(bande, lp);
            pose = true;
        } catch (Throwable refused) {
            pose = false;
        }
    }

    private synchronized void retirer() {
        if (bande != null && wm != null) {
            try { wm.removeView(bande); } catch (Throwable ignored) { }
        }
        bande = null;
        pose = false;
    }
}
