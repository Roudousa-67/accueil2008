package fr.gtline.bouclier;

import java.util.ArrayList;
import java.util.Collection;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;

/** Décide, pour chaque nom de domaine, s'il faut bloquer, réécrire (SafeSearch) ou transmettre au DNS familial. */
final class Filtre {
    static final int TRANSMETTRE = 0;
    static final int BLOQUER = 1;
    static final int REECRIRE = 2;

    static final class Decision {
        final int action;
        final String cible;

        Decision(int action, String cible) {
            this.action = action;
            this.cible = cible;
        }
    }

    private static final Decision TRANSMISSION = new Decision(TRANSMETTRE, null);
    private static final Decision BLOCAGE = new Decision(BLOQUER, null);

    /** Serveurs DNS filtrants (contenu adulte + logiciels malveillants). */
    static final String[] CLOUDFLARE_FAMILLE = {"1.1.1.3", "1.0.0.3"};
    static final String[] CLEANBROWSING_FAMILLE = {"185.228.168.168", "185.228.169.168"};

    /**
     * Noms à bloquer quoi qu'il arrive : le domaine « canari » de Firefox (sa réponse NXDOMAIN coupe le DNS chiffré
     * par défaut de Firefox) et les serveurs DNS chiffrés (DoH) qui permettraient de contourner le filtre.
     */
    private static final String[] TOUJOURS_BLOQUES = {
        "use-application-dns.net",
        "dns.google", "dns.google.com", "8888.google",
        "cloudflare-dns.com", "one.one.one.one", "1dot1dot1dot1.cloudflare-dns.com",
        "dns.quad9.net", "dns9.quad9.net", "dns10.quad9.net", "dns11.quad9.net",
        "doh.opendns.com", "dns.umbrella.com",
        "dns.adguard.com", "dns.adguard-dns.com", "unfiltered.adguard-dns.com",
        "dns.nextdns.io", "doh.dns.sb", "dns.sb", "doh.mullvad.net", "dns.mullvad.net",
        "doh.cleanbrowsing.org", "dns.controld.com", "freedns.controld.com",
        "doh.libredns.gr", "dns.switch.ch", "dns.digitale-gesellschaft.ch",
        "chrome.cloudflare-dns.com", "mozilla.cloudflare-dns.com",
    };

    /** Mots qui, présents dans un nom de domaine, suffisent à le bloquer. */
    private static final String[] MOTS = {
        "porn", "xxx", "xvideo", "xnxx", "xhamster", "redtube", "youporn", "spankbang", "eporner",
        "brazzers", "onlyfans", "chaturbate", "stripchat", "bongacams", "livejasmin", "camsoda",
        "hentai", "nsfw", "milf", "rule34", "fapello", "motherless", "erome", "sexe", "sex",
    };

    /** Noms légitimes qui contiennent « sex » (comtés anglais, unisexe…). */
    private static final String[] EXCEPTIONS_SEX = {
        "essex", "sussex", "wessex", "middlesex", "sextant", "sexton", "unisex",
    };

    private static final Pattern GOOGLE = Pattern.compile("^(www\\.)?google\\.(com|[a-z]{2}|com?\\.[a-z]{2})$");
    private static final String[] YOUTUBE = {
        "youtube.com", "www.youtube.com", "m.youtube.com", "youtubei.googleapis.com",
        "youtube.googleapis.com", "www.youtube-nocookie.com",
    };

    /** Réseaux sociaux bloquables d'un clic : clé → domaines (sous-domaines compris). */
    static final Map<String, String[]> RESEAUX = new LinkedHashMap<>();
    static final Map<String, String> NOMS_RESEAUX = new LinkedHashMap<>();

    static {
        reseau("x", "X (Twitter)", "x.com", "twitter.com", "twimg.com", "t.co", "twttr.com");
        reseau("reddit", "Reddit", "reddit.com", "redd.it", "redditmedia.com", "redditstatic.com", "reddituploads.com");
        reseau("telegram", "Telegram", "telegram.org", "telegram.me", "t.me", "telesco.pe", "tdesktop.com", "telegra.ph");
        reseau("instagram", "Instagram", "instagram.com", "cdninstagram.com", "ig.me", "instagr.am");
        reseau("tiktok", "TikTok", "tiktok.com", "tiktokv.com", "tiktokcdn.com", "tiktokcdn-us.com", "tiktokv.us",
            "byteoversea.com", "ibytedtos.com", "ibyteimg.com", "musical.ly", "ttwstatic.com");
        reseau("tumblr", "Tumblr", "tumblr.com", "tumblr.co", "txmblr.com", "tmblr.co");
        reseau("discord", "Discord", "discord.com", "discord.gg", "discordapp.com", "discordapp.net", "discord.media", "discordcdn.com");
        reseau("vpn", "تطبيقات VPN والبروكسي (باش ما تتعداش على درع)",
            "protonvpn.com", "protonvpn.ch", "psiphon.ca", "psiphon3.com", "expressvpn.com", "nordvpn.com", "nordcdn.com",
            "hotspotshield.com", "hsselite.com", "windscribe.com", "surfshark.com", "cyberghostvpn.com", "privateinternetaccess.com",
            "tunnelbear.com", "hide.me", "hidemyass.com", "turbovpn.com", "vpnmonster.com", "urban-vpn.com", "betternet.co",
            "x-vpn.com", "thundervpn.com", "secure-vpn.net", "torproject.org", "engage.cloudflareclient.com",
            "zero-trust-client.cloudflareclient.com", "ultrasurf.us", "lantern.io", "getlantern.org", "croxyproxy.com",
            "hide.mn", "proxysite.com", "kproxy.com", "hidester.com", "proxyium.com", "blockaway.net");
        reseau("snapchat", "Snapchat", "snapchat.com", "sc-cdn.net", "snapkit.com", "snap-dev.net", "snapads.com", "sc-static.net");
    }

    private static void reseau(String cle, String nom, String... domaines) {
        RESEAUX.put(cle, domaines);
        NOMS_RESEAUX.put(cle, nom);
    }

    final List<String> amont = new ArrayList<>();
    private final Set<String> reseauxBloques = new HashSet<>();
    private final boolean rechercheSure;
    private final Set<String> bloques = new HashSet<>();
    private final Set<String> autorises = new HashSet<>();

    Filtre(String[] serveurs, boolean rechercheSure, Collection<String> bloques, Collection<String> autorises) {
        this(serveurs, rechercheSure, bloques, autorises, java.util.Collections.<String>emptySet());
    }

    Filtre(String[] serveurs, boolean rechercheSure, Collection<String> bloques, Collection<String> autorises,
           Collection<String> reseaux) {
        for (String s : serveurs) amont.add(s);
        for (String r : reseaux) {
            String[] d = RESEAUX.get(r);
            if (d != null) for (String x : d) reseauxBloques.add(x);
        }
        this.rechercheSure = rechercheSure;
        for (String b : bloques) {
            String n = nettoyer(b);
            if (!n.isEmpty()) this.bloques.add(n);
        }
        for (String a : autorises) {
            String n = nettoyer(a);
            if (!n.isEmpty()) this.autorises.add(n);
        }
    }

    /** Accepte « https://www.site.com/page » comme « www.site.com ». */
    static String nettoyer(String s) {
        String n = s.trim().toLowerCase(Locale.ROOT);
        int i = n.indexOf("://");
        if (i >= 0) n = n.substring(i + 3);
        i = n.indexOf('/');
        if (i >= 0) n = n.substring(0, i);
        i = n.indexOf(':');
        if (i >= 0) n = n.substring(0, i);
        while (n.startsWith(".")) n = n.substring(1);
        while (n.endsWith(".")) n = n.substring(0, n.length() - 1);
        if (n.startsWith("*.")) n = n.substring(2);
        return n;
    }

    /** Vrai si nom = domaine ou un sous-domaine de domaine. */
    private static boolean dansListe(String nom, Set<String> liste) {
        String n = nom;
        while (true) {
            if (liste.contains(n)) return true;
            int i = n.indexOf('.');
            if (i < 0) return false;
            n = n.substring(i + 1);
        }
    }

    private static boolean dansTableau(String nom, String[] tableau) {
        for (String t : tableau) {
            if (nom.equals(t) || nom.endsWith("." + t)) return true;
        }
        return false;
    }

    static boolean contientMotInterdit(String nom) {
        for (String mot : MOTS) {
            int i = nom.indexOf(mot);
            while (i >= 0) {
                if (!mot.startsWith("sex") || !exceptionSex(nom, i)) return true;
                i = nom.indexOf(mot, i + 1);
            }
        }
        return false;
    }

    private static boolean exceptionSex(String nom, int position) {
        for (String e : EXCEPTIONS_SEX) {
            int k = e.indexOf("sex");
            int debut = position - k;
            if (debut >= 0 && nom.startsWith(e, debut)) return true;
        }
        return false;
    }

    Decision decider(String nom) {
        if (nom == null || nom.isEmpty()) return TRANSMISSION;
        if (dansTableau(nom, TOUJOURS_BLOQUES)) return BLOCAGE;
        if (dansListe(nom, reseauxBloques)) return BLOCAGE;
        if (dansListe(nom, autorises)) return TRANSMISSION;
        if (dansListe(nom, bloques)) return BLOCAGE;
        if (rechercheSure) {
            if (GOOGLE.matcher(nom).matches()) return new Decision(REECRIRE, "forcesafesearch.google.com");
            for (String y : YOUTUBE) if (nom.equals(y)) return new Decision(REECRIRE, "restrict.youtube.com");
            if (nom.equals("bing.com") || nom.equals("www.bing.com")) return new Decision(REECRIRE, "strict.bing.com");
            if (nom.equals("duckduckgo.com") || nom.equals("www.duckduckgo.com")) {
                return new Decision(REECRIRE, "safe.duckduckgo.com");
            }
        }
        if (contientMotInterdit(nom)) return BLOCAGE;
        return TRANSMISSION;
    }
}
