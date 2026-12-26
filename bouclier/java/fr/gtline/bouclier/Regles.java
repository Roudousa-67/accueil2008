package fr.gtline.bouclier;

import java.text.Normalizer;
import java.util.Arrays;
import java.util.Collection;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

/**
 * Règles du service d'accessibilité : mots interdits, sections à bloquer (Reels, Shorts), applis des réseaux
 * bloqués, protection des réglages et seuil du modèle d'images. Java pur, testable hors Android.
 */
final class Regles {
    private Regles() {}

    // ---------------- Mots interdits dans ce qu'on tape ou dans la barre d'adresse ----------------

    /** Mots arabes : un mot de la phrase doit être égal à l'un d'eux. */
    private static final Set<String> MOTS_ARABES_EXACTS = new HashSet<>(Arrays.asList(
        "نيك", "انيك", "ينيك", "نيكني", "نيكها", "منيوك", "سكس", "سكسي", "سكسية", "بورن", "بورنو",
        "اباحي", "اباحيه", "اباحية", "الاباحي", "الاباحيه", "الاباحية", "اباحيات",
        "عاري", "عاريه", "عارية", "عاريات", "عراة", "شرموطه", "شرموطة", "قحبه", "قحبة", "زب", "كس"));

    /** Préfixes arabes : un mot de la phrase qui commence par l'un d'eux suffit. */
    private static final String[] PREFIXES_ARABES = {"سكس", "بورن", "اباح", "الاباح"};

    /** Mots latins entiers (en plus des mots de domaine du Filtre, cherchés dans chaque mot). */
    private static final Set<String> MOTS_LATINS_EXACTS = new HashSet<>(Arrays.asList(
        "nude", "nudes", "nudity", "naked", "nue", "nues", "boobs", "tits", "pussy", "dick", "cock",
        "blowjob", "anal", "fuck", "fucking", "horny", "lesbian", "lesbienne", "camgirl", "escort",
        "strip", "striptease", "lingerie", "bdsm", "bikini", "sexy"));

    /** Retire accents, voyelles arabes et tatouil, et unifie les formes de l'alif. */
    static String normaliser(String s) {
        String n = Normalizer.normalize(s.toLowerCase(Locale.ROOT), Normalizer.Form.NFKD);
        StringBuilder sb = new StringBuilder(n.length());
        for (int i = 0; i < n.length(); i++) {
            char c = n.charAt(i);
            int type = Character.getType(c);
            if (type == Character.NON_SPACING_MARK || c == 'ـ') continue; // accents, harakat, tatouil
            if (c == 'أ' || c == 'إ' || c == 'آ' || c == 'ٱ') c = 'ا';
            if (c == 'ى') c = 'ي';
            sb.append(c);
        }
        return sb.toString();
    }

    static List<String> mots(String texte) {
        return Arrays.asList(normaliser(texte).split("[^\\p{L}\\p{N}]+"));
    }

    /** Vrai si le texte contient un mot interdit. */
    static boolean texteInterdit(CharSequence texte) {
        if (texte == null || texte.length() == 0) return false;
        String brut = texte.toString();
        for (String m : mots(brut)) {
            if (m.isEmpty()) continue;
            if (MOTS_ARABES_EXACTS.contains(m) || MOTS_LATINS_EXACTS.contains(m)) return true;
            for (String p : PREFIXES_ARABES) if (m.startsWith(p)) return true;
            if (Filtre.contientMotInterdit(m)) return true;
        }
        // Adresse tapée dans un navigateur : même règles que le DNS (xvideos.com, sex-cam.net…)
        String a = normaliser(brut).trim();
        if (a.indexOf(' ') < 0 && a.indexOf('.') > 0) return Filtre.contientMotInterdit(Filtre.nettoyer(a));
        return false;
    }

    // ---------------- Sections à bloquer dans les applis (identifiants de vues) ----------------
    // Ces identifiants viennent des applis elles-mêmes et peuvent changer à une mise à jour.

    static final Map<String, String[]> SECTIONS = new HashMap<>();

    static {
        SECTIONS.put("com.google.android.youtube", new String[] {
            "com.google.android.youtube:id/reel_recycler",
            "com.google.android.youtube:id/reel_player_page_container",
            "com.google.android.youtube:id/reel_watch_player",
        });
        SECTIONS.put("com.instagram.android", new String[] {
            "com.instagram.android:id/clips_viewer_view_pager",
            "com.instagram.android:id/clips_viewer_container",
            "com.instagram.android:id/root_clips_layout",
        });
        SECTIONS.put("com.facebook.katana", new String[] {
            "com.facebook.katana:id/reels_viewer_container",
        });
    }

    /** Applis dont le fil entier est une suite de vidéos courtes : bloquées avec l'option Reels/Shorts. */
    static final Set<String> APPLIS_VIDEOS_COURTES = new HashSet<>(Arrays.asList(
        "com.zhiliaoapp.musically", "com.ss.android.ugc.trill", "com.zhiliaoapp.musically.go"));

    /** Applis correspondant aux réseaux bloquables du Filtre. */
    static final Map<String, String[]> APPLIS_RESEAUX = new HashMap<>();

    static {
        APPLIS_RESEAUX.put("x", new String[] {"com.twitter.android"});
        APPLIS_RESEAUX.put("reddit", new String[] {"com.reddit.frontpage"});
        APPLIS_RESEAUX.put("telegram", new String[] {"org.telegram.messenger", "org.telegram.messenger.web", "org.thunderdog.challegram"});
        APPLIS_RESEAUX.put("instagram", new String[] {"com.instagram.android", "com.instagram.lite"});
        APPLIS_RESEAUX.put("tiktok", new String[] {"com.zhiliaoapp.musically", "com.ss.android.ugc.trill", "com.zhiliaoapp.musically.go"});
        APPLIS_RESEAUX.put("snapchat", new String[] {"com.snapchat.android"});
        APPLIS_RESEAUX.put("tumblr", new String[] {"com.tumblr"});
        APPLIS_RESEAUX.put("discord", new String[] {"com.discord"});
        APPLIS_RESEAUX.put("vpn", new String[] {
            "ch.protonvpn.android", "com.psiphon3", "com.psiphon3.subscription", "free.vpn.unblock.proxy.turbovpn",
            "com.expressvpn.vpn", "com.nordvpn.android", "hotspotshield.android.vpn", "com.windscribe.vpn",
            "com.surfshark.vpnclient.android", "de.mobileconcepts.cyberghost", "com.privateinternetaccess.android",
            "com.tunnelbear.android", "com.cloudflare.onedotonedotonedotone", "org.torproject.torbrowser",
            "org.torproject.android", "info.guardianproject.orfox", "com.opera.browser", "com.opera.gx",
            "free.vpn.unblock.proxy.vpnmonster", "com.urbanvpn.android", "com.freevpnintouch", "com.v2ray.ang",
            "com.github.shadowsocks", "com.github.kr328.clash", "org.getlantern.lantern", "com.ultrasurf.android",
            "com.wireguard.android", "net.openvpn.openvpn", "de.blinkt.openvpn", "com.fast.free.unblock.secure.vpn",
            "com.hide.me.android", "com.avira.vpn", "com.kaspersky.secure.connection", "com.zerotier.one",
            "com.tailscale.ipn", "app.intra", "com.celzero.bravedns", "com.nextdns.nextdns",
        });
    }

    static boolean appliBloquee(String paquet, Collection<String> reseaux, boolean sections) {
        if (paquet == null) return false;
        if (sections && APPLIS_VIDEOS_COURTES.contains(paquet)) return true;
        for (String r : reseaux) {
            String[] p = APPLIS_RESEAUX.get(r);
            if (p != null) for (String x : p) if (x.equals(paquet)) return true;
        }
        return false;
    }

    // ---------------- Protection des réglages ----------------

    static final Set<String> PAQUETS_REGLAGES = new HashSet<>(Arrays.asList(
        "com.android.settings", "com.samsung.android.settings", "com.miui.securitycenter",
        "com.coloros.safecenter", "com.oplus.safecenter", "com.huawei.systemmanager", "com.android.vpndialogs"));

    static final Set<String> PAQUETS_INSTALLATEUR = new HashSet<>(Arrays.asList(
        "com.android.packageinstaller", "com.google.android.packageinstaller", "com.samsung.android.packageinstaller",
        "com.miui.packageinstaller"));

    private static final String[] MOTS_DANGER = {
        "uninstall", "desinstaller", "إلغاء التثبيت", "الغاء التثبيت", "ازالة التثبيت", "إزالة التثبيت",
        "force stop", "forcer l'arret", "forcer l’arret", "فرض الإيقاف", "فرض الايقاف", "إيقاف إجباري", "ايقاف اجباري",
        "disconnect", "deconnecter", "قطع الاتصال", "forget", "oublier", "نسيان", "حذف",
        "clear data", "clear storage", "effacer les donnees", "vider", "مسح البيانات", "مسح التخزين",
        "deactivate", "desactiver", "إلغاء التنشيط", "الغاء التنشيط",
    };

    private static final String NOM_APPLI = "درع";

    /**
     * Vrai si l'écran affiché permet de couper, d'arrêter ou de désinstaller درع : page de l'appli, sa page VPN,
     * sa page d'accessibilité, ou la boîte de désinstallation.
     */
    static boolean ecranDangereux(String paquet, Collection<String> textes, boolean interrupteurVisible) {
        if (paquet == null) return false;
        boolean installateur = PAQUETS_INSTALLATEUR.contains(paquet);
        if (!installateur && !PAQUETS_REGLAGES.contains(paquet)) return false;
        boolean nomVu = false;
        boolean dangerVu = false;
        for (String t : textes) {
            if (t == null) continue;
            String n = normaliser(t);
            if (n.contains(NOM_APPLI) || n.contains("bouclier")) nomVu = true;
            for (String d : MOTS_DANGER) if (n.contains(normaliser(d))) dangerVu = true;
        }
        if (!nomVu) return false;
        return installateur || dangerVu || interrupteurVisible;
    }

    // ---------------- Modèle d'images ----------------
    // Sorties du modèle (GantMan nsfw_model, MobileNet V2) : dessins, hentai, neutre, porno, sexy.

    static final int DESSINS = 0;
    static final int HENTAI = 1;
    static final int NEUTRE = 2;
    static final int PORNO = 3;
    static final int SEXY = 4;

    /** Vrai si les probabilités indiquent une image à cacher. strict : compte aussi les images « sexy ». */
    static boolean imageInterdite(float[] p, boolean strict) {
        if (p == null || p.length < 5) return false;
        float explicite = p[PORNO] + p[HENTAI];
        if (explicite >= 0.70f) return true;
        return strict && (explicite + p[SEXY] >= 0.60f);
    }
}
