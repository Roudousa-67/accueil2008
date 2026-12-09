import { all, clearStore, db, STORES, type StoreName } from './db';
import { deriveAesKey, decrypt, encrypt, fromB64, randomBytes, toB64 } from './crypto';
import type { BodyLog, WorkoutLog } from './types';
import { EXERCISE_BY_ID } from '../data/exercises';

const FORMAT = 'iron-code-backup';
const VERSION = 1;

interface BackupFile {
  format: string;
  version: number;
  createdAt: string;
  encrypted: boolean;
  salt?: string;
  iv?: number[];
  payload: string; // JSON (ou chiffré base64)
}

async function blobToB64(b: Blob): Promise<string> {
  return toB64(await b.arrayBuffer());
}

/** Exporte toutes les données locales. Photos et vidéos optionnelles (fichier plus lourd). */
export async function exportBackup(opts: { includeMedia: boolean; passphrase?: string }): Promise<Blob> {
  const d = await db();
  const data: Record<string, unknown> = {};
  for (const s of STORES) {
    if (s === 'kv') {
      const keys = await d.getAllKeys('kv');
      const kv: Record<string, unknown> = {};
      for (const k of keys) {
        const v = await d.get('kv', k);
        // la clé API n'est jamais exportée
        if (k === 'settings' && v && typeof v === 'object') {
          const { anthropicKey: _omit, ...rest } = v as Record<string, unknown>;
          void _omit;
          kv[String(k)] = rest;
        } else kv[String(k)] = v;
      }
      data.kv = kv;
      continue;
    }
    if (s === 'photos') {
      if (!opts.includeMedia) continue;
      data.photos = (await all('photos')).map((p) => ({ ...p, data: toB64(p.data) }));
      continue;
    }
    if (s === 'media') {
      if (!opts.includeMedia) continue;
      const list = await all('media');
      data.media = await Promise.all(list.map(async (m) => ({ ...m, blob: await blobToB64(m.blob) })));
      continue;
    }
    data[s] = await all(s as Exclude<StoreName, 'kv'>);
  }
  let payload = JSON.stringify(data);
  const file: BackupFile = { format: FORMAT, version: VERSION, createdAt: new Date().toISOString(), encrypted: false, payload: '' };
  if (opts.passphrase) {
    const salt = toB64(randomBytes(16));
    const key = await deriveAesKey(opts.passphrase, salt);
    const out = await encrypt(key, new TextEncoder().encode(payload).buffer as ArrayBuffer);
    file.encrypted = true;
    file.salt = salt;
    file.iv = out.iv;
    payload = toB64(out.data);
  }
  file.payload = payload;
  return new Blob([JSON.stringify(file)], { type: 'application/json' });
}

export async function readBackup(text: string, passphrase?: string): Promise<Record<string, unknown>> {
  const file = JSON.parse(text) as BackupFile;
  if (file.format !== FORMAT) throw new Error('هذا الملف ليس نسخة احتياطية من SINOU GYM.');
  let payload = file.payload;
  if (file.encrypted) {
    if (!passphrase) throw new Error('هذه النسخة مشفّرة: أدخل كلمة المرور.');
    const key = await deriveAesKey(passphrase, file.salt!);
    try {
      const buf = await decrypt(key, file.iv!, fromB64(payload).buffer);
      payload = new TextDecoder().decode(buf);
    } catch {
      throw new Error('كلمة المرور غير صحيحة.');
    }
  }
  return JSON.parse(payload);
}

/** Remplace toutes les données locales par celles de la sauvegarde. */
export async function restoreBackup(data: Record<string, unknown>): Promise<void> {
  const d = await db();
  for (const s of STORES) {
    if (!(s in data)) continue;
    await clearStore(s);
    if (s === 'kv') {
      for (const [k, v] of Object.entries(data.kv as Record<string, unknown>)) await d.put('kv', v, k);
      continue;
    }
    const rows = data[s] as Record<string, unknown>[];
    for (const r of rows) {
      if (s === 'photos') r.data = fromB64(r.data as string).buffer;
      if (s === 'media') r.blob = new Blob([fromB64(r.blob as string)], { type: r.mime as string });
      await d.put(s as Exclude<StoreName, 'kv'>, r as never);
    }
  }
}

export const isNative = (): boolean => !!(globalThis as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.();

/** Navigateur : téléchargement classique. APK Android : fichier temporaire + feuille de partage (Drive, Fichiers, e-mail…). */
export async function download(blob: Blob, name: string): Promise<void> {
  if (isNative()) {
    const [{ Filesystem, Directory }, { Share }] = await Promise.all([import('@capacitor/filesystem'), import('@capacitor/share')]);
    const data = toB64(await blob.arrayBuffer());
    const { uri } = await Filesystem.writeFile({ path: name, data, directory: Directory.Cache });
    await Share.share({ title: name, files: [uri], dialogTitle: 'حفظ أو إرسال الملف' });
    return;
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function csv(rows: (string | number | null | undefined)[][]): Blob {
  const text = rows.map((r) => r.map((c) => (c == null ? '' : /[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(',')).join('\n');
  return new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' });
}

export function workoutsCsv(list: WorkoutLog[]): Blob {
  const rows: (string | number | null)[][] = [['date', 'session', 'phase', 'exercise', 'set', 'weight_kg', 'reps', 'rpe', 'pain', 'notes']];
  for (const w of list)
    for (const e of w.exercises)
      e.sets.forEach((s, i) => {
        if (s.done) rows.push([w.date, w.dayTitle, w.phase, EXERCISE_BY_ID[e.exerciseId]?.en ?? e.exerciseId, i + 1, s.weight, s.reps, s.rpe, e.pain ? 1 : 0, e.notes]);
      });
  return csv(rows);
}

export function bodyCsv(list: BodyLog[]): Blob {
  const rows: (string | number | undefined)[][] = [['date', 'weight', 'chest', 'waist', 'hips', 'arm', 'thigh', 'calf', 'neck']];
  for (const b of list) rows.push([b.date, b.weight, b.chest, b.waist, b.hips, b.arm, b.thigh, b.calf, b.neck]);
  return csv(rows);
}
