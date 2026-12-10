import { all, del, get, put } from './db';
import { bump } from './store';
import type { MediaAsset } from './types';

/**
 * Médiathèque des exercices.
 * 1) Vidéos originales fournies avec l'app : public/media/exercises/manifest.json
 *    { "<exerciseId>": { "src": "bench_press.mp4", "poster": "bench_press.webp", "credit": "…" } }
 * 2) Vidéos importées par l'utilisateur (filmées par lui ou son coach) : IndexedDB, store "media".
 * Aucune vidéo n'est simulée : sans fichier, l'app affiche l'animation schématique.
 */
export interface BundledVideo {
  src: string;
  poster?: string;
  credit?: string;
}
let manifest: Promise<Record<string, BundledVideo>> | null = null;
export function bundledManifest(): Promise<Record<string, BundledVideo>> {
  manifest ??= fetch('./media/exercises/manifest.json')
    .then((r) => (r.ok ? r.json() : {}))
    .catch(() => ({}));
  return manifest;
}
export async function bundledFor(id: string): Promise<BundledVideo | null> {
  const m = await bundledManifest();
  const v = m[id];
  return v ? { ...v, src: './media/exercises/' + v.src, poster: v.poster ? './media/exercises/' + v.poster : undefined } : null;
}

export const MAX_MEDIA_MB = 200;
export async function importMedia(exerciseId: string, file: File): Promise<void> {
  if (!/^video\/|^image\//.test(file.type)) throw new Error('نوع الملف غير مدعوم (فيديو أو صورة فقط).');
  if (file.size > MAX_MEDIA_MB * 1024 * 1024) throw new Error(`الملف أكبر من ${MAX_MEDIA_MB} ميغا.`);
  const asset: MediaAsset = { exerciseId, name: file.name, mime: file.type, blob: file, addedAt: Date.now(), kind: file.type.startsWith('video/') ? 'video' : 'image' };
  await put('media', asset);
  bump();
}
export async function getMedia(id: string): Promise<MediaAsset | undefined> {
  return get('media', id);
}
export async function removeMedia(id: string): Promise<void> {
  await del('media', id);
  bump();
}
export async function listMedia(): Promise<MediaAsset[]> {
  return all('media');
}
