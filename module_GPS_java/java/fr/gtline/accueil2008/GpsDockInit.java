package fr.gtline.accueil2008;

import android.app.Activity;
import android.app.Application;
import android.app.ActivityManager;
import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.net.Uri;
import android.os.Bundle;
import android.content.pm.PackageManager;
import android.graphics.Rect;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.widget.FrameLayout;

import java.util.HashMap;
import java.util.Map;
import java.lang.reflect.Method;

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
            @Override public void onActivityStarted(Activity a) { }
            @Override public void onActivityResumed(final Activity a) {
                a.getWindow().getDecorView().postDelayed(new Runnable() {
                    @Override public void run() { immersive(a); lifecycle(a,false); }
                }, 350);
            }
            @Override public void onActivityPaused(Activity a) { lifecycle(a,true); }
            @Override public void onActivityStopped(Activity a) { lifecycle(a,true); }
            @Override public void onActivitySaveInstanceState(Activity a, Bundle b) { }
            @Override public void onActivityDestroyed(Activity a) {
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
        AppFiles721 files=new AppFiles721(a);fileServices.put(a,files);web.addJavascriptInterface(files,"AppFiles721");
        // 7.38 : réception des tickets et fichiers du téléphone, sur le réseau local.
        LocalTransfer738 transfer=new LocalTransfer738(a,web,a.getFilesDir());transfers.put(a,transfer);web.addJavascriptInterface(transfer,"Transfer738Native");
        web.addJavascriptInterface(new Display743(a),"Display743Native"); // 7.43 : Rechercher l'affichage
        web.addJavascriptInterface(new Extra805(a),"Extra805Native"); // 8.05 : volume, Bluetooth, 4G, clé USB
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

    private static void immersive(Activity a) {
        if (!a.getClass().getName().endsWith(".MainActivity")) return;
        if (!a.getSharedPreferences("a08", 0).getBoolean("immersive", true)) return;
        a.getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    // --- méthodes obligatoires d'un ContentProvider (inutilisées) ---
    @Override public Cursor query(Uri u, String[] p, String s, String[] a, String o) { return null; }
    @Override public String getType(Uri u) { return null; }
    @Override public Uri insert(Uri u, ContentValues v) { return null; }
    @Override public int delete(Uri u, String s, String[] a) { return 0; }
    @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
