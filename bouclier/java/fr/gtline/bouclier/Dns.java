package fr.gtline.bouclier;

import java.io.ByteArrayOutputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/** Lecture des questions DNS et fabrication des réponses (blocage, réécriture). Java pur, testable hors Android. */
final class Dns {
    private Dns() {}

    static final int TYPE_A = 1;
    static final int TYPE_AAAA = 28;

    static final class Question {
        int id;
        String nom;
        int type;
        int fin; // position juste après la question
    }

    static Question question(byte[] m, int longueur) {
        if (m == null || longueur < 12) return null;
        if ((m[2] & 0x80) != 0) return null; // c'est une réponse, pas une question
        if (Paquet.u16(m, 4) != 1) return null;
        int[] pos = {12};
        String nom = lireNom(m, longueur, pos);
        if (nom == null || pos[0] + 4 > longueur) return null;
        Question q = new Question();
        q.id = Paquet.u16(m, 0);
        q.nom = nom;
        q.type = Paquet.u16(m, pos[0]);
        q.fin = pos[0] + 4;
        return q;
    }

    static String lireNom(byte[] m, int longueur, int[] pos) {
        StringBuilder sb = new StringBuilder();
        int p = pos[0];
        int retour = -1;
        int sauts = 0;
        while (true) {
            if (p >= longueur) return null;
            int l = m[p] & 0xff;
            if (l == 0) {
                p++;
                break;
            }
            if ((l & 0xc0) == 0xc0) {
                if (p + 1 >= longueur || ++sauts > 16) return null;
                if (retour < 0) retour = p + 2;
                p = ((l & 0x3f) << 8) | (m[p + 1] & 0xff);
                continue;
            }
            if ((l & 0xc0) != 0 || p + 1 + l > longueur) return null;
            if (sb.length() > 0) sb.append('.');
            for (int i = 0; i < l; i++) sb.append((char) (m[p + 1 + i] & 0xff));
            p += 1 + l;
            if (sb.length() > 253) return null;
        }
        pos[0] = retour >= 0 ? retour : p;
        return sb.toString().toLowerCase(Locale.ROOT);
    }

    private static int sauterNom(byte[] m, int longueur, int p) {
        while (p < longueur) {
            int l = m[p] & 0xff;
            if (l == 0) return p + 1;
            if ((l & 0xc0) == 0xc0) return p + 2;
            p += 1 + l;
        }
        return -1;
    }

    /** En-tête de réponse + la question d'origine, sans aucune autre section. */
    private static byte[] entete(byte[] q, Question qq, int rcode, int reponses) {
        byte[] r = new byte[qq.fin];
        System.arraycopy(q, 0, r, 0, qq.fin);
        r[2] = (byte) (0x80 | (q[2] & 0x79)); // QR=1, opcode et RD conservés, AA=0, TC=0
        r[3] = (byte) (0x80 | (rcode & 0x0f)); // RA=1
        Paquet.e16(r, 4, 1);
        Paquet.e16(r, 6, reponses);
        Paquet.e16(r, 8, 0);
        Paquet.e16(r, 10, 0);
        return r;
    }

    /** « Ce domaine n'existe pas » : le site ne s'ouvre pas. */
    static byte[] nxdomain(byte[] q, Question qq) {
        return entete(q, qq, 3, 0);
    }

    /** Réponse vide (aucune adresse) mais sans erreur. */
    static byte[] vide(byte[] q, Question qq) {
        return entete(q, qq, 0, 0);
    }

    /** Échec du serveur : jamais de repli vers un DNS non filtré. */
    static byte[] servfail(byte[] q, Question qq) {
        return entete(q, qq, 2, 0);
    }

    /** Réponse avec les adresses données, attachées au nom de la question. */
    static byte[] avecAdresses(byte[] q, Question qq, List<byte[]> adresses, int ttl) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] h = entete(q, qq, 0, adresses.size());
        out.write(h, 0, h.length);
        for (byte[] a : adresses) {
            byte[] e = new byte[12];
            e[0] = (byte) 0xc0;
            e[1] = 0x0c; // pointeur vers le nom de la question
            Paquet.e16(e, 2, qq.type);
            Paquet.e16(e, 4, 1);
            e[6] = (byte) (ttl >>> 24);
            e[7] = (byte) (ttl >>> 16);
            e[8] = (byte) (ttl >>> 8);
            e[9] = (byte) ttl;
            Paquet.e16(e, 10, a.length);
            out.write(e, 0, 12);
            out.write(a, 0, a.length);
        }
        return out.toByteArray();
    }

    /** Fabrique une question DNS pour un autre nom (réécriture SafeSearch). */
    static byte[] requete(String nom, int type, int id) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] h = new byte[12];
        Paquet.e16(h, 0, id);
        h[2] = 0x01; // RD
        Paquet.e16(h, 4, 1);
        out.write(h, 0, 12);
        for (String etiquette : nom.split("\\.")) {
            if (etiquette.isEmpty()) continue;
            out.write(etiquette.length());
            for (int i = 0; i < etiquette.length(); i++) out.write(etiquette.charAt(i));
        }
        out.write(0);
        byte[] t = new byte[4];
        Paquet.e16(t, 0, type);
        Paquet.e16(t, 2, 1);
        out.write(t, 0, 4);
        return out.toByteArray();
    }

    static final class Adresses {
        final List<byte[]> liste = new ArrayList<>();
        int ttl = 300;
    }

    /** Extrait les adresses (A ou AAAA) d'une réponse, en ignorant les CNAME intermédiaires. */
    static Adresses adresses(byte[] r, int longueur, int type) {
        Adresses res = new Adresses();
        if (r == null || longueur < 12) return res;
        int qd = Paquet.u16(r, 4);
        int an = Paquet.u16(r, 6);
        int p = 12;
        for (int i = 0; i < qd && p >= 0; i++) {
            p = sauterNom(r, longueur, p);
            if (p >= 0) p += 4;
        }
        int ttlMin = Integer.MAX_VALUE;
        for (int i = 0; i < an && p >= 0 && p < longueur; i++) {
            p = sauterNom(r, longueur, p);
            if (p < 0 || p + 10 > longueur) break;
            int t = Paquet.u16(r, p);
            long ttl = ((r[p + 4] & 0xffL) << 24) | ((r[p + 5] & 0xff) << 16) | ((r[p + 6] & 0xff) << 8) | (r[p + 7] & 0xff);
            int rdlen = Paquet.u16(r, p + 8);
            p += 10;
            if (p + rdlen > longueur) break;
            if (t == type && ((type == TYPE_A && rdlen == 4) || (type == TYPE_AAAA && rdlen == 16))) {
                byte[] a = new byte[rdlen];
                System.arraycopy(r, p, a, 0, rdlen);
                res.liste.add(a);
                ttlMin = (int) Math.min(ttlMin, Math.min(ttl, 3600));
            }
            p += rdlen;
        }
        if (ttlMin != Integer.MAX_VALUE) res.ttl = ttlMin;
        return res;
    }
}
