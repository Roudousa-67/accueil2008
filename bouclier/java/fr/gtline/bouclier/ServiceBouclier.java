package fr.gtline.bouclier;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.net.VpnService;
import android.os.Build;
import android.os.ParcelFileDescriptor;

import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.InetAddress;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.RejectedExecutionException;
import java.util.concurrent.atomic.AtomicLong;

/**
 * VPN local qui ne transporte que le DNS : chaque nom demandé par une appli passe par le Filtre, puis, s'il n'est
 * pas bloqué, est résolu par un DNS familial. Le reste du trafic ne passe pas par ici.
 */
public final class ServiceBouclier extends VpnService implements Runnable {
    static final String ARRETER = "fr.gtline.bouclier.ARRETER";
    static final String RECHARGER = "fr.gtline.bouclier.RECHARGER";

    private static final String DNS_FICTIF = "10.111.222.1";
    private static final String CANAL = "bouclier";

    /**
     * DNS publics connus : leurs adresses sont aussi envoyées dans le tunnel. Une appli qui les interroge directement
     * sur le port 53 est filtrée quand même, et le DNS chiffré (DoH/DoT) vers eux est coupé.
     */
    private static final String[] RESOLVEURS_V4 = {
        "8.8.8.8", "8.8.4.4", "1.1.1.1", "1.0.0.1", "9.9.9.9", "149.112.112.112",
        "208.67.222.222", "208.67.220.220", "94.140.14.14", "94.140.15.15",
        "76.76.2.0", "76.76.10.0", "45.90.28.0", "45.90.30.0", "185.222.222.222", "45.11.45.11",
    };
    private static final String[] RESOLVEURS_V6 = {
        "2001:4860:4860::8888", "2001:4860:4860::8844", "2606:4700:4700::1111", "2606:4700:4700::1001",
        "2620:fe::fe", "2620:fe::9", "2620:119:35::35", "2620:119:53::53",
        "2a10:50c0::ad1:ff", "2a10:50c0::ad2:ff",
    };

    /**
     * Plages d'adresses de Telegram (liste officielle core.telegram.org/resources/cidr.txt). L'appli Telegram se
     * connecte à ces adresses sans passer par le DNS : pour la bloquer, elles sont envoyées dans le tunnel et jetées.
     */
    private static final String[] TELEGRAM = {
        "91.108.56.0/22", "91.108.4.0/22", "91.108.8.0/22", "91.108.16.0/22", "91.108.12.0/22",
        "149.154.160.0/20", "91.105.192.0/23", "91.108.20.0/22", "185.76.151.0/24",
        "2001:b28:f23d::/48", "2001:b28:f23f::/48", "2001:67c:4e8::/48", "2001:b28:f23c::/48", "2a0a:f280::/32",
    };

    static volatile boolean enMarche;
    static final AtomicLong requetes = new AtomicLong();
    static final AtomicLong bloquees = new AtomicLong();

    private ParcelFileDescriptor tunnel;
    private FileOutputStream sortie;
    private FileInputStream entree;
    private Thread lecteur;
    private ExecutorService ouvriers;
    private volatile Filtre filtre;
    private boolean routesTelegram;

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String action = intent != null ? intent.getAction() : null;
        if (ARRETER.equals(action)) {
            arreter();
            stopSelf();
            return START_NOT_STICKY;
        }
        filtre = Reglages.filtre(this);
        boolean telegram = Reglages.config(this).reseaux.contains("telegram");
        if (tunnel != null && telegram != routesTelegram) arreter(); // les routes changent : nouveau tunnel
        if (tunnel == null) demarrer();
        else startForeground(1, notification("الحماية مفعّلة", "المواقع الإباحية محجوبة"));
        return START_STICKY;
    }

    private void demarrer() {
        startForeground(1, notification("الحماية مفعّلة", "المواقع الإباحية محجوبة"));
        Builder b = new Builder();
        b.setSession("درع");
        b.addAddress("10.111.222.2", 32);
        b.addDnsServer(DNS_FICTIF);
        b.addRoute(DNS_FICTIF, 32);
        for (String ip : RESOLVEURS_V4) b.addRoute(ip, 32);
        try {
            b.addAddress("fd00:6f2a:b0c1::2", 128);
            for (String ip : RESOLVEURS_V6) b.addRoute(ip, 128);
        } catch (IllegalArgumentException ignore) {
            // IPv6 indisponible : sans effet sur le filtrage DNS
        }
        routesTelegram = Reglages.config(this).reseaux.contains("telegram");
        if (routesTelegram) {
            for (String plage : TELEGRAM) {
                int i = plage.indexOf('/');
                try {
                    b.addRoute(plage.substring(0, i), Integer.parseInt(plage.substring(i + 1)));
                } catch (IllegalArgumentException ignore) {
                    // IPv6 indisponible
                }
            }
        }
        b.setBlocking(true);
        if (Build.VERSION.SDK_INT >= 29) b.setMetered(false);
        Intent ouvrir = new Intent(this, Principale.class);
        b.setConfigureIntent(PendingIntent.getActivity(this, 0, ouvrir, PendingIntent.FLAG_IMMUTABLE));
        try {
            tunnel = b.establish();
        } catch (Exception e) {
            tunnel = null;
        }
        if (tunnel == null) { // autorisation VPN absente ou retirée
            enMarche = false;
            stopForeground(true);
            stopSelf();
            return;
        }
        sortie = new FileOutputStream(tunnel.getFileDescriptor());
        entree = new FileInputStream(tunnel.getFileDescriptor());
        ouvriers = Executors.newFixedThreadPool(8);
        lecteur = new Thread(this, "bouclier-dns");
        lecteur.start();
        enMarche = true;
    }

    @Override
    public void run() {
        FileInputStream entree = this.entree;
        ExecutorService ouvriers = this.ouvriers;
        if (entree == null || ouvriers == null) return;
        byte[] tampon = new byte[32767];
        try {
            while (!Thread.currentThread().isInterrupted()) {
                int n = entree.read(tampon);
                if (n <= 0) continue;
                final Paquet.Udp4 p = Paquet.lire(tampon, n);
                if (p == null || p.portDestination != 53) continue; // tout le reste est jeté (DoH/DoT bloqués)
                try {
                    ouvriers.execute(() -> traiter(p));
                } catch (RejectedExecutionException fin) {
                    return;
                }
            }
        } catch (IOException fin) {
            // tunnel fermé
        }
    }

    private void traiter(Paquet.Udp4 p) {
        requetes.incrementAndGet();
        Filtre f = filtre;
        Dns.Question q = Dns.question(p.donnees, p.donnees.length);
        byte[] reponse;
        if (q == null) {
            reponse = demander(f, p.donnees);
        } else {
            Filtre.Decision d = f.decider(q.nom);
            if (d.action == Filtre.BLOQUER) {
                bloquees.incrementAndGet();
                reponse = Dns.nxdomain(p.donnees, q);
            } else if (d.action == Filtre.REECRIRE) {
                if (q.type == Dns.TYPE_A || q.type == Dns.TYPE_AAAA) {
                    byte[] r = demander(f, Dns.requete(d.cible, q.type, q.id));
                    if (r == null) {
                        reponse = Dns.servfail(p.donnees, q);
                    } else {
                        Dns.Adresses a = Dns.adresses(r, r.length, q.type);
                        reponse = Dns.avecAdresses(p.donnees, q, a.liste, a.ttl);
                    }
                } else {
                    reponse = Dns.vide(p.donnees, q); // ex. enregistrements HTTPS : pas d'adresse de contournement
                }
            } else {
                reponse = demander(f, p.donnees);
                if (reponse == null) reponse = Dns.servfail(p.donnees, q);
            }
        }
        if (reponse != null) ecrire(Paquet.reponse(p, reponse));
    }

    /** Interroge le DNS familial, hors du tunnel. Jamais de repli vers un DNS non filtré. */
    private byte[] demander(Filtre f, byte[] message) {
        for (String serveur : f.amont) {
            DatagramSocket s = null;
            try {
                s = new DatagramSocket();
                if (!protect(s)) continue;
                s.setSoTimeout(2500);
                s.send(new DatagramPacket(message, message.length, InetAddress.getByName(serveur), 53));
                byte[] t = new byte[4096];
                DatagramPacket r = new DatagramPacket(t, t.length);
                s.receive(r);
                if (r.getLength() < 12 || t[0] != message[0] || t[1] != message[1]) continue;
                byte[] res = new byte[r.getLength()];
                System.arraycopy(t, 0, res, 0, res.length);
                return res;
            } catch (IOException e) {
                // serveur suivant
            } finally {
                if (s != null) s.close();
            }
        }
        return null;
    }

    private synchronized void ecrire(byte[] paquet) {
        try {
            if (sortie != null) sortie.write(paquet);
        } catch (IOException ignore) {
            // tunnel en cours de fermeture
        }
    }

    private synchronized void arreter() {
        enMarche = false;
        if (lecteur != null) lecteur.interrupt();
        lecteur = null;
        if (ouvriers != null) ouvriers.shutdownNow();
        ouvriers = null;
        try {
            if (tunnel != null) tunnel.close();
        } catch (IOException ignore) {
        }
        tunnel = null;
        sortie = null;
        entree = null;
        stopForeground(true);
    }

    @Override
    public void onRevoke() {
        arreter();
        if (Reglages.actif(this)) {
            NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
            nm.notify(2, notification("الحماية توقفات", "تطبيق VPN آخر خذا البلاصة أو تنحّا الإذن. افتح درع باش تعاود تشغلها."));
        }
        stopSelf();
    }

    @Override
    public void onDestroy() {
        arreter();
        super.onDestroy();
    }

    private Notification notification(String titre, String texte) {
        Notification.Builder n;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
            nm.createNotificationChannel(new NotificationChannel(CANAL, "درع", NotificationManager.IMPORTANCE_LOW));
            n = new Notification.Builder(this, CANAL);
        } else {
            n = new Notification.Builder(this);
        }
        PendingIntent pi = PendingIntent.getActivity(this, 0, new Intent(this, Principale.class), PendingIntent.FLAG_IMMUTABLE);
        return n.setContentTitle(titre)
            .setContentText(texte)
            .setSmallIcon(android.R.drawable.ic_lock_lock)
            .setContentIntent(pi)
            .setOngoing(true)
            .build();
    }
}
