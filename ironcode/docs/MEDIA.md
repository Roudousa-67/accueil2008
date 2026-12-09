# Vidéos d'exercices originales

L'application ne contient **aucune vidéo** pour l'instant et n'en simule pas. Chaque exercice affiche une animation schématique (SVG paramétrique, `src/domain/figure.ts`) tant qu'aucun fichier n'existe.

## Deux façons d'ajouter des vidéos

1. **Depuis l'app** (personnel) : page d'un exercice → « إضافة فيديو ». Le fichier (≤ 200 Mo) est stocké dans IndexedDB, sur l'appareil, et inclus dans la sauvegarde si « تضمين الصور والفيديوهات » est coché.
2. **Livrées avec l'app** : déposer les fichiers dans `public/media/exercises/` et les déclarer dans `manifest.json` :

```json
{
  "bench_press": { "src": "bench_press.mp4", "poster": "bench_press.webp", "credit": "فيديو أصلي — IRON CODE" }
}
```

La clé est l'`id` de l'exercice (`src/data/exercises.ts`).

## Cahier des charges de tournage (par exercice)

- Format : MP4 H.264, 1080×1350 (4:5) ou 1920×1080, 30 i/s, 6–12 s, boucle propre, sans son, ≤ 8 Mo.
- Angle : profil strict pour les mouvements sagittaux (squat, soulevé, développé, rowing), face pour élévations latérales et curls.
- Contenu dans l'ordre : position de départ (1 s immobile) → 2 répétitions au tempo de l'exercice → 1 répétition avec l'erreur principale (optionnelle, marquée en rouge au montage).
- Fond sombre uni, tenue sans logo, visage non obligatoire.
- Poster : image fixe WebP de la position de départ.
- Droits : vidéo tournée par vous ou cédée par écrit. Pas de contenu tiré de YouTube ou d'autres apps.
