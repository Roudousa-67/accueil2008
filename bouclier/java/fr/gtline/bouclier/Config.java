package fr.gtline.bouclier;

import java.util.Arrays;
import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.Set;

/** Photo des réglages. Sert à savoir si une modification affaiblit la protection. Java pur, testable hors Android. */
final class Config {
    static final int[] DELAIS = {0, 15, 30, 60, 240};

    String amont = "cloudflare";
    boolean recherche = true;
    String bloques = "";
    String autorises = "";
    int delai = 60; // minutes d'attente avant de pouvoir affaiblir la protection
    Set<String> reseaux = new LinkedHashSet<>();
    // Service d'accessibilité
    boolean ia = true;          // analyse des images à l'écran
    boolean iaStricte = true;   // compte aussi les images « sexy » (maillots, lingerie…)
    boolean sections = true;    // Reels, Shorts, TikTok
    boolean mots = true;        // mots interdits tapés ou dans la barre d'adresse
    boolean garde = true;       // empêche de couper ou désinstaller درع depuis les réglages

    static Set<String> domaines(String texte) {
        Set<String> s = new HashSet<>();
        for (String x : texte.split("[\\s,;]+")) {
            String n = Filtre.nettoyer(x);
            if (!n.isEmpty()) s.add(n);
        }
        return s;
    }

    /**
     * Vrai si passer de ancien à nouveau rend la protection plus faible : délai plus court, SafeSearch coupé,
     * réseau social débloqué, site retiré de la liste de blocage ou ajouté à la liste autorisée.
     */
    static boolean affaiblit(Config ancien, Config nouveau) {
        if (nouveau.delai < ancien.delai) return true;
        if (ancien.recherche && !nouveau.recherche) return true;
        if (!nouveau.reseaux.containsAll(ancien.reseaux)) return true;
        if ((ancien.ia && !nouveau.ia) || (ancien.iaStricte && !nouveau.iaStricte)) return true;
        if ((ancien.sections && !nouveau.sections) || (ancien.mots && !nouveau.mots)) return true;
        if (ancien.garde && !nouveau.garde) return true;
        if (!domaines(nouveau.bloques).containsAll(domaines(ancien.bloques))) return true;
        return !domaines(ancien.autorises).containsAll(domaines(nouveau.autorises));
    }

    /** Tout au maximum (« حجب كلش ») : ne fait que renforcer, donc ni attente ni PIN. */
    static Config maximum(Config k) {
        Config m = new Config();
        m.amont = k.amont;
        m.recherche = true;
        m.bloques = k.bloques;
        m.autorises = k.autorises;
        m.delai = Math.max(k.delai, 60);
        m.reseaux = new LinkedHashSet<>(k.reseaux);
        m.reseaux.addAll(Filtre.RESEAUX.keySet());
        m.ia = true;
        m.iaStricte = true;
        m.sections = true;
        m.mots = true;
        m.garde = true;
        return m;
    }

    static String libelleDelai(int minutes) {
        if (minutes == 0) return "بلا";
        if (minutes < 60) return minutes + " د";
        return (minutes / 60) + " سا";
    }

    static boolean delaiValide(int minutes) {
        for (int d : DELAIS) if (d == minutes) return true;
        return false;
    }

    static Set<String> ensemble(String... valeurs) {
        return new LinkedHashSet<>(Arrays.asList(valeurs));
    }
}
