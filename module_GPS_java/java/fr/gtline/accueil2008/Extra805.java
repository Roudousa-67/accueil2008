package fr.gtline.accueil2008;

import android.app.Activity;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.content.Context;
import android.media.AudioManager;
import android.net.TrafficStats;
import android.os.SystemClock;
import android.webkit.JavascriptInterface;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.ByteArrayOutputStream;
import java.lang.reflect.Method;
import java.nio.charset.StandardCharsets;
import java.util.Set;

/**
 * 8.05 : petites fonctions natives pour le JavaScript (window.Extra805Native).
 * - volume de la musique (télécommande des passagers) ;
 * - téléphones Bluetooth connectés (profil automatique) ;
 * - compteur de données mobiles (4G) ;
 * - copie de sauvegarde sur une clé USB ou carte SD (dossier de l'appli sur le support amovible, sans permission).
 * Tout est protégé : en cas de refus du poste, on renvoie {"ok":false,"error":...} sans planter.
 */
public final class Extra805 {
    private final Activity a;
    Extra805(Activity a) { this.a = a; }

    private static String err(Throwable t) {
        try { return new JSONObject().put("ok", false).put("error", String.valueOf(t.getMessage() == null ? t.getClass().getSimpleName() : t.getMessage())).toString(); }
        catch (Exception e) { return "{\"ok\":false}"; }
    }

    /** dir : 1 = plus fort, -1 = moins fort, 0 = lire seulement. Ne dépasse jamais max (0-100 %). */
    @JavascriptInterface public String volume(int dir, int capPercent) {
        try {
            AudioManager am = (AudioManager) a.getSystemService(Context.AUDIO_SERVICE);
            int max = am.getStreamMaxVolume(AudioManager.STREAM_MUSIC);
            int cur = am.getStreamVolume(AudioManager.STREAM_MUSIC);
            int cap = Math.max(1, Math.round(max * Math.max(5, Math.min(100, capPercent)) / 100f));
            if (dir > 0 && cur < cap) am.adjustStreamVolume(AudioManager.STREAM_MUSIC, AudioManager.ADJUST_RAISE, AudioManager.FLAG_SHOW_UI);
            else if (dir < 0) am.adjustStreamVolume(AudioManager.STREAM_MUSIC, AudioManager.ADJUST_LOWER, AudioManager.FLAG_SHOW_UI);
            cur = am.getStreamVolume(AudioManager.STREAM_MUSIC);
            return new JSONObject().put("ok", true).put("vol", cur).put("max", max).put("cap", cap).toString();
        } catch (Throwable t) { return err(t); }
    }

    /** Téléphones appairés, avec « connected » quand Android le sait (beaucoup de postes gèrent le Bluetooth à part). */
    @JavascriptInterface public String bluetooth() {
        try {
            BluetoothAdapter ad = BluetoothAdapter.getDefaultAdapter();
            if (ad == null) return "{\"ok\":false,\"error\":\"Pas de Bluetooth visible par Android\"}";
            JSONArray list = new JSONArray();
            Set<BluetoothDevice> bonded = ad.getBondedDevices();
            if (bonded != null) for (BluetoothDevice d : bonded) {
                boolean connected = false; boolean known = false;
                try { GpsDock.HiddenApi.exemptAll(); Method m = d.getClass().getMethod("isConnected"); connected = (Boolean) m.invoke(d); known = true; } catch (Throwable ignored) { }
                list.put(new JSONObject().put("name", String.valueOf(d.getName())).put("addr", d.getAddress()).put("connected", connected).put("known", known));
            }
            return new JSONObject().put("ok", true).put("on", ad.isEnabled()).put("devices", list).toString();
        } catch (Throwable t) { return err(t); }
    }

    /** Octets mobiles (4G) depuis l'allumage du poste, et octets de l'appli (tous réseaux). */
    @JavascriptInterface public String traffic() {
        try {
            long mob = TrafficStats.getMobileRxBytes() + TrafficStats.getMobileTxBytes();
            int uid = android.os.Process.myUid();
            long app = TrafficStats.getUidRxBytes(uid) + TrafficStats.getUidTxBytes(uid);
            return new JSONObject().put("ok", true).put("mobile", mob).put("app", app).put("boot", System.currentTimeMillis() - SystemClock.elapsedRealtime()).toString();
        } catch (Throwable t) { return err(t); }
    }

    /** Réseau actif : Wi-Fi ou données mobiles (pour ne télécharger les cartes qu'en Wi-Fi). */
    @JavascriptInterface public String net() {
        try {
            android.net.ConnectivityManager cm = (android.net.ConnectivityManager) a.getSystemService(Context.CONNECTIVITY_SERVICE);
            android.net.NetworkInfo ni = cm == null ? null : cm.getActiveNetworkInfo();
            boolean on = ni != null && ni.isConnected();
            int type = ni == null ? -1 : ni.getType();
            boolean wifi = on && (type == android.net.ConnectivityManager.TYPE_WIFI || type == android.net.ConnectivityManager.TYPE_ETHERNET);
            return new JSONObject().put("ok", true).put("on", on).put("wifi", wifi).put("mobile", on && !wifi).toString();
        } catch (Throwable t) { return err(t); }
    }

    private File[] removable() {
        File[] all = a.getExternalFilesDirs(null);
        if (all == null || all.length < 2) return new File[0];
        File[] out = new File[all.length - 1];
        System.arraycopy(all, 1, out, 0, all.length - 1);
        return out;
    }

    private static String safe(String n) { return n == null ? "" : n.replaceAll("[^A-Za-z0-9._-]", "_"); }

    /** Supports amovibles (clé USB, carte SD) où l'appli peut écrire. */
    @JavascriptInterface public String usb() {
        try {
            JSONArray l = new JSONArray();
            for (File f : removable()) if (f != null) l.put(new JSONObject().put("path", f.getAbsolutePath()).put("free", f.getUsableSpace()));
            return new JSONObject().put("ok", true).put("dirs", l).toString();
        } catch (Throwable t) { return err(t); }
    }

    @JavascriptInterface public String usbWrite(String name, String text) {
        try {
            File[] dirs = removable(); if (dirs.length == 0 || dirs[0] == null) return "{\"ok\":false,\"error\":\"Aucune clé USB ou carte SD\"}";
            File out = new File(dirs[0], safe(name));
            try (FileOutputStream o = new FileOutputStream(out)) { o.write(text.getBytes(StandardCharsets.UTF_8)); }
            return new JSONObject().put("ok", true).put("path", out.getAbsolutePath()).put("size", out.length()).toString();
        } catch (Throwable t) { return err(t); }
    }

    @JavascriptInterface public String usbList() {
        try {
            JSONArray l = new JSONArray();
            for (File d : removable()) { if (d == null) continue; File[] fs = d.listFiles(); if (fs != null) for (File f : fs) l.put(new JSONObject().put("name", f.getName()).put("size", f.length()).put("time", f.lastModified())); }
            return new JSONObject().put("ok", true).put("files", l).toString();
        } catch (Throwable t) { return err(t); }
    }

    @JavascriptInterface public String usbRead(String name) {
        try {
            for (File d : removable()) {
                if (d == null) continue; File f = new File(d, safe(name)); if (!f.isFile() || f.length() > 20L * 1024 * 1024) continue;
                ByteArrayOutputStream b = new ByteArrayOutputStream(); byte[] buf = new byte[65536]; int n;
                try (FileInputStream in = new FileInputStream(f)) { while ((n = in.read(buf)) > 0) b.write(buf, 0, n); }
                return new String(b.toByteArray(), StandardCharsets.UTF_8);
            }
            return "";
        } catch (Throwable t) { return ""; }
    }
}
