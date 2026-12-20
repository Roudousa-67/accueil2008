package fr.gtline.bouclier;

import android.content.Context;
import android.content.res.AssetFileDescriptor;
import android.graphics.Bitmap;

import org.tensorflow.lite.Interpreter;

import java.io.FileInputStream;
import java.io.IOException;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.MappedByteBuffer;
import java.nio.channels.FileChannel;

/**
 * Modèle d'images embarqué (GantMan nsfw_model, MobileNet V2 224×224, licence MIT). Tout se calcule sur le
 * téléphone : aucune image ne sort de l'appareil. À n'utiliser que depuis un seul fil.
 */
final class Analyseur {
    private static final int TAILLE = 224;

    private final Interpreter interprete;
    private final ByteBuffer entree = ByteBuffer.allocateDirect(TAILLE * TAILLE * 3 * 4).order(ByteOrder.nativeOrder());
    private final float[][] sortie = new float[1][5];
    private final int[] pixels = new int[TAILLE * TAILLE];

    Analyseur(Context c) throws IOException {
        MappedByteBuffer modele;
        try (AssetFileDescriptor fd = c.getAssets().openFd("nsfw.tflite");
             FileInputStream in = new FileInputStream(fd.getFileDescriptor())) {
            modele = in.getChannel().map(FileChannel.MapMode.READ_ONLY, fd.getStartOffset(), fd.getDeclaredLength());
        }
        Interpreter.Options o = new Interpreter.Options();
        o.setNumThreads(2);
        interprete = new Interpreter(modele, o);
    }

    /** Probabilités [dessins, hentai, neutre, porno, sexy] pour une zone carrée de l'image. */
    float[] classer(Bitmap image, int x, int y, int cote) {
        Bitmap zone = Bitmap.createBitmap(image, x, y, cote, cote);
        Bitmap petite = Bitmap.createScaledBitmap(zone, TAILLE, TAILLE, true);
        if (zone != image && zone != petite) zone.recycle();
        petite.getPixels(pixels, 0, TAILLE, 0, 0, TAILLE, TAILLE);
        if (petite != image) petite.recycle();
        entree.rewind();
        for (int p : pixels) {
            entree.putFloat(((p >> 16) & 0xff) / 255f);
            entree.putFloat(((p >> 8) & 0xff) / 255f);
            entree.putFloat((p & 0xff) / 255f);
        }
        entree.rewind();
        interprete.run(entree, sortie);
        return sortie[0].clone();
    }

    /**
     * Analyse l'écran entier puis trois carrés du haut en bas : une image adulte qui n'occupe qu'une partie de
     * l'écran (fil d'actualité) est ainsi vue à une taille suffisante.
     */
    boolean ecranInterdit(Bitmap ecran, boolean strict) {
        int l = ecran.getWidth();
        int h = ecran.getHeight();
        int cote = Math.min(l, h);
        if (cote < 32) return false;
        int[][] zones;
        if (h > l) {
            zones = new int[][] {{0, 0}, {0, (h - cote) / 2}, {0, h - cote}};
        } else {
            zones = new int[][] {{0, 0}, {(l - cote) / 2, 0}, {l - cote, 0}};
        }
        for (int[] z : zones) {
            if (Regles.imageInterdite(classer(ecran, z[0], z[1], cote), strict)) return true;
        }
        // écran entier, déformé en carré : rattrape une image coupée entre deux zones
        Bitmap carre = Bitmap.createScaledBitmap(ecran, cote, cote, true);
        boolean r = Regles.imageInterdite(classer(carre, 0, 0, cote), strict);
        if (carre != ecran) carre.recycle();
        return r;
    }

    void fermer() {
        interprete.close();
    }
}
