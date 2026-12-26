package fr.gtline.bouclier;

import java.util.Arrays;
import java.util.Collections;
import java.util.List;

/** Tests sans Android : javac + java suffisent (voir outils/construire_bouclier.sh). */
public final class TestsBouclier {
    private static int ok;

    private static void verifier(boolean condition, String quoi) {
        if (!condition) throw new AssertionError("ÉCHEC : " + quoi);
        ok++;
    }

    public static void main(String[] args) {
        filtre();
        reseaux();
        config();
        regles();
        maximum();
        dns();
        paquet();
        System.out.println(ok + " contrôles réussis");
    }

    private static void filtre() {
        Filtre f = new Filtre(Filtre.CLOUDFLARE_FAMILLE, true,
            Arrays.asList("https://www.mauvais.example/page", "", "  autre.example  "),
            Collections.singletonList("sexualhealth.example"));
        verifier(f.decider("pornhub.com").action == Filtre.BLOQUER, "mot interdit");
        verifier(f.decider("www.xvideos.com").action == Filtre.BLOQUER, "xvideos");
        verifier(f.decider("cdn.sexcam.example").action == Filtre.BLOQUER, "sex");
        verifier(f.decider("www.essex.ac.uk").action == Filtre.TRANSMETTRE, "exception essex");
        verifier(f.decider("middlesex.gov").action == Filtre.TRANSMETTRE, "exception middlesex");
        verifier(f.decider("essex-sex.example").action == Filtre.BLOQUER, "exception ne masque pas un 2e mot");
        verifier(f.decider("unisex.example").action == Filtre.TRANSMETTRE, "unisex");
        verifier(f.decider("sexualhealth.example").action == Filtre.TRANSMETTRE, "liste autorisée");
        verifier(f.decider("www.mauvais.example").action == Filtre.BLOQUER, "liste perso (URL nettoyée)");
        verifier(f.decider("img.autre.example").action == Filtre.BLOQUER, "sous-domaine liste perso");
        verifier(f.decider("example.com").action == Filtre.TRANSMETTRE, "domaine normal");
        verifier(f.decider("use-application-dns.net").action == Filtre.BLOQUER, "canari Firefox");
        verifier(f.decider("dns.google").action == Filtre.BLOQUER, "DoH Google");
        verifier(f.decider("mozilla.cloudflare-dns.com").action == Filtre.BLOQUER, "DoH Firefox");
        Filtre.Decision g = f.decider("www.google.dz");
        verifier(g.action == Filtre.REECRIRE && g.cible.equals("forcesafesearch.google.com"), "Google .dz");
        verifier(f.decider("google.co.uk").action == Filtre.REECRIRE, "Google .co.uk");
        verifier(f.decider("mail.google.com").action == Filtre.TRANSMETTRE, "Gmail non touché");
        verifier(f.decider("forcesafesearch.google.com").action == Filtre.TRANSMETTRE, "pas de boucle");
        verifier("restrict.youtube.com".equals(f.decider("m.youtube.com").cible), "YouTube");
        verifier("strict.bing.com".equals(f.decider("www.bing.com").cible), "Bing");
        Filtre sans = new Filtre(Filtre.CLOUDFLARE_FAMILLE, false, Collections.<String>emptyList(), Collections.<String>emptyList());
        verifier(sans.decider("www.google.com").action == Filtre.TRANSMETTRE, "SafeSearch désactivable");
    }

    private static void reseaux() {
        Filtre f = new Filtre(Filtre.CLOUDFLARE_FAMILLE, true, Collections.<String>emptyList(),
            Collections.singletonList("x.com"), Arrays.asList("x", "telegram", "inconnu"));
        verifier(f.decider("x.com").action == Filtre.BLOQUER, "X bloqué même si autorisé");
        verifier(f.decider("pbs.twimg.com").action == Filtre.BLOQUER, "images X");
        verifier(f.decider("t.me").action == Filtre.BLOQUER, "Telegram web");
        verifier(f.decider("www.reddit.com").action == Filtre.TRANSMETTRE, "Reddit non coché");
        verifier(f.decider("box.com").action == Filtre.TRANSMETTRE, "pas de faux positif sur x.com");
        verifier(Filtre.NOMS_RESEAUX.size() == 9 && Filtre.RESEAUX.keySet().equals(Filtre.NOMS_RESEAUX.keySet()), "6 réseaux");
    }

    private static Config base() {
        Config k = new Config();
        k.delai = 30;
        k.recherche = true;
        k.bloques = "a.com\nb.com";
        k.autorises = "ok.org";
        k.reseaux = Config.ensemble("x", "reddit");
        return k;
    }

    private static void config() {
        verifier(!Config.affaiblit(base(), base()), "rien ne change");
        Config k = base(); k.delai = 60;
        verifier(!Config.affaiblit(base(), k), "délai plus long = renforcer");
        k = base(); k.delai = 15;
        verifier(Config.affaiblit(base(), k), "délai plus court");
        k = base(); k.recherche = false;
        verifier(Config.affaiblit(base(), k), "SafeSearch coupé");
        k = base(); k.reseaux = Config.ensemble("x");
        verifier(Config.affaiblit(base(), k), "réseau débloqué");
        k = base(); k.reseaux = Config.ensemble("x", "reddit", "tiktok");
        verifier(!Config.affaiblit(base(), k), "réseau ajouté");
        k = base(); k.bloques = "b.com";
        verifier(Config.affaiblit(base(), k), "site retiré du blocage");
        k = base(); k.bloques = "https://A.com/x b.com c.com";
        verifier(!Config.affaiblit(base(), k), "site ajouté au blocage (URL nettoyée)");
        k = base(); k.autorises = "ok.org\nnouveau.org";
        verifier(Config.affaiblit(base(), k), "site autorisé ajouté");
        k = base(); k.autorises = "";
        verifier(!Config.affaiblit(base(), k), "autorisation retirée = renforcer");
        k = base(); k.amont = "cleanbrowsing";
        verifier(!Config.affaiblit(base(), k), "changer de DNS familial");
        verifier(Config.delaiValide(240) && !Config.delaiValide(7), "délais permis");
        verifier(Config.libelleDelai(60).equals("1 سا") && Config.libelleDelai(15).equals("15 د"), "libellés");
    }

    private static void regles() {
        verifier(Regles.texteInterdit("افلام سكس"), "سكس");
        verifier(Regles.texteInterdit("أفلام إباحية"), "إباحية avec hamza");
        verifier(Regles.texteInterdit("سكسي"), "préfixe arabe");
        verifier(Regles.texteInterdit("xvideos.com"), "adresse");
        verifier(Regles.texteInterdit("https://www.sex-cam.net/x"), "URL avec tiret");
        verifier(Regles.texteInterdit("NUDE pics"), "mot latin, majuscules");
        verifier(Regles.texteInterdit("porno français"), "porno");
        verifier(Regles.texteInterdit("Pornhub"), "marque");
        verifier(!Regles.texteInterdit("Essex county weather"), "Essex");
        verifier(!Regles.texteInterdit("نيكل وتقنيك"), "pas de faux positif نيك");
        verifier(!Regles.texteInterdit("recette couscous"), "texte normal");
        verifier(!Regles.texteInterdit("مرحبا كيف راك"), "arabe normal");
        verifier(!Regles.texteInterdit(""), "vide");

        verifier(Regles.appliBloquee("com.zhiliaoapp.musically", Collections.<String>emptySet(), true), "TikTok via sections");
        verifier(!Regles.appliBloquee("com.zhiliaoapp.musically", Collections.<String>emptySet(), false), "TikTok libre");
        verifier(Regles.appliBloquee("org.telegram.messenger", Config.ensemble("telegram"), false), "Telegram app");
        verifier(!Regles.appliBloquee("com.whatsapp", Config.ensemble("telegram", "x"), true), "WhatsApp libre");

        verifier(Regles.ecranDangereux("com.android.settings", Arrays.asList("معلومات التطبيق", "درع", "إلغاء التثبيت"), false), "page appli AR");
        verifier(Regles.ecranDangereux("com.android.settings", Arrays.asList("درع", "Forcer l'arrêt"), false), "forcer l'arrêt FR");
        verifier(Regles.ecranDangereux("com.android.settings", Arrays.asList("درع", "Use درع"), true), "page accessibilité");
        verifier(Regles.ecranDangereux("com.google.android.packageinstaller", Arrays.asList("Uninstall درع?"), false), "boîte de désinstallation");
        verifier(!Regles.ecranDangereux("com.android.settings", Arrays.asList("درع", "Chrome", "WhatsApp"), false), "liste des applis");
        verifier(!Regles.ecranDangereux("com.android.settings", Arrays.asList("Chrome", "Uninstall"), true), "autre appli");
        verifier(!Regles.ecranDangereux("com.whatsapp", Arrays.asList("درع", "حذف"), true), "hors réglages");

        verifier(Regles.imageInterdite(new float[] {0, 0.1f, 0.1f, 0.75f, 0.05f}, false), "porno");
        verifier(!Regles.imageInterdite(new float[] {0.02f, 0, 0.96f, 0, 0.02f}, true), "neutre");
        verifier(!Regles.imageInterdite(new float[] {0, 0, 0.3f, 0.05f, 0.65f}, false), "sexy en mode normal");
        verifier(Regles.imageInterdite(new float[] {0, 0, 0.3f, 0.05f, 0.65f}, true), "sexy en mode strict");

        Config k = base();
        Config m = base(); m.ia = false;
        verifier(Config.affaiblit(k, m), "couper l'IA");
        m = base(); m.iaStricte = false;
        verifier(Config.affaiblit(k, m), "IA moins stricte");
        m = base(); m.garde = false;
        verifier(Config.affaiblit(k, m), "couper la garde");
        Config faible = base(); faible.mots = false;
        verifier(!Config.affaiblit(faible, base()), "réactiver = renforcer");
    }

    private static void maximum() {
        Config k = base();
        k.ia = false; k.garde = false; k.delai = 15;
        Config m = Config.maximum(k);
        verifier(!Config.affaiblit(k, m), "max ne fait que renforcer");
        verifier(m.reseaux.containsAll(Filtre.RESEAUX.keySet()) && m.delai == 60 && m.ia && m.iaStricte && m.garde, "max complet");
        Config long4 = base(); long4.delai = 240;
        verifier(Config.maximum(long4).delai == 240, "max garde un délai plus long");
        Filtre f = new Filtre(Filtre.CLOUDFLARE_FAMILLE, true, Collections.<String>emptyList(),
            Collections.<String>emptyList(), m.reseaux);
        verifier(f.decider("protonvpn.com").action == Filtre.BLOQUER, "site VPN");
        verifier(f.decider("www.torproject.org").action == Filtre.BLOQUER, "Tor");
        verifier(f.decider("cdn.discordapp.com").action == Filtre.BLOQUER, "Discord");
        verifier(Regles.appliBloquee("com.psiphon3", m.reseaux, false), "appli Psiphon");
        verifier(Regles.appliBloquee("com.cloudflare.onedotonedotonedotone", m.reseaux, false), "appli WARP");
        verifier(!Regles.appliBloquee("com.whatsapp", m.reseaux, true), "WhatsApp jamais bloqué");
        verifier(new Config().delai == 60, "délai par défaut 60");
    }

    private static void dns() {
        byte[] q = Dns.requete("WWW.Google.com", Dns.TYPE_A, 0x1234);
        Dns.Question qq = Dns.question(q, q.length);
        verifier(qq != null && qq.nom.equals("www.google.com") && qq.type == Dns.TYPE_A && qq.id == 0x1234, "lecture question");
        verifier(qq.fin == q.length, "fin de question");

        byte[] nx = Dns.nxdomain(q, qq);
        verifier((nx[2] & 0x80) != 0 && (nx[3] & 0x0f) == 3 && nx[0] == 0x12 && nx[1] == 0x34, "NXDOMAIN");
        verifier(Dns.question(nx, nx.length) == null, "une réponse n'est pas une question");

        List<byte[]> ips = Arrays.asList(new byte[] {(byte) 216, (byte) 239, 38, 120}, new byte[] {1, 2, 3, 4});
        byte[] r = Dns.avecAdresses(q, qq, ips, 300);
        verifier(Paquet.u16(r, 6) == 2, "nombre de réponses");
        Dns.Adresses a = Dns.adresses(r, r.length, Dns.TYPE_A);
        verifier(a.liste.size() == 2 && (a.liste.get(0)[0] & 0xff) == 216 && a.ttl == 300, "relecture des adresses");
        verifier(Dns.adresses(r, r.length, Dns.TYPE_AAAA).liste.isEmpty(), "pas d'AAAA");

        // Réponse amont avec CNAME puis A, noms compressés
        byte[] amont = {
            0x12, 0x34, (byte) 0x81, (byte) 0x80, 0, 1, 0, 2, 0, 0, 0, 0,
            3, 'w', 'w', 'w', 1, 'x', 3, 'c', 'o', 'm', 0, 0, 1, 0, 1,
            (byte) 0xc0, 12, 0, 5, 0, 1, 0, 0, 0, 60, 0, 4, 1, 'y', (byte) 0xc0, 16,
            (byte) 0xc0, 39, 0, 1, 0, 1, 0, 0, 0, 30, 0, 4, 10, 0, 0, 7,
        };
        Dns.Adresses b = Dns.adresses(amont, amont.length, Dns.TYPE_A);
        verifier(b.liste.size() == 1 && b.liste.get(0)[3] == 7 && b.ttl == 30, "CNAME ignoré, A gardé");

        int[] pos = {39};
        verifier("y.x.com".equals(Dns.lireNom(amont, amont.length, pos)) && pos[0] == 43, "nom compressé");
        byte[] boucle = {0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, (byte) 0xc0, 12, 0, 1, 0, 1};
        verifier(Dns.question(boucle, boucle.length) == null, "boucle de compression refusée");
        verifier(Dns.question(new byte[5], 5) == null, "message trop court");
    }

    private static void paquet() {
        byte[] dns = Dns.requete("example.com", Dns.TYPE_A, 7);
        Paquet.Udp4 q = new Paquet.Udp4();
        System.arraycopy(new byte[] {10, 111, (byte) 222, 2}, 0, q.source, 0, 4);
        System.arraycopy(new byte[] {10, 111, (byte) 222, 1}, 0, q.destination, 0, 4);
        q.portSource = 40000;
        q.portDestination = 53;
        q.donnees = dns;
        byte[] brut = Paquet.reponse(q, dns);
        verifier(Paquet.sommeControle(brut, 0, 20) == 0, "somme de contrôle IPv4");
        Paquet.Udp4 relu = Paquet.lire(brut, brut.length);
        verifier(relu != null && relu.portSource == 53 && relu.portDestination == 40000, "ports inversés");
        verifier(relu.source[3] == 1 && relu.destination[3] == 2, "adresses inversées");
        verifier(Arrays.equals(relu.donnees, dns), "charge utile");
        byte[] tcp = brut.clone();
        tcp[9] = 6;
        verifier(Paquet.lire(tcp, tcp.length) == null, "TCP ignoré");
        byte[] frag = brut.clone();
        frag[6] = 0x20;
        verifier(Paquet.lire(frag, frag.length) == null, "fragment ignoré");
        byte[] v6 = brut.clone();
        v6[0] = 0x60;
        verifier(Paquet.lire(v6, v6.length) == null, "IPv6 ignoré");
    }
}
