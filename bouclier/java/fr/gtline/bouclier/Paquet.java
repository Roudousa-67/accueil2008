package fr.gtline.bouclier;

/** Lecture et écriture des paquets IPv4/UDP qui passent par l'interface VPN. Java pur, testable hors Android. */
final class Paquet {
    private Paquet() {}

    static final class Udp4 {
        final byte[] source = new byte[4];
        final byte[] destination = new byte[4];
        int portSource;
        int portDestination;
        byte[] donnees;
    }

    static int u16(byte[] b, int i) {
        return ((b[i] & 0xff) << 8) | (b[i + 1] & 0xff);
    }

    static void e16(byte[] b, int i, int v) {
        b[i] = (byte) (v >>> 8);
        b[i + 1] = (byte) v;
    }

    /** Renvoie le datagramme UDP contenu dans un paquet IPv4, ou null pour tout le reste (IPv6, TCP, fragments…). */
    static Udp4 lire(byte[] b, int longueur) {
        if (longueur < 28 || ((b[0] >> 4) & 0x0f) != 4) return null;
        int ihl = (b[0] & 0x0f) * 4;
        if (ihl < 20 || longueur < ihl + 8) return null;
        if ((b[9] & 0xff) != 17) return null;
        int fragment = u16(b, 6);
        if ((fragment & 0x3fff) != 0) return null; // fragment ou « more fragments »
        int total = Math.min(longueur, u16(b, 2));
        int longueurUdp = u16(b, ihl + 4);
        int taille = Math.min(longueurUdp - 8, total - ihl - 8);
        if (taille <= 0) return null;
        Udp4 p = new Udp4();
        System.arraycopy(b, 12, p.source, 0, 4);
        System.arraycopy(b, 16, p.destination, 0, 4);
        p.portSource = u16(b, ihl);
        p.portDestination = u16(b, ihl + 2);
        p.donnees = new byte[taille];
        System.arraycopy(b, ihl + 8, p.donnees, 0, taille);
        return p;
    }

    /** Construit la réponse IPv4/UDP à renvoyer à l'appli qui a posé la question (adresses et ports inversés). */
    static byte[] reponse(Udp4 question, byte[] dns) {
        int total = 28 + dns.length;
        byte[] b = new byte[total];
        b[0] = 0x45;
        e16(b, 2, total);
        b[6] = 0x40; // ne pas fragmenter
        b[8] = 64;
        b[9] = 17;
        System.arraycopy(question.destination, 0, b, 12, 4);
        System.arraycopy(question.source, 0, b, 16, 4);
        e16(b, 10, sommeControle(b, 0, 20));
        e16(b, 20, question.portDestination);
        e16(b, 22, question.portSource);
        e16(b, 24, 8 + dns.length);
        // somme de contrôle UDP à 0 : autorisée en IPv4
        System.arraycopy(dns, 0, b, 28, dns.length);
        return b;
    }

    static int sommeControle(byte[] b, int debut, int longueur) {
        long s = 0;
        for (int i = debut; i < debut + longueur - 1; i += 2) s += u16(b, i);
        if ((longueur & 1) != 0) s += (b[debut + longueur - 1] & 0xff) << 8;
        while ((s >> 16) != 0) s = (s & 0xffff) + (s >> 16);
        return (int) (~s & 0xffff);
    }
}
