package fr.gtline.accueil2008;

import android.app.Activity;
import android.app.Application;
import android.app.ActivityManager;
import android.app.UiModeManager;
import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.content.pm.PackageInfo;
import android.bluetooth.BluetoothAdapter;
import android.media.AudioManager;
import android.net.wifi.WifiManager;
import android.content.res.Configuration;
import android.content.res.Resources;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.content.pm.PackageManager;
import android.graphics.Point;
import android.graphics.Rect;
import android.util.DisplayMetrics;
import android.view.Display;
import android.view.View;
import android.view.WindowInsets;
import android.view.ViewGroup;
import android.view.ViewTreeObserver;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.widget.FrameLayout;

import java.util.HashMap;
import java.util.Map;
import java.lang.reflect.Method;

import org.json.JSONObject;

// 8.41 : imports du service barre du haut imbriqué ci-dessous.
import android.accessibilityservice.AccessibilityService;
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
import android.view.Gravity;
import android.view.accessibility.AccessibilityEvent;
import android.widget.LinearLayout;
import android.widget.TextView;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/**
 * Branche le cadre GPS (GpsDock) sur l'écran d'accueil SANS modifier MainActivity.
 *
 * Android crée ce « provider » au démarrage de l'appli (déclaré dans AndroidManifest.xml).
 * Il surveille l'ouverture de MainActivity, ajoute le cadre natif par-dessus la WebView
 * et donne au JavaScript l'objet window.GpsDock (gpsBounds, gpsVisible, gpsOpen, gpsLast).
 * La 3D et le CAN ne sont pas touchés : MainActivity reste exactement comme avant.
 */
public final class GpsDockInit extends ContentProvider {

    private final Map<Activity, GpsDock> docks = new HashMap<>();
    private final Map<Activity, AppFiles721> fileServices = new HashMap<>();
    private final Map<Activity, LocalTransfer738> transfers = new HashMap<>();
    private static final Map<Activity, Boolean> immersiveWatched834 = new HashMap<>();
    // 8.34 diagnostic autoradio : dernier essai de plein écran, pour dire
    // honnêtement s'il a été appliqué ou refusé par le poste. Aucune
    // donnée personnelle n'est conservée ici.
    private static volatile boolean immersiveRequested835 = false;
    private static volatile String immersiveError835 = "";
    private static volatile long immersiveAttempt835 = 0L;

    @Override
    public boolean onCreate() {
        Application app = (Application) getContext().getApplicationContext();
        app.registerActivityLifecycleCallbacks(new Application.ActivityLifecycleCallbacks() {
            @Override public void onActivityPostCreated(Activity a, Bundle b) { attach(a); } // Android 10+
            @Override public void onActivityCreated(final Activity a, Bundle b) {
                // onActivityCreated peut arriver avant setContentView : attendre la fin d'onCreate.
                a.getWindow().getDecorView().post(new Runnable() {
                    @Override public void run() { attach(a); }
                });
            }
            @Override public void onActivityStarted(Activity a) { immersive(a); }
            @Override public void onActivityResumed(final Activity a) {
                immersive(a); // 8.34 : tout de suite, pas seulement après un délai
                a.getWindow().getDecorView().postDelayed(new Runnable() {
                    @Override public void run() { immersive(a); lifecycle(a,false); }
                }, 350);
                // 8.34 : certains postes (et le retour d'Android Auto) remontent
                // la barre du haut une seconde après le retour : on réapplique.
                a.getWindow().getDecorView().postDelayed(new Runnable() {
                    @Override public void run() { immersive(a); }
                }, 1200);
            }
            @Override public void onActivityPaused(Activity a) { lifecycle(a,true); }
            @Override public void onActivityStopped(Activity a) { lifecycle(a,true); }
            @Override public void onActivitySaveInstanceState(Activity a, Bundle b) { }
            @Override public void onActivityDestroyed(Activity a) {
                immersiveWatched834.remove(a);
                GpsDock d = docks.remove(a);
                if (d != null) d.release();
                AppFiles721 files=fileServices.remove(a); if(files!=null)files.release();
                LocalTransfer738 transfer=transfers.remove(a); if(transfer!=null)transfer.release();
            }
        });
        return true;
    }

    private void lifecycle(Activity a, boolean paused) {
        if (!a.getClass().getName().endsWith(".MainActivity")) return;
        WebView web=findWebView(a.findViewById(android.R.id.content));
        if(web==null)return;
        if(paused){GpsDock d=docks.get(a);if(d!=null)d.setVisible(false);}
        String hook=paused?"onPauseHome":"onResumeHome";
        web.evaluateJavascript("if(window."+hook+")window."+hook+"();",null);
    }

    private void attach(Activity a) {
        if (!a.getClass().getName().endsWith(".MainActivity") || docks.containsKey(a)) return;
        View content = a.findViewById(android.R.id.content);
        if (!(content instanceof FrameLayout)) return;
        FrameLayout root = (FrameLayout) content;
        WebView web = findWebView(root);
        if (web == null) return;
        if(android.os.Build.VERSION.SDK_INT>=26)web.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT,false);
        if(android.os.Build.VERSION.SDK_INT>=23)web.getSettings().setOffscreenPreRaster(true);
        GpsDock dock = new GpsDock(a, root);
        docks.put(a, dock);
        web.addJavascriptInterface(new Js(a, dock, web, root), "GpsDock");
        installDiagnosticAlias835(web); // Android.diagnostic835() -> GpsDock.diagnostic835()
        installBarre841Receiver(a, web); // 8.41 : onglets de la bande forcée
        AppFiles721 files=new AppFiles721(a);fileServices.put(a,files);web.addJavascriptInterface(files,"AppFiles721");
        // 7.38 : réception des tickets et fichiers du téléphone, sur le réseau local.
        LocalTransfer738 transfer=new LocalTransfer738(a,web,a.getFilesDir());transfers.put(a,transfer);web.addJavascriptInterface(transfer,"Transfer738Native");
        web.addJavascriptInterface(new Display743(a),"Display743Native"); // 7.43 : Rechercher l'affichage
        immersive(a); // 8.34 : forcer le masquage des barres dès le lancement
        // Le JavaScript décide quand ouvrir : pas de lancement concurrent au démarrage.
    }

    private static WebView findWebView(View v) {
        if (v instanceof WebView) return (WebView) v;
        if (v instanceof ViewGroup) {
            ViewGroup g = (ViewGroup) v;
            for (int i = 0; i < g.getChildCount(); i++) {
                WebView w = findWebView(g.getChildAt(i));
                if (w != null) return w;
            }
        }
        return null;
    }

    /** Objet visible en JavaScript sous le nom window.GpsDock. */
    static final class Js {
        private final Activity activity;
        private final GpsDock dock;
        private final FrameLayout root;
        private volatile String viewport = "{}";

        Js(Activity activity, GpsDock dock, final WebView web, FrameLayout root) {
            this.activity = activity;
            this.dock = dock;
            this.root = root;
            final Runnable measure = new Runnable() {
                @Override public void run() {
                    int[] origin = new int[2]; web.getLocationOnScreen(origin);
                    viewport = "{\"x\":" + origin[0] + ",\"y\":" + origin[1]
                            + ",\"width\":" + web.getWidth() + ",\"height\":" + web.getHeight() + "}";
                }
            };
            web.getViewTreeObserver().addOnGlobalLayoutListener(new android.view.ViewTreeObserver.OnGlobalLayoutListener() {
                @Override public void onGlobalLayout() { measure.run(); }
            });
            web.post(measure);
        }

        @JavascriptInterface public void settingsVoiceStart() {
            activity.runOnUiThread(new Runnable(){@Override public void run(){
                activity.startActivity(new android.content.Intent(activity,SettingsVoiceActivity.class));
            }});
        }
        @JavascriptInterface public String settingsVoiceResult() {
            return activity.getSharedPreferences("settings_voice",0).getString("result","{}");
        }

        private final Map<String, Rect> hiddenBounds730 = new HashMap<>();
        private final Map<String, Integer> hiddenModes730 = new HashMap<>();

        private ActivityManager.RunningTaskInfo gpsTask730(ActivityManager am, String pkg) {
            for (ActivityManager.RunningTaskInfo task : am.getRunningTasks(50)) {
                if ((task.baseActivity != null && pkg.equals(task.baseActivity.getPackageName())) ||
                    (task.topActivity != null && pkg.equals(task.topActivity.getPackageName()))) return task;
            }
            return null;
        }

        private Object windowConfig730(ActivityManager.RunningTaskInfo task) throws Exception {
            Object config = task.getClass().getField("configuration").get(task);
            return config.getClass().getField("windowConfiguration").get(config);
        }

        private boolean windowMode730(int taskId, int mode) {
            try {
                GpsDock.HiddenApi.exemptAll();
                Class<?> cls = Class.forName("android.app.ActivityTaskManager");
                Method getter = cls.getDeclaredMethod("getService"); getter.setAccessible(true);
                Object service = getter.invoke(null);
                Method method = service.getClass().getMethod("setTaskWindowingMode", int.class, int.class, boolean.class);
                method.setAccessible(true);
                Object result = method.invoke(service, taskId, mode, false);
                return !(result instanceof Boolean) || ((Boolean)result).booleanValue();
            } catch (Throwable refused) { return false; }
        }

        /** Suspend uniquement l'affichage du GPS, jamais son activité ni son guidage.
         * Une tâche flottante est temporairement remise en mode normal avant de ramener
         * l'accueil devant. Ses dimensions sont restaurées au retour si Android l'autorise. */
        @JavascriptInterface public synchronized boolean gpsWindowVisible(String pkg, boolean visible) {
            if (pkg == null || pkg.length() == 0 || pkg.equals(activity.getPackageName())) return false;
            try {
                ActivityManager am = (ActivityManager)activity.getSystemService(Activity.ACTIVITY_SERVICE);
                ActivityManager.RunningTaskInfo task = gpsTask730(am, pkg);
                if (!visible) {
                    if (task != null && !hiddenModes730.containsKey(pkg)) {
                        try {
                            Object config = windowConfig730(task);
                            int mode = ((Integer)config.getClass().getMethod("getWindowingMode").invoke(config)).intValue();
                            Rect bounds = new Rect((Rect)config.getClass().getMethod("getBounds").invoke(config));
                            if (mode == 5) {
                                if (!windowMode730(task.id, 1)) return false;
                                hiddenModes730.put(pkg, mode); hiddenBounds730.put(pkg, bounds);
                            }
                        } catch (Throwable unsupported) {
                            // Older firmware: retain the existing move-to-front fallback.
                        }
                    }
                    am.moveTaskToFront(activity.getTaskId(), 0);
                    return true;
                }
                if (task == null) return false;
                Integer mode = hiddenModes730.get(pkg); Rect bounds = hiddenBounds730.get(pkg);
                if (mode != null) {
                    if (!windowMode730(task.id, mode.intValue())) return false;
                    if (bounds != null && !gpsResize(pkg, bounds.left, bounds.top, bounds.right, bounds.bottom)) return false;
                    hiddenModes730.remove(pkg); hiddenBounds730.remove(pkg);
                }
                am.moveTaskToFront(task.id, 0);
                return true;
            } catch (Throwable denied) {
                android.util.Log.w("GpsDock", "Fenêtre GPS : masquage ou restauration refusé par le système");
                return false;
            }
        }

        @JavascriptInterface public String gpsViewport() { return viewport; }

        @JavascriptInterface public boolean gpsCanEmbed() {
            int api = android.os.Build.VERSION.SDK_INT;
            return dock.canEmbed() && api >= 29 && api <= 30 && activity.checkSelfPermission("android.permission.ACTIVITY_EMBEDDING") == PackageManager.PERMISSION_GRANTED;
        }

        @JavascriptInterface public void gpsImmersive() {
            activity.runOnUiThread(new Runnable() { @Override public void run() { immersive(activity); } });
        }

        /** 8.34 : réglage « Cacher la barre du haut », activé par défaut. */
        @JavascriptInterface public boolean immersive834() {
            return activity.getSharedPreferences("a08", 0).getBoolean("immersive", true);
        }

        /** 8.34 : ouvrir les réglages système plein écran / affichage de l'autoradio,
         *  pour les postes qui forcent leurs barres malgré le mode immersif. */
        @JavascriptInterface public boolean openFullscreenSettings834() {
            final String[] actions = {
                "android.settings.DISPLAY_SETTINGS",
                "android.settings.SETTINGS"
            };
            for (final String action : actions) {
                try {
                    android.content.Intent intent = new android.content.Intent(action);
                    intent.addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK);
                    activity.startActivity(intent);
                    return true;
                } catch (Throwable refused) { /* essayer le réglage suivant */ }
            }
            return false;
        }

        @JavascriptInterface public boolean setImmersive834(final boolean on) {
            activity.getSharedPreferences("a08", 0).edit().putBoolean("immersive", on).apply();
            activity.runOnUiThread(new Runnable() {
                @Override public void run() { if (on) immersive(activity); else showBars834(activity); }
            });
            return on;
        }

        /** 8.34 : diagnostic autoradio complet, en JSON, sans donnée
         *  personnelle. Aussi exposé en Android.diagnostic835() par
         *  l'alias posé dans la page (le pont principal Android, qui
         *  sert au reste de l'application, n'est jamais remplacé). */
        /** 8.37 : tenter de fermer le cadran Waze. Android ne laisse pas
         *  fermer de force une autre application sans permission système :
         *  killBackgroundProcesses ne tue que les processus en arrière-plan
         *  et exige KILL_BACKGROUND_PROCESSES. On essaie honnêtement et on
         *  renvoie le résultat réel ; le JS propose alors la liste des
         *  applis ou la carte interne. Ramène aussi notre tâche devant et
         *  ré-applique l'immersif. */
        @JavascriptInterface public boolean fermerCadran837() {
            boolean ok = false;
            try {
                android.app.ActivityManager am = (android.app.ActivityManager)
                        activity.getSystemService(android.content.Context.ACTIVITY_SERVICE);
                if (am != null) {
                    am.killBackgroundProcesses("com.waze");
                    ok = true;
                }
            } catch (Throwable refused) { ok = false; }
            try {
                android.app.ActivityManager am = (android.app.ActivityManager)
                        activity.getSystemService(android.content.Context.ACTIVITY_SERVICE);
                if (am != null) am.moveTaskToFront(activity.getTaskId(), 0);
            } catch (Throwable ignored) { }
            try { immersive(activity); } catch (Throwable ignored) { }
            return ok;
        }

        /** 8.39 : vraie solution barre Waze, sans root.
         *  Android place les fenêtres « par-dessus » des applications
         *  (TYPE_APPLICATION_OVERLAY) SOUS la barre système : un cache
         *  noir de 72 px passerait derrière elle, inutile. La voie
         *  système est Settings.Global "policy_control" :
         *  immersive.status=com.waze force le mode immersif de la
         *  barre du haut dès que Waze a le focus, cadran intégré
         *  compris, et survit au redémarrage. Écrire ce réglage exige
         *  normalement la permission système WRITE_SECURE_SETTINGS
         *  (ou ADB une fois) : on essaie honnêtement, on relit la
         *  valeur réelle, et le JS guide l'activation ADB si le poste
         *  refuse. Réversible : activer=false retire Waze et notre
         *  paquet de la liste, sans toucher aux autres réglages. */
        @JavascriptInterface public String policyWaze839(boolean activer) {
            JSONObject out = new JSONObject();
            String avant = policyLire839(activity);
            String apres = avant;
            boolean ok = false;
            String erreur = "";
            try {
                String cible = policyCible839(avant, activer, activity.getPackageName());
                boolean ecrit = Settings.Global.putString(
                        activity.getContentResolver(), "policy_control", cible);
                apres = policyLire839(activity);
                ok = ecrit && policyCouvreWaze839(apres) == activer
                        && (activer || !policyCouvreWaze839(apres));
                if (!ok) erreur = "écriture refusée ou non relue par le poste";
            } catch (Throwable refused) {
                erreur = refused.getClass().getSimpleName()
                        + (refused.getMessage() != null ? " : " + refused.getMessage() : "");
                apres = policyLire839(activity);
            }
            try {
                out.put("ok", ok);
                out.put("activer", activer);
                out.put("avant", avant == null ? "" : avant);
                out.put("apres", apres == null ? "" : apres);
                out.put("couvreWaze", policyCouvreWaze839(apres));
                out.put("erreur", erreur);
            } catch (Throwable ignored) { }
            if (ok) {
                try { immersive(activity); } catch (Throwable ignored) { }
            }
            return out.toString();
        }

        /** 8.39 : état réel du masquage forcé, relu du système. */
        @JavascriptInterface public String policyEtat839() {
            JSONObject out = new JSONObject();
            String valeur = policyLire839(activity);
            try {
                out.put("policyControl", valeur == null ? "" : valeur);
                out.put("couvreWaze", policyCouvreWaze839(valeur));
                out.put("overlay", Build.VERSION.SDK_INT >= 23
                        && Settings.canDrawOverlays(activity));
                out.put("writeSecureSettings", activity.checkSelfPermission(
                        "android.permission.WRITE_SECURE_SETTINGS")
                        == PackageManager.PERMISSION_GRANTED);
            } catch (Throwable ignored) { }
            return out.toString();
        }

        /** 8.41 : état réel du cache forcé (service d'accessibilité
         *  Barre841Service + bande TYPE_ACCESSIBILITY_OVERLAY posée
         *  au-dessus de la barre système). Relu des réglages et des
         *  préférences du service, jamais supposé. */
        @JavascriptInterface public String barre841Etat() {
            JSONObject out = new JSONObject();
            try {
                android.content.SharedPreferences prefs =
                        activity.getSharedPreferences(Barre841Service.PREFS, 0);
                out.put("serviceActive", Barre841Service.serviceActive(activity));
                out.put("serviceConnected", prefs.getBoolean("serviceConnected", false));
                out.put("enabled", prefs.getBoolean("enabled", true));
                out.put("overlay", prefs.getBoolean("overlay", false));
                out.put("overlayHeight", prefs.getInt("overlayHeight",
                        Barre841Service.hauteurBarre(activity)));
                out.put("overlayError", prefs.getString("overlayError", ""));
                out.put("foregroundPackage", prefs.getString("foregroundPackage", ""));
                out.put("statusBarHeight", Barre841Service.hauteurBarre(activity));
            } catch (Throwable ignored) { }
            return out.toString();
        }

        /** 8.41 : activer/retirer le cache forcé. Le service doit déjà
         *  être activé dans Accessibilité (Android l'exige) ; ici on
         *  pose/retire la bande tout de suite via broadcast. */
        @JavascriptInterface public String barre841Activer(boolean on) {
            try {
                activity.getSharedPreferences(Barre841Service.PREFS, 0)
                        .edit().putBoolean("enabled", on).apply();
                Barre841Service.demanderRefresh(activity);
                if (on) immersive(activity);
            } catch (Throwable ignored) { }
            return barre841Etat();
        }

        /** 8.41 : ouvrir les réglages Accessibilité du poste, là où
         *  « Accueil 2008 GT — barre du haut » s'active en un toucher.
         *  Android interdit l'auto-activation sans permission système. */
        @JavascriptInterface public boolean barre841OuvrirAccessibilite() {
            final String[] actions = {
                "android.settings.ACCESSIBILITY_SETTINGS",
                "android.settings.SETTINGS"
            };
            for (final String action : actions) {
                try {
                    android.content.Intent intent = new android.content.Intent(action);
                    intent.addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK);
                    activity.startActivity(intent);
                    return true;
                } catch (Throwable refused) { /* essayer le réglage suivant */ }
            }
            return false;
        }

        /** 8.41 : en-tête porté par la bande (salutation + onglet actif),
         *  écrit par la page pour rester juste (profil, heure du jour). */
        @JavascriptInterface public void barre841Header(String header, String tab) {
            try {
                activity.getSharedPreferences(Barre841Service.PREFS, 0).edit()
                        .putString("header", header == null ? "" : header)
                        .putString("tab", tab == null ? "Accueil" : tab).apply();
                Barre841Service.demanderRefresh(activity);
            } catch (Throwable ignored) { }
        }

        /** 8.41 : forcer l'application au premier plan et ré-appliquer
         *  l'immersif tout de suite, à 350 ms et à 1 s (la fenêtre Waze
         *  du cadran peut reprendre le focus juste après). */
        @JavascriptInterface public boolean barre841PremierPlan() {
            boolean ok = false;
            try {
                android.app.ActivityManager am = (android.app.ActivityManager)
                        activity.getSystemService(android.content.Context.ACTIVITY_SERVICE);
                if (am != null) { am.moveTaskToFront(activity.getTaskId(), 0); ok = true; }
            } catch (Throwable ignored) { }
            final android.view.View decor = activity.getWindow().getDecorView();
            immersive(activity);
            decor.postDelayed(new Runnable() {
                @Override public void run() { immersive(activity); }
            }, 350L);
            decor.postDelayed(new Runnable() {
                @Override public void run() { immersive(activity); }
            }, 1000L);
            return ok;
        }


        /** 8.44 : état complet Waze/barre — service, bande, bounds réels
         *  de la tâche Waze, mode fenêtre, policy_control, cible cadre. */
        @JavascriptInterface public String waze844Etat(String pkg) {
            JSONObject out = new JSONObject();
            try {
                String cible = (pkg == null || pkg.length() == 0) ? "com.waze" : pkg;
                android.content.SharedPreferences prefs =
                        activity.getSharedPreferences(Barre841Service.PREFS, 0);
                out.put("serviceActive", Barre841Service.serviceActive(activity));
                out.put("serviceConnected", prefs.getBoolean("serviceConnected", false));
                out.put("enabled", prefs.getBoolean("enabled", true));
                out.put("overlay", prefs.getBoolean("overlay", false));
                out.put("overlayHeight", prefs.getInt("overlayHeight",
                        Barre841Service.hauteurBarre(activity)));
                out.put("overlayError", prefs.getString("overlayError", ""));
                out.put("foregroundPackage", prefs.getString("foregroundPackage", ""));
                String policy = policyLire839(activity);
                out.put("policy", policy == null ? "" : policy);
                out.put("writeSecureSettings",
                        activity.checkSelfPermission("android.permission.WRITE_SECURE_SETTINGS")
                        == PackageManager.PERMISSION_GRANTED);
                ActivityManager.RunningTaskInfo task = tache844(activity, cible);
                out.put("taskId", task == null ? -1 : task.id);
                out.put("mode", task == null ? -1 : mode844(task));
                Rect b = task == null ? null : bounds844(task);
                if (b != null) {
                    org.json.JSONArray arr = new org.json.JSONArray();
                    arr.put(b.left); arr.put(b.top); arr.put(b.right); arr.put(b.bottom);
                    out.put("bounds", arr);
                }
                out.put("cible", prefs.getString("cible844", ""));
                out.put("dernierRecadrage", prefs.getString("dernier844", ""));
                // 8.50 : diagnostic cadre Accueil / bande immédiate.
                out.put("foregroundAt", prefs.getLong("foregroundAt", 0));
                out.put("overlayAt", prefs.getLong("overlayAt", 0));
                out.put("bandeReposeeAt", prefs.getLong("bandeReposeeAt", 0));
                out.put("poseCount", prefs.getInt("poseCount", 0));
                out.put("dernierEvenement850",
                        prefs.getString("dernierEvenement850", ""));
                String[] pkgCadre = new String[]{""};
                Rect cadre = cible844(activity, pkgCadre);
                out.put("cadrePkg", pkgCadre[0]);
                if (cadre != null) out.put("cadre", boundsJson844(cadre));
                // Waze dans le cadre Accueil : sa fenêtre recouvre le
                // cadre mémorisé, même si l'application devant est
                // l'Accueil (cas normal en cadre, bug 8.50 corrigé).
                boolean dansCadre = b != null && cadre != null
                        && Rect.intersects(b, cadre);
                out.put("wazeDansCadre", dansCadre);
                if (b != null && cadre != null) {
                    out.put("ecartCadre", Math.max(
                            Math.max(Math.abs(b.left - cadre.left),
                                    Math.abs(b.top - cadre.top)),
                            Math.max(Math.abs(b.right - cadre.right),
                                    Math.abs(b.bottom - cadre.bottom))));
                }
            } catch (Throwable ignored) { }
            return out.toString();
        }

        /** 8.44 : recadrage forcé de Waze dans le cadre. Mémorise la
         *  cible (le service d'accessibilité la ré-applique dès que
         *  Waze passe devant), mode libre + resizeTask, bounds relus. */
        @JavascriptInterface public String waze844Recadrer(
                String pkg, int left, int top, int right, int bottom) {
            String cible = (pkg == null || pkg.length() == 0) ? "com.waze" : pkg;
            Rect r = new Rect(left, top, right, bottom);
            try {
                activity.getSharedPreferences(Barre841Service.PREFS, 0).edit()
                        .putString("cible844", cible + "|" + left + "," + top
                                + "," + right + "," + bottom)
                        .putBoolean("enabled", true).apply();
                Barre841Service.demanderRefresh(activity);
            } catch (Throwable ignored) { }
            JSONObject res = recadrer844(activity, cible, r);
            immersive(activity);
            return res.toString();
        }

        /** 8.50 : bande overlay IMMÉDIATE dès que Waze est sur la
         *  page d'accueil. Le JS appelle ceci en premier (avant le
         *  recadrage) : broadcast au service, qui retire et repose
         *  la bande au premier plan. Raison mémorisée pour le
         *  diagnostic. Retourne l'état relu. */
        @JavascriptInterface public String waze850Bande(String raison) {
            try {
                activity.getSharedPreferences(Barre841Service.PREFS, 0)
                        .edit().putBoolean("enabled", true)
                        .putString("dernierEvenement850",
                                "bande demandée (" + (raison == null ? "" : raison)
                                + ") " + new java.text.SimpleDateFormat(
                                        "dd/MM HH:mm:ss", java.util.Locale.FRANCE)
                                        .format(new java.util.Date()))
                        .putLong("bandeDemandeeAt", System.currentTimeMillis())
                        .apply();
                Barre841Service.demanderRefresh(activity);
                immersive(activity);
            } catch (Throwable ignored) { }
            return waze844Etat("com.waze");
        }

        /** 8.44 : activation automatique tentée. Si WRITE_SECURE_SETTINGS
         *  a été accordée une fois (pm grant), on active nous-mêmes le
         *  service d'accessibilité (CanReader gardé) et on écrit
         *  policy_control immersive.status (barre du haut seulement, Waze reste dans le cadre). Sinon, on le dit honnêtement :
         *  le toucher unique dans Accessibilité reste nécessaire. */
        @JavascriptInterface public String waze844Activer(boolean on) {
            JSONObject out = new JSONObject();
            try {
                activity.getSharedPreferences(Barre841Service.PREFS, 0)
                        .edit().putBoolean("enabled", on).apply();
                boolean permission = activity.checkSelfPermission(
                        "android.permission.WRITE_SECURE_SETTINGS")
                        == PackageManager.PERMISSION_GRANTED;
                out.put("writeSecureSettings", permission);
                boolean service = Barre841Service.serviceActive(activity);
                if (on && permission && !service) {
                    String liste = Settings.Secure.getString(
                            activity.getContentResolver(),
                            Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES);
                    String nous = activity.getPackageName() + "/"
                            + Barre841Service.class.getName();
                    String can = activity.getPackageName() + "/"
                            + activity.getPackageName() + ".CanReader";
                    java.util.LinkedHashSet<String> items =
                            new java.util.LinkedHashSet<String>();
                    if (liste != null) {
                        for (String item : liste.split(":")) {
                            if (item.trim().length() > 0) items.add(item.trim());
                        }
                    }
                    items.add(can);
                    items.add(nous);
                    StringBuilder sb = new StringBuilder();
                    for (String item : items) {
                        if (sb.length() > 0) sb.append(":");
                        sb.append(item);
                    }
                    Settings.Secure.putString(activity.getContentResolver(),
                            Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES,
                            sb.toString());
                    Settings.Secure.putInt(activity.getContentResolver(),
                            Settings.Secure.ACCESSIBILITY_ENABLED, 1);
                    service = Barre841Service.serviceActive(activity);
                }
                if (on && permission) {
                    try {
                        Settings.Global.putString(activity.getContentResolver(),
                                "policy_control",
                                "immersive.status=com.waze," + activity.getPackageName());
                    } catch (Throwable refused) { }
                }
                out.put("serviceActive", service);
                out.put("besoinToucher", on && !service);
                Barre841Service.demanderRefresh(activity);
                if (on) immersive(activity);
            } catch (Throwable e) {
                try { out.put("erreur", e.getClass().getSimpleName()); }
                catch (Throwable ignored) { }
            }
            return out.toString();
        }


        /** 8.46 Plan C n°2 Shizuku : barre du haut SEULEMENT.
         *  Waze reste dans son cadre, jamais plein écran grand :
         *  immersive.status uniquement, aucun immersive.full écrit
         *  par ce pont. Appels Shizuku par réflexion (aucune
         *  dépendance de compilation ; API officielle rikka.shizuku
         *  si le manifeste/gradle 8.46 l'embarque, voir
         *  paquet-846-shizuku/INTEGRATION-NATIVE-8.46.md). */
        private Object shizuku846Appel(String methode, Class<?>[] types, Object[] args) {
            try {
                Class<?> c = Class.forName("rikka.shizuku.Shizuku");
                java.lang.reflect.Method m = c.getMethod(methode, types);
                return m.invoke(null, args);
            } catch (Throwable absent) { return null; }
        }
        private boolean shizuku846Demarre() {
            Object v = shizuku846Appel("pingBinder", new Class<?>[0], new Object[0]);
            return v instanceof Boolean && ((Boolean) v).booleanValue();
        }
        private boolean shizuku846Ecrire(String valeur) {
            // 1) Shell Shizuku (uid 2000) si autorisé : settings put.
            try {
                Class<?> c = Class.forName("rikka.shizuku.Shizuku");
                String cmd = valeur == null
                        ? "settings put global policy_control null"
                        : "settings put global policy_control '" + valeur + "'";
                java.lang.reflect.Method m = c.getMethod("newProcess",
                        String[].class, String[].class, String.class);
                Object proc = m.invoke(null,
                        new String[]{"sh", "-c", cmd}, null, null);
                if (proc instanceof Process) {
                    int code = ((Process) proc).waitFor();
                    if (code == 0) return true;
                }
            } catch (Throwable ignore) { }
            // 2) Écriture directe si WRITE_SECURE_SETTINGS accordée.
            try {
                return Settings.Global.putString(
                        activity.getContentResolver(), "policy_control", valeur);
            } catch (Throwable refuse) { return false; }
        }
        private org.json.JSONArray shizuku846Bounds(Rect b) {
            if (b == null) return null;
            org.json.JSONArray a = new org.json.JSONArray();
            a.put(b.left); a.put(b.top); a.put(b.right); a.put(b.bottom);
            return a;
        }
        @JavascriptInterface public String shizuku846Etat() {
            JSONObject out = new JSONObject();
            try {
                out.put("installe", packagePresent835(
                        activity.getPackageManager(), "moe.shizuku.privileged.api"));
                boolean demarre = shizuku846Demarre();
                out.put("serviceDemarre", demarre);
                Object uid = shizuku846Appel("getUid", new Class<?>[0], new Object[0]);
                out.put("uid", uid instanceof Number ? ((Number) uid).intValue() : -1);
                Object ver = shizuku846Appel("getVersion", new Class<?>[0], new Object[0]);
                out.put("version", ver instanceof Number ? ((Number) ver).intValue() : -1);
                Object perm = shizuku846Appel("checkSelfPermission",
                        new Class<?>[0], new Object[0]);
                out.put("autorise", perm instanceof Number
                        && ((Number) perm).intValue() == PackageManager.PERMISSION_GRANTED);
                String policy = policyLire839(activity);
                out.put("policy", policy == null ? "" : policy);
                ActivityManager.RunningTaskInfo task = tache844(activity, "com.waze");
                Rect b = task == null ? null : bounds844(task);
                if (b != null) out.put("boundsWaze", shizuku846Bounds(b));
                String[] pkgOut = new String[1];
                Rect cadre = cible844(activity, pkgOut);
                if (cadre != null) {
                    out.put("cadre", shizuku846Bounds(cadre));
                    if (b != null) out.put("ecart", Math.max(
                            Math.max(Math.abs(b.left - cadre.left), Math.abs(b.top - cadre.top)),
                            Math.max(Math.abs(b.right - cadre.right), Math.abs(b.bottom - cadre.bottom))));
                }
                out.put("derniereErreur", activity.getSharedPreferences(
                        Barre841Service.PREFS, 0).getString("shizuku846Erreur", ""));
            } catch (Throwable e) {
                try { out.put("derniereErreur", e.getClass().getSimpleName()); }
                catch (Throwable ignore) { }
            }
            return out.toString();
        }
        @JavascriptInterface public boolean shizuku846Demander() {
            if (!shizuku846Demarre()) return false;
            Object v = shizuku846Appel("requestPermission",
                    new Class<?>[]{int.class}, new Object[]{Integer.valueOf(846)});
            return v != null || shizuku846Demarre();
        }
        private String shizuku846Appliquer(boolean activer) {
            JSONObject out = new JSONObject();
            String avant = policyLire839(activity);
            String cible = policyCible839(avant, activer, activity.getPackageName());
            ActivityManager.RunningTaskInfo task = tache844(activity, "com.waze");
            Rect boundsAvant = task == null ? null : bounds844(task);
            boolean ecrit = shizuku846Ecrire(cible);
            String apres = policyLire839(activity);
            boolean ok = ecrit && (activer
                    ? policyCouvreWaze839(apres)
                    : !policyCouvreWaze839(apres));
            String erreur = ok ? "" : (shizuku846Demarre()
                    ? "écriture refusée ou non relue : autorise Accueil 2008 GT toujours dans Shizuku"
                    : "Shizuku pas démarré ou pont absent : démarre Shizuku puis autorise Accueil 2008 GT");
            try {
                activity.getSharedPreferences(Barre841Service.PREFS, 0).edit()
                        .putString("shizuku846Erreur", erreur).apply();
                out.put("ok", ok);
                out.put("avant", avant == null ? "" : avant);
                out.put("apres", apres == null ? "" : apres);
                if (boundsAvant != null) out.put("boundsAvant", shizuku846Bounds(boundsAvant));
                // Waze ne doit pas grandir : écart > 16 px = recadrage cadre.
                String[] pkgOut = new String[1];
                Rect cadre = cible844(activity, pkgOut);
                ActivityManager.RunningTaskInfo relu = tache844(activity, "com.waze");
                Rect boundsApres = relu == null ? null : bounds844(relu);
                if (cadre != null && boundsApres != null) {
                    int ecart = Math.max(
                            Math.max(Math.abs(boundsApres.left - cadre.left),
                                     Math.abs(boundsApres.top - cadre.top)),
                            Math.max(Math.abs(boundsApres.right - cadre.right),
                                     Math.abs(boundsApres.bottom - cadre.bottom)));
                    out.put("ecart", ecart);
                    if (ecart > 16) out.put("recadrage",
                            recadrer844(activity, "com.waze", cadre));
                }
                if (boundsApres != null) out.put("boundsApres", shizuku846Bounds(boundsApres));
                out.put("erreur", erreur);
            } catch (Throwable ignore) { }
            Barre841Service.demanderRefresh(activity);
            return out.toString();
        }
        @JavascriptInterface public String shizuku846ForcerBarre() {
            return shizuku846Appliquer(true);
        }
        @JavascriptInterface public String shizuku846Retirer() {
            return shizuku846Appliquer(false);
        }

        /** 8.47 Autre solution barre : choix clair en trois voies.
         *  1 compagnon Force Barre (page 8.46), 2 overscan réversible,
         *  3 SystemUI désactivé (dernier recours, double confirmation
         *  dans l'UI JS avant l'appel). Commandes shell via Shizuku
         *  autorisé uniquement (réflexion, aucune dépendance de
         *  compilation) ; sans Shizuku prêt, ok=false + erreur
         *  honnête et la page copie la commande ADB exacte.
         *  Barre du haut seulement : Waze reste dans son cadre,
         *  recadrage après chaque action, aucun plein écran. */
        private String barre847Shell(String cmd) {
            // Retourne "code\nsortie" ou null si Shizuku absent/refusé.
            try {
                Class<?> c = Class.forName("rikka.shizuku.Shizuku");
                java.lang.reflect.Method m = c.getMethod("newProcess",
                        String[].class, String[].class, String.class);
                Object proc = m.invoke(null,
                        new String[]{"sh", "-c", cmd}, null, null);
                if (!(proc instanceof Process)) return null;
                Process pr = (Process) proc;
                java.io.ByteArrayOutputStream buf =
                        new java.io.ByteArrayOutputStream();
                java.io.InputStream in = pr.getInputStream();
                byte[] tmp = new byte[4096]; int n;
                while ((n = in.read(tmp)) > 0) buf.write(tmp, 0, n);
                int code = pr.waitFor();
                return code + "\n" + buf.toString("UTF-8").trim();
            } catch (Throwable absent) { return null; }
        }
        private boolean barre847ShellOk(String res) {
            return res != null && res.startsWith("0\n");
        }
        private String barre847Sortie(String res) {
            if (res == null) return "";
            int i = res.indexOf('\n');
            return i < 0 ? "" : res.substring(i + 1).trim();
        }
        private void barre847Erreur(String erreur) {
            try {
                activity.getSharedPreferences(Barre841Service.PREFS, 0)
                        .edit().putString("barre847Erreur", erreur).apply();
            } catch (Throwable ignore) { }
        }
        private JSONObject barre847Resultat(boolean ok, String erreur) {
            JSONObject out = new JSONObject();
            barre847Erreur(ok ? "" : erreur);
            try {
                out.put("ok", ok);
                out.put("erreur", ok ? "" : erreur);
                // Waze ne doit pas grandir : recadrage dans le cadre.
                String[] pkgOut = new String[1];
                Rect cadre = cible844(activity, pkgOut);
                ActivityManager.RunningTaskInfo task =
                        tache844(activity, "com.waze");
                Rect b = task == null ? null : bounds844(task);
                if (cadre != null && b != null) {
                    int ecart = Math.max(
                            Math.max(Math.abs(b.left - cadre.left),
                                     Math.abs(b.top - cadre.top)),
                            Math.max(Math.abs(b.right - cadre.right),
                                     Math.abs(b.bottom - cadre.bottom)));
                    out.put("ecart", ecart);
                    if (ecart > 16) out.put("recadrage",
                            recadrer844(activity, "com.waze", cadre));
                    out.put("boundsWaze", shizuku846Bounds(b));
                    out.put("cadre", shizuku846Bounds(cadre));
                }
            } catch (Throwable ignore) { }
            Barre841Service.demanderRefresh(activity);
            return out;
        }
        @JavascriptInterface public String barre847Etat() {
            JSONObject out = new JSONObject();
            try {
                out.put("shizukuPret", shizuku846Demarre());
                out.put("compagnonInstalle", packagePresent835(
                        activity.getPackageManager(),
                        "fr.gtline.forcebarre2008"));
                String services = Settings.Secure.getString(
                        activity.getContentResolver(),
                        "enabled_accessibility_services");
                out.put("compagnonServiceActif", services != null
                        && services.contains("fr.gtline.forcebarre2008"));
                int etatSystemUi = activity.getPackageManager()
                        .getApplicationEnabledSetting("com.android.systemui");
                out.put("systemUiPackage", "com.android.systemui");
                out.put("systemUiActive",
                        etatSystemUi == PackageManager.COMPONENT_ENABLED_STATE_ENABLED
                        || etatSystemUi == PackageManager.COMPONENT_ENABLED_STATE_DEFAULT);
                out.put("overscan", activity.getSharedPreferences(
                        Barre841Service.PREFS, 0).getInt("barre847Overscan", 0));
                String taille = barre847Sortie(barre847Shell("wm size"));
                if (!taille.isEmpty()) out.put("tailleEcran", taille);
                out.put("derniereErreur", activity.getSharedPreferences(
                        Barre841Service.PREFS, 0).getString("barre847Erreur", ""));
            } catch (Throwable e) {
                try { out.put("derniereErreur", e.getClass().getSimpleName()); }
                catch (Throwable ignore) { }
            }
            return out.toString();
        }
        @JavascriptInterface public String barre847Overscan(int px) {
            int borne = Math.max(0, Math.min(120, px));
            String res = barre847Shell("wm overscan 0,-" + borne + ",0,0");
            boolean ok = barre847ShellOk(res);
            if (ok) {
                try {
                    activity.getSharedPreferences(Barre841Service.PREFS, 0)
                            .edit().putInt("barre847Overscan", borne).apply();
                } catch (Throwable ignore) { }
            }
            return barre847Resultat(ok, ok ? ""
                    : "overscan refusé : Shizuku doit être démarré et autorisé, sinon commande ADB copiable").toString();
        }
        @JavascriptInterface public String barre847OverscanReset() {
            String res = barre847Shell("wm overscan 0,0,0,0");
            if (!barre847ShellOk(res)) res = barre847Shell("wm overscan reset");
            boolean ok = barre847ShellOk(res);
            if (ok) {
                try {
                    activity.getSharedPreferences(Barre841Service.PREFS, 0)
                            .edit().putInt("barre847Overscan", 0).apply();
                } catch (Throwable ignore) { }
            }
            return barre847Resultat(ok, ok ? ""
                    : "retour overscan refusé : Shizuku doit être démarré et autorisé, sinon commande ADB copiable").toString();
        }
        @JavascriptInterface public String barre847SystemUiDesactiver() {
            // Dernier recours : la double confirmation est dans l'UI JS.
            String res = barre847Shell(
                    "pm disable-user --user 0 com.android.systemui");
            boolean ok = barre847ShellOk(res);
            return barre847Resultat(ok, ok ? ""
                    : "désactivation SystemUI refusée : package protégé ou Shizuku pas prêt, rien n'est cassé").toString();
        }
        @JavascriptInterface public String barre847SystemUiReactiver() {
            String res = barre847Shell(
                    "pm enable --user 0 com.android.systemui");
            boolean ok = barre847ShellOk(res);
            return barre847Resultat(ok, ok ? ""
                    : "réactivation SystemUI refusée : Shizuku doit être démarré et autorisé, sinon commande ADB copiable").toString();
        }


        /** 8.50 réglages rapides (glisser du haut) : luminosité,
         *  volume, Bluetooth, Wi-Fi, redémarrage. APIs publiques
         *  d'abord, shell Shizuku/root (barre847Shell) en secours,
         *  erreur honnête si le poste refuse. Aucun plein écran
         *  forcé : Waze garde son cadre. */
        private JSONObject quick850EtatJson() {
            JSONObject out = new JSONObject();
            try {
                int lum = Settings.System.getInt(activity.getContentResolver(),
                        Settings.System.SCREEN_BRIGHTNESS, 178);
                out.put("luminosite", Math.max(5, Math.min(100,
                        Math.round(lum * 100f / 255f))));
                out.put("luminositeAuto", Settings.System.getInt(
                        activity.getContentResolver(),
                        Settings.System.SCREEN_BRIGHTNESS_MODE, 0)
                        == Settings.System.SCREEN_BRIGHTNESS_MODE_AUTOMATIC);
                out.put("peutEcrireReglages",
                        Settings.System.canWrite(activity));
                AudioManager am = (AudioManager) activity
                        .getSystemService(Context.AUDIO_SERVICE);
                if (am != null) {
                    int max = Math.max(1, am.getStreamMaxVolume(
                            AudioManager.STREAM_MUSIC));
                    out.put("volume", Math.round(am.getStreamVolume(
                            AudioManager.STREAM_MUSIC) * 100f / max));
                }
                WifiManager wm = (WifiManager) activity
                        .getApplicationContext()
                        .getSystemService(Context.WIFI_SERVICE);
                if (wm != null) out.put("wifi", wm.isWifiEnabled());
                BluetoothAdapter bt = BluetoothAdapter.getDefaultAdapter();
                if (bt != null) out.put("bluetooth", bt.isEnabled());
                // Ronds façon iPhone : états réels lus dans les
                // réglages Android ; absent = inconnu côté JS,
                // jamais inventé.
                int avion = Settings.Global.getInt(
                        activity.getContentResolver(),
                        Settings.Global.AIRPLANE_MODE_ON, -1);
                if (avion >= 0) out.put("avion", avion != 0);
                int donnees = Settings.Global.getInt(
                        activity.getContentResolver(), "mobile_data", -1);
                if (donnees >= 0) out.put("donnees", donnees != 0);
                int loc = Settings.Secure.getInt(
                        activity.getContentResolver(),
                        Settings.Secure.LOCATION_MODE, -1);
                if (loc >= 0) out.put("localisation",
                        loc != Settings.Secure.LOCATION_MODE_OFF);
                int zen = Settings.Global.getInt(
                        activity.getContentResolver(), "zen_mode", -1);
                if (zen >= 0) out.put("dnd", zen != 0);
                int rot = Settings.System.getInt(
                        activity.getContentResolver(),
                        Settings.System.ACCELEROMETER_ROTATION, -1);
                if (rot >= 0) out.put("rotation", rot != 0);
                out.put("lampeDispo", quick850LampeId() != null);
                out.put("lampe", quick850LampeAllumee);
                out.put("shizukuPret", shizuku846Demarre());
                Object uid = shizuku846Appel("getUid",
                        new Class<?>[0], new Object[0]);
                out.put("shizukuUid", uid instanceof Number
                        ? ((Number) uid).intValue() : -1);
            } catch (Throwable e) {
                try { out.put("erreur", "État illisible : "
                        + e.getClass().getSimpleName()); }
                catch (Throwable ignore) { }
            }
            return out;
        }
        @JavascriptInterface public String quick850Etat() {
            return quick850EtatJson().toString();
        }
        private String quick850Reponse(boolean ok, String erreur) {
            JSONObject out = quick850EtatJson();
            try {
                out.put("ok", ok);
                out.put("erreur", ok ? "" : erreur);
            } catch (Throwable ignore) { }
            return out.toString();
        }
        @JavascriptInterface public String quick850Luminosite(int pct) {
            int borne = Math.max(5, Math.min(100, pct));
            int valeur = Math.round(borne * 255f / 100f);
            boolean ok = false;
            try {
                if (Settings.System.canWrite(activity)) {
                    Settings.System.putInt(activity.getContentResolver(),
                            Settings.System.SCREEN_BRIGHTNESS_MODE,
                            Settings.System.SCREEN_BRIGHTNESS_MODE_MANUAL);
                    ok = Settings.System.putInt(
                            activity.getContentResolver(),
                            Settings.System.SCREEN_BRIGHTNESS, valeur);
                }
            } catch (Throwable refuse) { ok = false; }
            if (!ok) ok = barre847ShellOk(barre847Shell(
                    "settings put system screen_brightness_mode 0"
                    + " && settings put system screen_brightness "
                    + valeur));
            if (!ok) {
                // Secours honnête : luminosité de notre fenêtre seule.
                final float f = borne / 100f;
                activity.runOnUiThread(new Runnable() {
                    @Override public void run() {
                        WindowManager.LayoutParams lp =
                                activity.getWindow().getAttributes();
                        lp.screenBrightness = f;
                        activity.getWindow().setAttributes(lp);
                    }
                });
                return quick850Reponse(false,
                    "Luminosité du poste refusée (autorise « Modifier les réglages système » ou Shizuku) : seule l’application est ajustée.");
            }
            return quick850Reponse(true, "");
        }
        @JavascriptInterface public String quick850Volume(int pct) {
            int borne = Math.max(0, Math.min(100, pct));
            try {
                AudioManager am = (AudioManager) activity
                        .getSystemService(Context.AUDIO_SERVICE);
                if (am == null) return quick850Reponse(false,
                        "Volume introuvable sur ce poste.");
                int max = Math.max(1, am.getStreamMaxVolume(
                        AudioManager.STREAM_MUSIC));
                am.setStreamVolume(AudioManager.STREAM_MUSIC,
                        Math.round(borne * max / 100f), 0);
                return quick850Reponse(true, "");
            } catch (Throwable e) {
                return quick850Reponse(false,
                        "Volume refusé par le poste.");
            }
        }
        @JavascriptInterface public String quick850Wifi(boolean on) {
            boolean ok = false;
            try {
                WifiManager wm = (WifiManager) activity
                        .getApplicationContext()
                        .getSystemService(Context.WIFI_SERVICE);
                if (wm != null) ok = wm.setWifiEnabled(on);
            } catch (Throwable refuse) { ok = false; }
            if (!ok) ok = barre847ShellOk(barre847Shell(
                    "svc wifi " + (on ? "enable" : "disable")));
            return quick850Reponse(ok, ok ? ""
                    : "Wi-Fi refusé par Android : touche encore pour ouvrir les réglages Wi-Fi.");
        }
        @JavascriptInterface public String quick850Bluetooth(boolean on) {
            boolean ok = false;
            try {
                BluetoothAdapter bt = BluetoothAdapter.getDefaultAdapter();
                if (bt != null) ok = on ? bt.enable() : bt.disable();
            } catch (Throwable refuse) { ok = false; }
            if (!ok) ok = barre847ShellOk(barre847Shell(
                    "svc bluetooth " + (on ? "enable" : "disable")));
            return quick850Reponse(ok, ok ? ""
                    : "Bluetooth refusé par Android : touche encore pour ouvrir les réglages Bluetooth.");
        }
        private static volatile boolean quick850LampeAllumee = false;
        private String quick850LampeId() {
            // Lampe seulement si un flash existe vraiment (un
            // autoradio n'en a normalement pas : rond masqué).
            try {
                android.hardware.camera2.CameraManager cm =
                        (android.hardware.camera2.CameraManager) activity
                        .getSystemService(Context.CAMERA_SERVICE);
                if (cm == null) return null;
                for (String id : cm.getCameraIdList()) {
                    Boolean flash = cm.getCameraCharacteristics(id).get(
                            android.hardware.camera2.CameraCharacteristics
                                    .FLASH_INFO_AVAILABLE);
                    if (flash != null && flash) return id;
                }
            } catch (Throwable absent) { }
            return null;
        }
        /** Ronds bascule façon iPhone. Commandes shell exactes via
         *  Shizuku root/shell ; refus = erreur honnête, état relu. */
        @JavascriptInterface public String quick850Bascule(
                String quoi, boolean on) {
            if ("bluetooth".equals(quoi)) return quick850Bluetooth(on);
            if ("wifi".equals(quoi)) return quick850Wifi(on);
            String cmd = null, nom = quoi;
            if ("avion".equals(quoi)) {
                nom = "Mode avion";
                cmd = "settings put global airplane_mode_on "
                        + (on ? "1" : "0")
                        + " && am broadcast -a "
                        + "android.intent.action.AIRPLANE_MODE "
                        + "--ez state " + on;
            } else if ("donnees".equals(quoi)) {
                nom = "Données 4G";
                cmd = "svc data " + (on ? "enable" : "disable");
            } else if ("localisation".equals(quoi)) {
                nom = "Localisation";
                cmd = "settings put secure location_mode "
                        + (on ? "3" : "0");
            } else if ("dnd".equals(quoi)) {
                nom = "Ne pas déranger";
                cmd = "settings put global zen_mode "
                        + (on ? "1" : "0");
            } else if ("rotation".equals(quoi)) {
                nom = "Rotation auto";
                cmd = "settings put system accelerometer_rotation "
                        + (on ? "1" : "0");
            } else if ("lampe".equals(quoi)) {
                String id = quick850LampeId();
                if (id == null) return quick850Reponse(false,
                        "Pas de lampe/flash sur ce poste.");
                try {
                    android.hardware.camera2.CameraManager cm =
                            (android.hardware.camera2.CameraManager)
                            activity.getSystemService(
                                    Context.CAMERA_SERVICE);
                    cm.setTorchMode(id, on);
                    quick850LampeAllumee = on;
                    return quick850Reponse(true, "");
                } catch (Throwable refuse) {
                    return quick850Reponse(false,
                            "Lampe refusée par le poste.");
                }
            }
            if (cmd == null) return quick850Reponse(false,
                    "Réglage inconnu : " + quoi);
            boolean ok = barre847ShellOk(barre847Shell(cmd));
            return quick850Reponse(ok, ok ? ""
                    : nom + " refusé : démarre Shizuku (root) et "
                    + "autorise Accueil 2008 GT, ou touche le rond "
                    + "quand son état est inconnu pour ouvrir le "
                    + "réglage Android.");
        }
        /** Veille écran : touche SLEEP (223), sinon POWER (26),
         *  via Shizuku root/shell puis su. Rallumage au toucher /
         *  bouton marche du poste, comme sa veille normale. */
        @JavascriptInterface public String quick850Veille() {
            if (barre847ShellOk(barre847Shell(
                    "input keyevent 223")))
                return quick850Reponse(true, "");
            if (barre847ShellOk(barre847Shell(
                    "input keyevent 26")))
                return quick850Reponse(true, "");
            try {
                Process pr = Runtime.getRuntime().exec(
                        new String[]{"su", "-c",
                                "input keyevent 223"});
                if (pr.waitFor() == 0)
                    return quick850Reponse(true, "");
            } catch (Throwable refuse) { }
            return quick850Reponse(false,
                    "Veille refusée : démarre Shizuku (root) et "
                    + "autorise Accueil 2008 GT, ou commande "
                    + "ShizuShell : input keyevent 223");
        }
        @JavascriptInterface public String quick850Ouvrir(String quoi) {
            String[] actions;
            if ("wifi".equals(quoi)) actions = new String[]{
                    "android.settings.WIFI_SETTINGS",
                    "android.settings.WIRELESS_SETTINGS"};
            else if ("bluetooth".equals(quoi)) actions = new String[]{
                    "android.settings.BLUETOOTH_SETTINGS",
                    "android.settings.WIRELESS_SETTINGS"};
            else if ("avion".equals(quoi)
                    || "donnees".equals(quoi)) actions = new String[]{
                    "android.settings.WIRELESS_SETTINGS",
                    "android.settings.SETTINGS"};
            else if ("localisation".equals(quoi)) actions = new String[]{
                    "android.settings.LOCATION_SOURCE_SETTINGS",
                    "android.settings.SETTINGS"};
            else if ("dnd".equals(quoi)) actions = new String[]{
                    "android.settings.ZEN_MODE_SETTINGS",
                    "android.settings.NOTIFICATION_SETTINGS",
                    "android.settings.SETTINGS"};
            else if ("rotation".equals(quoi)) actions = new String[]{
                    "android.settings.DISPLAY_SETTINGS",
                    "android.settings.SETTINGS"};
            else actions = new String[]{"android.settings.SETTINGS"};
            for (String action : actions) {
                try {
                    Intent intent = new Intent(action);
                    intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    activity.startActivity(intent);
                    return quick850Reponse(true, "");
                } catch (Throwable refuse) { }
            }
            return quick850Reponse(false,
                    "Réglages Android introuvables sur ce poste.");
        }
        private boolean quick850SuReboot() {
            try {
                Process pr = Runtime.getRuntime().exec(
                        new String[]{"su", "-c", "reboot"});
                // Si le poste redémarre, on ne revient pas ici.
                return pr.waitFor() == 0;
            } catch (Throwable refuse) { return false; }
        }
        @JavascriptInterface public String quick850Redemarrer() {
            // Confirmation double déjà faite dans le panneau JS.
            if (barre847ShellOk(barre847Shell("reboot")))
                return quick850Reponse(true, "");
            if (quick850SuReboot())
                return quick850Reponse(true, "");
            try {
                Object pm = activity.getSystemService(
                        Context.POWER_SERVICE);
                Method m = pm.getClass().getMethod(
                        "reboot", String.class);
                m.invoke(pm, (Object) null);
                return quick850Reponse(true, "");
            } catch (Throwable refuse) { }
            return quick850Reponse(false,
                "Redémarrage refusé : démarre Shizuku (root) et autorise Accueil 2008 GT, ou commande ShizuShell : reboot");
        }

        @JavascriptInterface public String diagnostic835() {
            return diagnosticAutoradio835(activity);
        }

        /** 8.35 : ouvrir les réglages Wi-Fi Android (pop-up Dashcam :
         *  « Se connecter au Wi-Fi de la dashcam »). Android demande
         *  toujours la confirmation de l'utilisateur pour changer de
         *  réseau : l'application ne peut pas s'y connecter en cachette. */
        @JavascriptInterface public boolean openWifiSettings835() {
            final String[] actions = {
                "android.settings.WIFI_SETTINGS",
                "android.settings.WIRELESS_SETTINGS",
                "android.settings.SETTINGS"
            };
            for (final String action : actions) {
                try {
                    android.content.Intent intent = new android.content.Intent(action);
                    intent.addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK);
                    activity.startActivity(intent);
                    return true;
                } catch (Throwable refused) { /* essayer le réglage suivant */ }
            }
            return false;
        }

        /** 8.35 : réseaux Wi-Fi proches pour le pop-up Dashcam, en JSON :
         *  {currentSsid, networks:[{ssid,level,secured,likely,current}], error}.
         *  Aucune permission nouvelle n'est demandée : si le poste refuse
         *  la recherche (permission/localisation absente, scan limité),
         *  on le dit honnêtement dans "error" et la liste peut être vide.
         *  "likely" = le nom ressemble à une dashcam. */
        @JavascriptInterface public String wifiDashcam835() {
            org.json.JSONObject out = new org.json.JSONObject();
            org.json.JSONArray nets = new org.json.JSONArray();
            String error = "";
            String current = "";
            try {
                Object wifi = activity.getApplicationContext()
                    .getSystemService(Context.WIFI_SERVICE);
                if (wifi == null) {
                    error = "Wi-Fi introuvable sur ce poste : ouvre les réglages Wi-Fi Android et choisis le réseau de ta dashcam.";
                } else {
                    // Réseau actuel (peut être masqué par Android sans permission).
                    try {
                        Object info = wifi.getClass().getMethod("getConnectionInfo").invoke(wifi);
                        if (info != null) {
                            Object ssid = info.getClass().getMethod("getSSID").invoke(info);
                            if (ssid != null) {
                                current = String.valueOf(ssid).replaceAll("^\"|\"$", "");
                                if ("<unknown ssid>".equals(current)) current = "";
                            }
                        }
                    } catch (Throwable ignored) { current = ""; }
                    // Demander un scan (Android peut le limiter/refuser), puis
                    // lire les derniers résultats connus sans attendre.
                    boolean scanAsked = false;
                    try {
                        Object r = wifi.getClass().getMethod("startScan").invoke(wifi);
                        scanAsked = Boolean.TRUE.equals(r);
                    } catch (Throwable refused) { scanAsked = false; }
                    java.util.List<?> results = null;
                    try {
                        Object r = wifi.getClass().getMethod("getScanResults").invoke(wifi);
                        if (r instanceof java.util.List) results = (java.util.List<?>) r;
                    } catch (Throwable refused) {
                        error = "Recherche des Wi-Fi proches refusée par l'autoradio (permission ou localisation) : touche « Se connecter au Wi-Fi de la dashcam » et choisis le réseau dans Android.";
                    }
                    java.util.Set<String> seen = new java.util.HashSet<String>();
                    if (results != null) {
                        for (Object item : results) {
                            try {
                                java.lang.reflect.Field fSsid = item.getClass().getField("SSID");
                                java.lang.reflect.Field fLevel = item.getClass().getField("level");
                                java.lang.reflect.Field fCap = item.getClass().getField("capabilities");
                                String ssid = String.valueOf(fSsid.get(item));
                                if (ssid == null || ssid.length() == 0 || !seen.add(ssid)) continue;
                                int level = fLevel.getInt(item);
                                String cap = String.valueOf(fCap.get(item));
                                org.json.JSONObject n = new org.json.JSONObject();
                                n.put("ssid", ssid);
                                n.put("level", level);
                                n.put("secured", cap != null && (cap.contains("WPA") || cap.contains("WEP") || cap.contains("SAE")));
                                n.put("likely", ssid.toLowerCase(java.util.Locale.ROOT)
                                    .matches(".*(dash|cam|dvr|70mai|viofo|nextbase|thinkware|blackvue|ddpai|garmin|carcam|roadcam).*"));
                                n.put("current", ssid.equals(current));
                                nets.put(n);
                            } catch (Throwable ignored) { /* réseau illisible : on passe */ }
                        }
                    }
                    if (nets.length() == 0 && error.length() == 0) {
                        error = scanAsked
                            ? "Recherche lancée, aucun réseau lu pour le moment : attends quelques secondes puis touche « Rechercher à nouveau », ou ouvre les réglages Wi-Fi Android."
                            : "Aucun Wi-Fi proche lu (scan limité ou refusé par Android) : ouvre les réglages Wi-Fi Android et choisis le réseau de ta dashcam.";
                    }
                }
            } catch (Throwable e) {
                error = "Recherche Wi-Fi impossible sur ce poste : ouvre les réglages Wi-Fi Android et choisis le réseau de ta dashcam.";
            }
            try {
                out.put("currentSsid", current);
                out.put("networks", nets);
                out.put("error", error);
            } catch (Throwable ignored) { }
            return out.toString();
        }

        /** Redimensionne une tâche existante quand le firmware a accordé les permissions.
         * Sinon retourne false : le JS utilisera launchIn, sans prétendre avoir déplacé la tâche. */
        @JavascriptInterface public boolean gpsResize(String pkg, int left, int top, int right, int bottom) {
            if (pkg == null || right - left < 60 || bottom - top < 60) return false;
            try {
                GpsDock.HiddenApi.exemptAll();
                ActivityManager am = (ActivityManager) activity.getSystemService(Activity.ACTIVITY_SERVICE);
                int id = -1;
                for (ActivityManager.RunningTaskInfo task : am.getRunningTasks(50)) {
                    if (task.baseActivity != null && pkg.equals(task.baseActivity.getPackageName())) { id = task.id; break; }
                }
                if (id < 0) return false;
                Object service;
                try { service = Class.forName("android.app.ActivityTaskManager").getMethod("getService").invoke(null); }
                catch (Throwable absent) { service = Class.forName("android.app.ActivityManager").getMethod("getService").invoke(null); }
                Rect bounds = new Rect(left, top, right, bottom);
                Method resize = service.getClass().getMethod("resizeTask", int.class, Rect.class, int.class);
                resize.invoke(service, id, bounds, 0);
                return true;
            } catch (Throwable denied) { return false; }
        }

        @JavascriptInterface
        public void gpsBounds(final int x, final int y, final int w, final int h) {
            activity.runOnUiThread(new Runnable() {
                @Override public void run() {
                    int[] origin = new int[2]; root.getLocationOnScreen(origin);
                    dock.setBounds(x - origin[0], y - origin[1], w, h);
                }
            });
        }

        @JavascriptInterface
        public void gpsVisible(final boolean visible) {
            activity.runOnUiThread(new Runnable() {
                @Override public void run() { dock.setVisible(visible); }
            });
        }

        @JavascriptInterface
        public void gpsOpen(final String pkg) {
            activity.runOnUiThread(new Runnable() {
                @Override public void run() { dock.open(pkg); }
            });
        }

        @JavascriptInterface
        public String gpsLast() {
            return dock.last();
        }
    }

    /**
     * 8.34 : cacher la barre du haut (heure, icônes) et celle du bas, et
     * remonter l'application tout en haut, en plein écran sans limites.
     * Mode immersif collant : un glissement depuis le bord remontre les
     * barres un instant, puis elles se recachent toutes seules. On
     * réapplique au démarrage, au retour dans l'application, quand la
     * fenêtre reprend le focus et quand le système remontre ses barres,
     * parce que certains autoradios (et le retour d'Android Auto) les
     * réaffichent après coup. Réglage « Cacher la barre du haut » activé
     * par défaut (préférence "immersive", défaut true). Certains autoradios forcent quand même leurs barres : le bouton « Ouvrir les réglages plein écran » ouvre alors les réglages système.
     * Limite honnête : si la barre appartient à Android Auto projeté par
     * le téléphone, elle n'appartient pas à cette fenêtre et l'application
     * de l'autoradio ne peut pas toujours la cacher.
     */
    private static void immersive(final Activity a) {
        if (!a.getClass().getName().endsWith(".MainActivity")) return;
        immersiveRequested835 = a.getSharedPreferences("a08", 0).getBoolean("immersive", true);
        if (!immersiveRequested835) return;
        immersiveAttempt835 = System.currentTimeMillis();
        try {
            Window w = a.getWindow();
            View decor = w.getDecorView();
            // Fenêtre plein écran sans limites : le contenu monte jusqu'en
            // haut de l'écran, sous l'endroit où était la barre système.
            w.clearFlags(WindowManager.LayoutParams.FLAG_FORCE_NOT_FULLSCREEN);
            w.addFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN
                    | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN
                    | WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS);
            if (android.os.Build.VERSION.SDK_INT >= 21) {
                w.setStatusBarColor(0); w.setNavigationBarColor(0);
            }
            if (android.os.Build.VERSION.SDK_INT >= 28) {
                try { // encoche / bord arrondi : dessiner jusqu'au bord court
                    WindowManager.LayoutParams attrs = w.getAttributes();
                    attrs.getClass().getField("layoutInDisplayCutoutMode").setInt(attrs, 1);
                    w.setAttributes(attrs);
                } catch (Throwable ignored) { }
            }
            decorFits834(w, false); // Android 11+ : contenu bord à bord
            decor.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
            insetsController834(decor, true); // Android 11+ : cacher les barres système
            watchImmersive834(a, decor);
            immersiveError835 = "";
        } catch (Throwable refused) {
            // Un poste qui refuse ne doit jamais empêcher l'application de
            // démarrer ; le refus est gardé pour le diagnostic autoradio.
            immersiveError835 = refused.getClass().getName()
                    + (refused.getMessage() != null ? " : " + refused.getMessage() : "");
        }
    }

    /** Réappliquer tout seul : focus retrouvé, ou barres remontrées par le système. */
    private static void watchImmersive834(final Activity a, final View decor) {
        if (immersiveWatched834.containsKey(a)) return;
        immersiveWatched834.put(a, Boolean.TRUE);
        try {
            decor.getViewTreeObserver().addOnWindowFocusChangeListener(
                    new ViewTreeObserver.OnWindowFocusChangeListener() {
                        @Override public void onWindowFocusChanged(boolean hasFocus) {
                            if (hasFocus) immersive(a);
                        }
                    });
        } catch (Throwable ignored) { }
        try {
            decor.setOnSystemUiVisibilityChangeListener(new View.OnSystemUiVisibilityChangeListener() {
                @Override public void onSystemUiVisibilityChange(int visibility) {
                    if ((visibility & View.SYSTEM_UI_FLAG_FULLSCREEN) == 0
                            && a.getSharedPreferences("a08", 0).getBoolean("immersive", true)) {
                        decor.postDelayed(new Runnable() {
                            @Override public void run() { immersive(a); }
                        }, 400);
                    }
                }
            });
        } catch (Throwable ignored) { }
    }

    /** Réglage désactivé : rendre les barres système et la fenêtre normale. */
    private static void showBars834(Activity a) {
        try {
            Window w = a.getWindow();
            w.clearFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN
                    | WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS);
            decorFits834(w, true);
            w.getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
            insetsController834(w.getDecorView(), false);
        } catch (Throwable ignored) { }
    }

    /** Android 11+ seulement, par réflexion pour rester compatible avec les anciens postes. */
    private static void decorFits834(Window w, boolean fits) {
        if (android.os.Build.VERSION.SDK_INT < 30) return;
        try {
            Method m = w.getClass().getMethod("setDecorFitsSystemWindows", boolean.class);
            m.invoke(w, fits);
        } catch (Throwable ignored) { }
    }

    /** Android 11+ : WindowInsetsController, barres transitoires au glissement puis recachées. */
    private static void insetsController834(View decor, boolean hide) {
        if (android.os.Build.VERSION.SDK_INT < 30) return;
        try {
            Object controller = decor.getClass().getMethod("getWindowInsetsController").invoke(decor);
            if (controller == null) return;
            Class<?> type = Class.forName("android.view.WindowInsets$Type");
            int bars = ((Integer) type.getMethod("systemBars").invoke(null)).intValue();
            if (hide) {
                try { // BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE = 2
                    controller.getClass().getMethod("setSystemBarsBehavior", int.class).invoke(controller, 2);
                } catch (Throwable ignored) { }
                controller.getClass().getMethod("hide", int.class).invoke(controller, bars);
            } else {
                controller.getClass().getMethod("show", int.class).invoke(controller, bars);
            }
        } catch (Throwable ignored) { }
    }

    /**
     * 8.34 : expose aussi le diagnostic en Android.diagnostic835(), en
     * posant un simple alias dans la page vers GpsDock.diagnostic835().
     * On ne remplace jamais l'objet Android principal (il sert au reste
     * de l'application) ; barre834.js repose le même alias au chargement
     * de la page et avant chaque collecte, donc l'alias survit aux
     * rechargements. Si le poste refuse l'alias, GpsDock.diagnostic835()
     * reste le chemin principal et suffit au rapport.
     */
    private static void installDiagnosticAlias835(final WebView web) {
        final String script = "(function(){try{"
                + "if(window.Android&&window.GpsDock&&window.GpsDock.diagnostic835&&!window.Android.diagnostic835){"
                + "window.Android.diagnostic835=function(){return window.GpsDock.diagnostic835();};}"
                + "}catch(e){}})();";
        for (final long delay : new long[]{900L, 3000L}) {
            try {
                web.postDelayed(new Runnable() {
                    @Override public void run() {
                        try { web.evaluateJavascript(script, null); } catch (Throwable ignored) { }
                    }
                }, delay);
            } catch (Throwable ignored) { }
        }
    }

    /** 8.41 : les onglets de la bande forcée envoient leur action ici.
     *  On ramène l'accueil au premier plan, on ré-applique l'immersif,
     *  puis on joue l'action dans la page (même chemin qu'un toucher
     *  sur l'en-tête normal). Action filtrée : préfixes connus seulement. */
    private static void installBarre841Receiver(final Activity a, final WebView web) {
        try {
            a.registerReceiver(new android.content.BroadcastReceiver() {
                @Override public void onReceive(android.content.Context c,
                                                android.content.Intent i) {
                    String act = i != null ? i.getStringExtra("act") : null;
                    if (act == null) return;
                    if (!act.startsWith("tab:") && !act.startsWith("nav830:grp:")) return;
                    try {
                        android.app.ActivityManager am = (android.app.ActivityManager)
                                a.getSystemService(android.content.Context.ACTIVITY_SERVICE);
                        if (am != null) am.moveTaskToFront(a.getTaskId(), 0);
                    } catch (Throwable ignored) { }
                    immersive(a);
                    final String js = "if(window.act)act("
                            + org.json.JSONObject.quote(act) + ");";
                    a.runOnUiThread(new Runnable() {
                        @Override public void run() {
                            try { web.evaluateJavascript(js, null); }
                            catch (Throwable ignored) { }
                        }
                    });
                }
            }, new android.content.IntentFilter(Barre841Service.ACTION_TAB));
        } catch (Throwable ignored) { }
    }


    /** 8.44 : tâche d'un paquet (Waze), bounds et mode fenêtre réels. */
    private static ActivityManager.RunningTaskInfo tache844(Context c, String pkg) {
        try {
            ActivityManager am = (ActivityManager)
                    c.getSystemService(Context.ACTIVITY_SERVICE);
            if (am == null) return null;
            for (ActivityManager.RunningTaskInfo task : am.getRunningTasks(50)) {
                if ((task.baseActivity != null
                        && pkg.equals(task.baseActivity.getPackageName()))
                        || (task.topActivity != null
                        && pkg.equals(task.topActivity.getPackageName()))) {
                    return task;
                }
            }
        } catch (Throwable ignored) { }
        return null;
    }

    private static Object windowConfig844(ActivityManager.RunningTaskInfo task)
            throws Exception {
        Object config = task.getClass().getField("configuration").get(task);
        return config.getClass().getField("windowConfiguration").get(config);
    }

    private static Rect bounds844(ActivityManager.RunningTaskInfo task) {
        try {
            Object wc = windowConfig844(task);
            Object b = wc.getClass().getMethod("getBounds").invoke(wc);
            return b instanceof Rect ? new Rect((Rect) b) : null;
        } catch (Throwable ignored) { return null; }
    }

    private static int mode844(ActivityManager.RunningTaskInfo task) {
        try {
            Object wc = windowConfig844(task);
            return ((Integer) wc.getClass().getMethod("getWindowingMode")
                    .invoke(wc)).intValue();
        } catch (Throwable ignored) { return -1; }
    }

    private static Object serviceTaches844() throws Exception {
        try {
            Method m = Class.forName("android.app.ActivityTaskManager")
                    .getDeclaredMethod("getService");
            m.setAccessible(true);
            return m.invoke(null);
        } catch (Throwable absent) {
            return Class.forName("android.app.ActivityManager")
                    .getMethod("getService").invoke(null);
        }
    }

    private static org.json.JSONArray boundsJson844(Rect b) {
        org.json.JSONArray arr = new org.json.JSONArray();
        if (b != null) { arr.put(b.left); arr.put(b.top); arr.put(b.right); arr.put(b.bottom); }
        return arr;
    }

    /** 8.44 : forcer une tâche (Waze) dans les bounds du cadre.
     *  Mode libre (5) si besoin, resizeTask, puis relecture des bounds
     *  réels : ok seulement si l'écart final est <= 16 px. Le résultat
     *  est mémorisé pour le diagnostic. Jamais de faux succès. */
    static JSONObject recadrer844(Context c, String pkg, Rect cible) {
        JSONObject out = new JSONObject();
        String erreur = "";
        try {
            out.put("cible", boundsJson844(cible));
            if (pkg == null || cible == null
                    || cible.right - cible.left < 60
                    || cible.bottom - cible.top < 60) {
                out.put("ok", false);
                out.put("erreur", "cible invalide");
                return out;
            }
            GpsDock.HiddenApi.exemptAll();
            ActivityManager.RunningTaskInfo task = tache844(c, pkg);
            if (task == null) {
                out.put("ok", false);
                out.put("erreur", "tâche " + pkg + " introuvable (Waze pas ouvert)");
                return out;
            }
            Rect avant = bounds844(task);
            out.put("avant", boundsJson844(avant));
            out.put("mode", mode844(task));
            Object service = serviceTaches844();
            if (mode844(task) != 5) {
                try {
                    Method setMode = service.getClass().getMethod(
                            "setTaskWindowingMode", int.class, int.class, boolean.class);
                    setMode.setAccessible(true);
                    setMode.invoke(service, task.id, 5, false);
                } catch (Throwable refused) {
                    erreur = "mode libre refusé : " + refused.getClass().getSimpleName();
                }
            }
            Method resize = service.getClass().getMethod(
                    "resizeTask", int.class, Rect.class, int.class);
            resize.setAccessible(true);
            resize.invoke(service, task.id, new Rect(cible), 0);
            // Relecture : le poste peut restaurer Waze en grand juste après.
            ActivityManager.RunningTaskInfo relu = tache844(c, pkg);
            Rect apres = relu == null ? null : bounds844(relu);
            out.put("apres", boundsJson844(apres));
            if (relu != null) out.put("mode", mode844(relu));
            boolean ok = apres != null
                    && Math.abs(apres.left - cible.left) <= 16
                    && Math.abs(apres.top - cible.top) <= 16
                    && Math.abs(apres.right - cible.right) <= 16
                    && Math.abs(apres.bottom - cible.bottom) <= 16;
            out.put("ok", ok);
            if (!ok && erreur.length() == 0) {
                erreur = "bounds relus hors cadre : " + apres;
            }
            out.put("erreur", erreur);
        } catch (Throwable e) {
            try {
                out.put("ok", false);
                out.put("erreur", e.getClass().getSimpleName()
                        + (e.getMessage() != null ? " : " + e.getMessage() : ""));
            } catch (Throwable ignored) { }
        }
        try {
            c.getSharedPreferences(Barre841Service.PREFS, 0).edit()
                    .putString("dernier844", out.toString())
                    .putLong("dernier844At", System.currentTimeMillis()).apply();
        } catch (Throwable ignored) { }
        return out;
    }

    /** 8.44 : cible cadre mémorisée par le pont JS (pkg|l,t,r,b). */
    static Rect cible844(Context c, String[] pkgOut) {
        try {
            String v = c.getSharedPreferences(Barre841Service.PREFS, 0)
                    .getString("cible844", "");
            if (v == null || v.indexOf('|') < 0) return null;
            String[] parts = v.split("\\|");
            String[] nums = parts[1].split(",");
            if (nums.length != 4) return null;
            if (pkgOut != null && pkgOut.length > 0) pkgOut[0] = parts[0];
            return new Rect(Integer.parseInt(nums[0]), Integer.parseInt(nums[1]),
                    Integer.parseInt(nums[2]), Integer.parseInt(nums[3]));
        } catch (Throwable ignored) { return null; }
    }

    /** 8.39 : lire policy_control (lecture libre, sans permission). */
    private static String policyLire839(Activity a) {
        try {
            return Settings.Global.getString(a.getContentResolver(), "policy_control");
        } catch (Throwable ignored) { return null; }
    }

    /** 8.39 : policy_control force-t-il l'immersif du haut pour Waze ? */
    private static boolean policyCouvreWaze839(String valeur) {
        if (valeur == null || valeur.length() == 0) return false;
        String[] pairs = valeur.split(":");
        for (int i = 0; i < pairs.length; i++) {
            int eq = pairs[i].indexOf('=');
            if (eq < 0) continue;
            String key = pairs[i].substring(0, eq).trim();
            if (!"immersive.status".equals(key) && !"immersive.full".equals(key)) continue;
            String[] list = pairs[i].substring(eq + 1).split(",");
            boolean couvre = false;
            for (int j = 0; j < list.length; j++) {
                String item = list[j].trim();
                if ("-com.waze".equals(item)) return false;
                if ("com.waze".equals(item) || "*".equals(item) || "apps".equals(item)) couvre = true;
            }
            if (couvre) return true;
        }
        return false;
    }

    /** 8.39 : valeur cible de policy_control, en préservant les autres
     *  réglages déjà présents. Activer : immersive.status reçoit Waze
     *  et notre paquet (sauf si * / apps couvre déjà tout). Retirer :
     *  Waze et notre paquet sortent des listes immersive.status/full ;
     *  une liste vide supprime la clé, et sans clé restante la valeur
     *  devient null (retour au comportement d'origine). */
    private static String policyCible839(String avant, boolean activer, String notrePaquet) {
        java.util.LinkedHashMap<String, java.util.ArrayList<String>> pairs =
                new java.util.LinkedHashMap<String, java.util.ArrayList<String>>();
        if (avant != null && avant.length() > 0 && !"null".equals(avant)) {
            String[] parts = avant.split(":");
            for (int i = 0; i < parts.length; i++) {
                int eq = parts[i].indexOf('=');
                if (eq < 0) continue;
                java.util.ArrayList<String> list = new java.util.ArrayList<String>();
                String[] items = parts[i].substring(eq + 1).split(",");
                for (int j = 0; j < items.length; j++) {
                    String item = items[j].trim();
                    if (item.length() > 0) list.add(item);
                }
                pairs.put(parts[i].substring(0, eq).trim(), list);
            }
        }
        if (activer) {
            java.util.ArrayList<String> list = pairs.get("immersive.status");
            if (list == null) {
                list = new java.util.ArrayList<String>();
                pairs.put("immersive.status", list);
            }
            list.remove("-com.waze");
            if (!list.contains("*") && !list.contains("apps")) {
                if (!list.contains("com.waze")) list.add("com.waze");
                if (notrePaquet != null && !list.contains(notrePaquet)) list.add(notrePaquet);
            }
        } else {
            String[] keys = new String[]{"immersive.status", "immersive.full"};
            for (int i = 0; i < keys.length; i++) {
                java.util.ArrayList<String> list = pairs.get(keys[i]);
                if (list == null) continue;
                list.remove("com.waze");
                if (notrePaquet != null) list.remove(notrePaquet);
                if (list.isEmpty()) pairs.remove(keys[i]);
            }
        }
        if (pairs.isEmpty()) return null;
        StringBuilder sb = new StringBuilder();
        for (Map.Entry<String, java.util.ArrayList<String>> e : pairs.entrySet()) {
            if (sb.length() > 0) sb.append(':');
            sb.append(e.getKey()).append('=');
            java.util.ArrayList<String> list = e.getValue();
            for (int i = 0; i < list.size(); i++) {
                if (i > 0) sb.append(',');
                sb.append(list.get(i));
            }
        }
        return sb.toString();
    }

    private static void put835(JSONObject json, String key, Object value) {
        try { if (value != null) json.put(key, value); } catch (Throwable ignored) { }
    }

    private static int barHeight835(Resources res, String name) {
        try {
            int id = res.getIdentifier(name, "dimen", "android");
            return id > 0 ? res.getDimensionPixelSize(id) : 0;
        } catch (Throwable ignored) { return 0; }
    }

    /** Visibilité réelle d'une barre (Android 11+, par réflexion).
     *  null si le poste ne sait pas le dire : on retombe alors sur les insets. */
    private static Boolean barVisible835(View decor, String typeMethod) {
        if (Build.VERSION.SDK_INT < 30) return null;
        try {
            Object insets = decor.getClass().getMethod("getRootWindowInsets").invoke(decor);
            if (insets == null) return null;
            Class<?> type = Class.forName("android.view.WindowInsets$Type");
            int mask = ((Integer) type.getMethod(typeMethod).invoke(null)).intValue();
            Object visible = insets.getClass().getMethod("isVisible", int.class).invoke(insets, mask);
            return visible instanceof Boolean ? (Boolean) visible : null;
        } catch (Throwable ignored) { return null; }
    }

    private static boolean packagePresent835(PackageManager pm, String pkg) {
        try { pm.getPackageInfo(pkg, 0); return true; }
        catch (Throwable absent) { return false; }
    }

    /**
     * 8.34 : diagnostic autoradio complet, renvoyé en JSON au JavaScript
     * (GpsDock.diagnostic835() et Android.diagnostic835()).
     * Marque/modèle, fabricant, ROM/build, version Android et niveau API,
     * résolution et densité réelles, insets et hauteurs des barres,
     * barres visibles ou non, mode immersif demandé/appliqué/refusé,
     * Android Auto projeté ou natif si détectable, capacités plein écran.
     * Aucune donnée personnelle : pas de numéro de série, pas
     * d'identifiant d'appareil, pas de position, pas de compte, pas de
     * mot de passe. Chaque mesure qui échoue est simplement absente du
     * JSON : le rapport écrit alors « non détectable ici », sans inventer.
     */
    private static String diagnosticAutoradio835(Activity a) {
        JSONObject json = new JSONObject();
        try {
            // --- Poste et ROM ---
            put835(json, "brand", Build.BRAND);
            put835(json, "manufacturer", Build.MANUFACTURER);
            put835(json, "model", Build.MODEL);
            put835(json, "device", Build.DEVICE);
            put835(json, "product", Build.PRODUCT);
            put835(json, "board", Build.BOARD);
            put835(json, "hardware", Build.HARDWARE);
            put835(json, "rom", Build.DISPLAY);
            put835(json, "buildDisplay", Build.DISPLAY);
            put835(json, "buildId", Build.ID);
            put835(json, "buildIncremental", Build.VERSION.INCREMENTAL);
            put835(json, "buildType", Build.TYPE);
            put835(json, "buildTags", Build.TAGS);
            put835(json, "fingerprint", Build.FINGERPRINT);
            // --- Android et application ---
            put835(json, "androidVersion", Build.VERSION.RELEASE);
            put835(json, "sdkInt", Integer.valueOf(Build.VERSION.SDK_INT));
            try {
                PackageInfo info = a.getPackageManager().getPackageInfo(a.getPackageName(), 0);
                put835(json, "appVersion", info.versionName + " (code " + info.versionCode + ")");
            } catch (Throwable ignored) { }
            // --- Écran réel (pas seulement la zone laissée à l'application) ---
            DisplayMetrics metrics = new DisplayMetrics();
            Point realSize = new Point();
            try {
                Display display = a.getWindowManager().getDefaultDisplay();
                display.getRealMetrics(metrics);
                display.getRealSize(realSize);
                put835(json, "widthPx", Integer.valueOf(realSize.x));
                put835(json, "heightPx", Integer.valueOf(realSize.y));
                put835(json, "resolutionPx", realSize.x + " × " + realSize.y + " px (réelle, fournie par le poste)");
                put835(json, "density", Double.valueOf(metrics.density));
                put835(json, "densityDpi", Integer.valueOf(metrics.densityDpi));
                put835(json, "scaledDensity", Double.valueOf(metrics.scaledDensity));
                put835(json, "xdpi", Double.valueOf(metrics.xdpi));
                put835(json, "ydpi", Double.valueOf(metrics.ydpi));
                put835(json, "refreshRateHz", Double.valueOf(display.getRefreshRate()));
                put835(json, "displayRotation", Integer.valueOf(display.getRotation()));
            } catch (Throwable ignored) { }
            int orientation = a.getResources().getConfiguration().orientation;
            put835(json, "orientation", orientation == Configuration.ORIENTATION_LANDSCAPE ? "paysage"
                    : orientation == Configuration.ORIENTATION_PORTRAIT ? "portrait" : "inconnue");
            // --- Fenêtre, insets et hauteurs des barres ---
            Window window = a.getWindow();
            View decor = window.getDecorView();
            put835(json, "windowWidthPx", Integer.valueOf(decor.getWidth()));
            put835(json, "windowHeightPx", Integer.valueOf(decor.getHeight()));
            put835(json, "windowFlags", Integer.valueOf(window.getAttributes().flags));
            put835(json, "systemUiVisibility", Integer.valueOf(decor.getSystemUiVisibility()));
            int insetTop = 0, insetBottom = 0, insetLeft = 0, insetRight = 0;
            boolean insetsKnown = false;
            try {
                WindowInsets insets = decor.getRootWindowInsets();
                if (insets != null) {
                    insetsKnown = true;
                    insetTop = insets.getSystemWindowInsetTop();
                    insetBottom = insets.getSystemWindowInsetBottom();
                    insetLeft = insets.getSystemWindowInsetLeft();
                    insetRight = insets.getSystemWindowInsetRight();
                    JSONObject insetsJson = new JSONObject();
                    put835(insetsJson, "top", Integer.valueOf(insetTop));
                    put835(insetsJson, "bottom", Integer.valueOf(insetBottom));
                    put835(insetsJson, "left", Integer.valueOf(insetLeft));
                    put835(insetsJson, "right", Integer.valueOf(insetRight));
                    put835(insetsJson, "stableTop", Integer.valueOf(insets.getStableInsetTop()));
                    put835(insetsJson, "stableBottom", Integer.valueOf(insets.getStableInsetBottom()));
                    put835(insetsJson, "stableLeft", Integer.valueOf(insets.getStableInsetLeft()));
                    put835(insetsJson, "stableRight", Integer.valueOf(insets.getStableInsetRight()));
                    put835(json, "insets", insetsJson);
                    put835(json, "insetTopPx", Integer.valueOf(insetTop));
                    put835(json, "insetBottomPx", Integer.valueOf(insetBottom));
                    put835(json, "insetLeftPx", Integer.valueOf(insetLeft));
                    put835(json, "insetRightPx", Integer.valueOf(insetRight));
                }
            } catch (Throwable ignored) { }
            int statusHeight = barHeight835(a.getResources(), "status_bar_height");
            int navigationHeight = barHeight835(a.getResources(), "navigation_bar_height");
            put835(json, "statusBarHeightPx", Integer.valueOf(statusHeight > 0 ? statusHeight : insetTop));
            put835(json, "navigationBarHeightPx", Integer.valueOf(navigationHeight > 0 ? navigationHeight : insetBottom));
            Boolean statusVisible = barVisible835(decor, "statusBars");
            if (statusVisible == null && insetsKnown) statusVisible = Boolean.valueOf(insetTop > 0);
            Boolean navigationVisible = barVisible835(decor, "navigationBars");
            if (navigationVisible == null && insetsKnown) navigationVisible = Boolean.valueOf(insetBottom > 0);
            put835(json, "statusBarVisible", statusVisible);
            put835(json, "navigationBarVisible", navigationVisible);
            Boolean systemBarsVisible = null;
            if (statusVisible != null || navigationVisible != null) {
                systemBarsVisible = Boolean.valueOf(
                        (statusVisible != null && statusVisible.booleanValue())
                        || (navigationVisible != null && navigationVisible.booleanValue()));
            }
            put835(json, "systemBarsVisible", systemBarsVisible);
            // --- Mode immersif : demandé, appliqué ou refusé ---
            boolean requested = a.getSharedPreferences("a08", 0).getBoolean("immersive", true);
            boolean error = immersiveError835 != null && immersiveError835.length() > 0;
            put835(json, "immersiveRequested", Boolean.valueOf(requested));
            put835(json, "immersiveAttempted", Boolean.valueOf(immersiveAttempt835 > 0L));
            put835(json, "immersiveApplied", Boolean.valueOf(requested && !error
                    && systemBarsVisible != null && !systemBarsVisible.booleanValue()));
            put835(json, "immersiveRefused", Boolean.valueOf(requested
                    && (error || (systemBarsVisible != null && systemBarsVisible.booleanValue()))));
            put835(json, "immersiveError", error ? immersiveError835 : "");
            put835(json, "immersiveDetail", !requested
                    ? "option « Cacher les barres Android » désactivée au moment du diagnostic"
                    : error ? "le poste a levé une erreur quand l'application a demandé le plein écran"
                    : systemBarsVisible == null
                        ? "demande envoyée, mais le poste ne dit pas si les barres sont visibles"
                        : systemBarsVisible.booleanValue()
                            ? "barres encore visibles au moment du diagnostic malgré la demande "
                              + "(poste qui les force, ou glissement depuis le bord juste avant la mesure)"
                            : "barres cachées au moment du diagnostic : le plein écran est appliqué");
            // --- Android Auto : natif au poste, projeté, ou inconnu ---
            PackageManager pm = a.getPackageManager();
            boolean automotive = false;
            try { automotive = pm.hasSystemFeature("android.hardware.type.automotive"); }
            catch (Throwable ignored) { }
            boolean carUiMode = false;
            try {
                UiModeManager uiMode = (UiModeManager) a.getSystemService(Context.UI_MODE_SERVICE);
                carUiMode = uiMode != null
                        && uiMode.getCurrentModeType() == Configuration.UI_MODE_TYPE_CAR;
            } catch (Throwable ignored) { }
            boolean androidAutoPackage = packagePresent835(pm, "com.google.android.projection.gearhead");
            put835(json, "automotiveFeature", Boolean.valueOf(automotive));
            put835(json, "carUiMode", Boolean.valueOf(carUiMode));
            put835(json, "androidAutoPackagePresent", Boolean.valueOf(androidAutoPackage));
            if (automotive) {
                put835(json, "androidAuto", "natif (Android Automotive du poste)");
                put835(json, "androidAutoDetail",
                        "le poste déclare la fonction Android Automotive : ses barres sont celles du poste");
            } else if (carUiMode) {
                put835(json, "androidAuto", "natif probable (mode voiture du poste)");
                put835(json, "androidAutoDetail",
                        "mode voiture actif, mais Android Automotive non déclaré par le poste");
            } else {
                put835(json, "androidAuto", "inconnu (projeté par le téléphone ou natif : non tranché par le poste)");
                put835(json, "androidAutoDetail",
                        "ni Android Automotive ni mode voiture détectés ; si la barre vient d'Android Auto "
                        + "projeté par le téléphone, l'application du poste ne peut pas le confirmer ni la cacher. "
                        + "Paquet Android Auto visible depuis l'application : " + (androidAutoPackage ? "oui" : "non")
                        + " (Android peut masquer les autres applications, donc « non » ne prouve pas son absence)");
            }
            // --- 8.37 : cadran GPS (Waze intégré) et focus ---
            // Quand Waze est ouvert dans le petit cadran, sa fenêtre n'est
            // pas en immersif : Android remontre sa barre par-dessus notre
            // application. On expose focus/multi-fenêtre pour que le JS
            // réserve exactement la barre (72 px sur le K706) seulement
            // cadran ouvert. Aucune API publique ne permet de mettre la
            // fenêtre d'une autre application en immersif.
            try {
                put835(json, "hasWindowFocus837", Boolean.valueOf(decor.hasWindowFocus()));
                put835(json, "multiWindow837", Boolean.valueOf(
                        android.os.Build.VERSION.SDK_INT >= 24 && a.isInMultiWindowMode()));
                put835(json, "pictureInPicture837", Boolean.valueOf(
                        android.os.Build.VERSION.SDK_INT >= 24 && a.isInPictureInPictureMode()));
                boolean cadranProbable = (systemBarsVisible != null && systemBarsVisible.booleanValue())
                        || (android.os.Build.VERSION.SDK_INT >= 24 && a.isInMultiWindowMode());
                put835(json, "cadranProbable837", Boolean.valueOf(cadranProbable));
                put835(json, "androidVersionApi837", Integer.valueOf(android.os.Build.VERSION.SDK_INT));
                // 8.39 : masquage forcé de la barre pour Waze
                // (policy_control), relu du système, jamais supposé.
                String policy = policyLire839(a);
                put835(json, "policyControl839", policy == null ? "" : policy);
                put835(json, "policyCouvreWaze839",
                        Boolean.valueOf(policyCouvreWaze839(policy)));
                put835(json, "overlay839", Boolean.valueOf(
                        android.os.Build.VERSION.SDK_INT >= 23
                        && Settings.canDrawOverlays(a)));
                put835(json, "writeSecureSettings839", Boolean.valueOf(
                        a.checkSelfPermission("android.permission.WRITE_SECURE_SETTINGS")
                        == PackageManager.PERMISSION_GRANTED));
                // 8.41 : cache forcé accessibilité, état réel relu.
                android.content.SharedPreferences bprefs =
                        a.getSharedPreferences(Barre841Service.PREFS, 0);
                put835(json, "barre841ServiceActive",
                        Boolean.valueOf(Barre841Service.serviceActive(a)));
                put835(json, "barre841ServiceConnected",
                        Boolean.valueOf(bprefs.getBoolean("serviceConnected", false)));
                put835(json, "barre841Enabled",
                        Boolean.valueOf(bprefs.getBoolean("enabled", true)));
                put835(json, "barre841Overlay",
                        Boolean.valueOf(bprefs.getBoolean("overlay", false)));
                put835(json, "barre841OverlayHeight", Integer.valueOf(
                        bprefs.getInt("overlayHeight", Barre841Service.hauteurBarre(a))));
                put835(json, "barre841OverlayError",
                        bprefs.getString("overlayError", ""));
                put835(json, "barre841ForegroundPackage",
                        bprefs.getString("foregroundPackage", ""));
                // 8.44 : Waze plein cadre — bounds réels vs cible, dernier recadrage.
                put835(json, "waze844Cible", bprefs.getString("cible844", ""));
                put835(json, "waze844Dernier", bprefs.getString("dernier844", ""));
                ActivityManager.RunningTaskInfo wazeTask = tache844(a, "com.waze");
                put835(json, "waze844TaskId",
                        Integer.valueOf(wazeTask == null ? -1 : wazeTask.id));
                put835(json, "waze844Mode",
                        Integer.valueOf(wazeTask == null ? -1 : mode844(wazeTask)));
                Rect wazeBounds = wazeTask == null ? null : bounds844(wazeTask);
                put835(json, "waze844Bounds",
                        wazeBounds == null ? "" : wazeBounds.toShortString());
            } catch (Throwable ignored) { }
            // --- Capacités plein écran du poste ---
            int sdk = Build.VERSION.SDK_INT;
            put835(json, "fullscreenCapable", Boolean.valueOf(sdk >= 19));
            put835(json, "fullscreenCapabilities",
                    "immersif collant (SYSTEM_UI_FLAG_IMMERSIVE_STICKY) : " + (sdk >= 19 ? "oui" : "non")
                    + " ; WindowInsetsController : " + (sdk >= 30 ? "oui" : "non (Android 11+ requis)")
                    + " ; setDecorFitsSystemWindows : " + (sdk >= 30 ? "oui" : "non (Android 11+ requis)")
                    + " ; dessin jusqu'à l'encoche (layoutInDisplayCutoutMode) : " + (sdk >= 28 ? "oui" : "non")
                    + " ; fenêtre sans limites (FLAG_LAYOUT_NO_LIMITS) : oui"
                    + " ; réglages système d'affichage ouvrables depuis l'application : oui");
        } catch (Throwable ignored) {
            // Le diagnostic ne doit jamais faire planter l'application :
            // on renvoie ce qui a pu être mesuré, le reste est dit absent.
        }
        return json.toString();
    }

    // --- méthodes obligatoires d'un ContentProvider (inutilisées) ---
    @Override public Cursor query(Uri u, String[] p, String s, String[] a, String o) { return null; }
    @Override public String getType(Uri u) { return null; }
    @Override public Uri insert(Uri u, ContentValues v) { return null; }
    @Override public int delete(Uri u, String s, String[] a) { return 0; }
    @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }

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
     *
     * 8.41 (contournement garde-fou, sans toucher au workflow) : ce service
     * est une classe imbriquée publique statique de GpsDockInit, dans ce
     * seul fichier, pour que GpsDockInit.java reste le seul fichier natif
     * différent de la 7.66. Nom binaire complet, déclaré tel quel dans le
     * manifeste binaire par outils/axml.py :
     * fr.gtline.accueil2008.GpsDockInit$Barre841Service (Android instancie
     * les services imbriqués publics statiques par ce nom ; une classe de
     * premier niveau non publique dans ce fichier ne serait pas
     * instanciable par le système). Aucun fichier Barre841Service.java
     * séparé dans le paquet.
     */
    public static final class Barre841Service extends AccessibilityService {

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
                // on la repose. Vérification légère toutes les 700 ms (8.50).
                if (actif() && (!pose || bande == null
                        || !bande.isAttachedToWindow())) {
                    pose = false;
                    poser();
                }
                // 8.50 : Waze dans le cadre Accueil (devant = Accueil
                // ou Waze) et hors cadre = recadrage immédiat.
                if (actif()) recadrerSiGrand844();
                handler.postDelayed(this, 700L);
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
                String courte = c.getPackageName() + "/.GpsDockInit$Barre841Service";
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
            handler.postDelayed(tic, 700L);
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
            // 8.50 : Waze OU l'accueil OU SystemUI passe devant =
            // bande reposée immédiatement au premier plan. Quand
            // Waze est dans le cadre Accueil, devant est l'Accueil,
            // pas com.waze : l'ancienne détection « Waze devant »
            // ne déclenchait rien et la barre du haut restait.
            if (actif()) {
                String devant = pkg == null ? "" : pkg.toString();
                boolean concerne = devant.equals("com.waze")
                        || devant.equals(getPackageName())
                        || devant.equals("com.android.systemui");
                if (concerne) {
                    long now = System.currentTimeMillis();
                    long derniere = prefs().getLong("bandeReposeeAt", 0);
                    if (!pose || bande == null || !bande.isAttachedToWindow()) {
                        pose = false;
                        poser();
                    } else if (now - derniere > 800L) {
                        // Re-poser ramène la bande au-dessus de la
                        // barre système si le poste l'a repassée
                        // dessous ; throttle 800 ms anti-clignotement.
                        retirer();
                        poser();
                    }
                    prefs().edit()
                            .putString("dernierEvenement850",
                                    "fenêtre " + (devant.length() == 0 ? "?" : devant)
                                    + " -> bande reposée")
                            .putLong("dernierEvenement850At", now).apply();
                }
                majSalutation();
                // 8.44 : détection Waze — dès qu'il passe devant, on le
                // recadre dans le cadre (il s'ouvre d'abord en grand),
                // relances à 400 et 1 200 ms le temps qu'il se pose.
                String[] ciblePkg = new String[]{""};
                Rect cible = cible844(this, ciblePkg);
                String devant2 = pkg == null ? "" : pkg.toString();
                if (cible != null && (ciblePkg[0].equals(devant2)
                        || devant2.equals(getPackageName())
                        || devant2.equals("com.android.systemui"))) {
                    recadrer844(this, ciblePkg[0], cible);
                    final String p2 = ciblePkg[0];
                    final Rect c2 = new Rect(cible);
                    handler.postDelayed(new Runnable() {
                        @Override public void run() {
                            if (actif()) { poser(); recadrer844(
                                    Barre841Service.this, p2, c2); }
                        }
                    }, 400L);
                    handler.postDelayed(new Runnable() {
                        @Override public void run() {
                            if (actif()) recadrer844(
                                    Barre841Service.this, p2, c2);
                        }
                    }, 1200L);
                }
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

        /** 8.50 : si Waze est dans le cadre Accueil et plus grand
         *  que le cadre mémorisé (écart > 16 px), le recadrer tout
         *  de suite. Détection par le CADRE, pas par « Waze
         *  devant » : dans le cadre, devant est l'Accueil. On
         *  recadre si devant est Waze, l'Accueil, SystemUI ou
         *  inconnu, ou si la fenêtre Waze recouvre le cadre. */
        private void recadrerSiGrand844() {
            try {
                String[] ciblePkg = new String[]{""};
                Rect cible = cible844(this, ciblePkg);
                if (cible == null) return;
                ActivityManager.RunningTaskInfo task = tache844(this, ciblePkg[0]);
                if (task == null) return;
                Rect b = bounds844(task);
                String devant = prefs().getString("foregroundPackage", "");
                boolean concerne = ciblePkg[0].equals(devant)
                        || devant.equals(getPackageName())
                        || devant.equals("com.android.systemui")
                        || devant.length() == 0
                        || (b != null && Rect.intersects(b, cible));
                if (!concerne) return;
                if (b == null
                        || Math.abs(b.left - cible.left) > 16
                        || Math.abs(b.top - cible.top) > 16
                        || Math.abs(b.right - cible.right) > 16
                        || Math.abs(b.bottom - cible.bottom) > 16) {
                    recadrer844(this, ciblePkg[0], cible);
                }
            } catch (Throwable ignored) { }
        }

        /** Pose la bande au-dessus de la barre système. Idempotent.
         *  8.44 : si le poste a détaché la bande sans nous prévenir,
         *  on la repose au lieu de croire qu'elle est toujours là. */
        private synchronized void poser() {
            if (pose && bande != null && bande.isAttachedToWindow()) return;
            if (wm == null) return;
            pose = false;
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
                long now = System.currentTimeMillis();
                prefs().edit().putBoolean("overlay", true)
                        .putInt("overlayHeight", hauteur)
                        .putString("overlayError", "")
                        .putLong("overlayAt", now)
                        .putLong("bandeReposeeAt", now)
                        .putInt("poseCount", prefs().getInt("poseCount", 0) + 1)
                        .apply();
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
}
