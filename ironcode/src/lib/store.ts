import { computed, signal } from '@preact/signals';
import { kvGet, kvSet } from './db';
import type { Profile, ProgramState, Settings } from './types';
import { computeTargets, type Targets } from '../domain/nutrition';
import { startingPhase } from '../domain/program';
import { today } from './date';

export const ready = signal(false);
export const profile = signal<Profile | null>(null);
export const program = signal<ProgramState | null>(null);
export const DEFAULT_SETTINGS: Settings = {
  encryptPhotos: false,
  blurPhotos: true,
  restTimerSound: true,
  restTimerVibrate: true,
  coachEngine: 'local',
  weightIncrementKg: 2.5,
  backgroundsEnabled: true
};
export const settings = signal<Settings>(DEFAULT_SETTINGS);
/** Clé AES dérivée du PIN, gardée en mémoire seulement pendant la session. */
export const photoKey = signal<CryptoKey | null>(null);
export const locked = signal(false);
/** Incrémenté après chaque écriture importante : les pages s'y abonnent pour se recharger. */
export const dataVersion = signal(0);
export function bump(): void {
  dataVersion.value++;
}

export const targets = computed<Targets | null>(() => (profile.value ? computeTargets(profile.value) : null));

export async function loadState(): Promise<void> {
  profile.value = (await kvGet<Profile>('profile')) ?? null;
  program.value = (await kvGet<ProgramState>('program')) ?? null;
  settings.value = { ...DEFAULT_SETTINGS, ...((await kvGet<Settings>('settings')) ?? {}) };
  locked.value = !!settings.value.pinHash;
  ready.value = true;
}

export async function saveProfile(p: Profile): Promise<void> {
  profile.value = p;
  await kvSet('profile', p);
  if (!program.value) {
    const ph = startingPhase(p.experience);
    await saveProgram({ phase: ph, phaseStartedAt: today(), rotationIndex: 0, history: [{ phase: ph, startedAt: today() }] });
  }
  bump();
}
export async function saveProgram(s: ProgramState): Promise<void> {
  program.value = s;
  await kvSet('program', s);
  bump();
}
export async function saveSettings(patch: Partial<Settings>): Promise<void> {
  settings.value = { ...settings.value, ...patch };
  await kvSet('settings', settings.value);
}

// ───────── Toasts ─────────
export interface Toast {
  id: number;
  text: string;
  kind: 'ok' | 'err' | 'info';
}
export const toasts = signal<Toast[]>([]);
let tid = 0;
export function toast(text: string, kind: Toast['kind'] = 'ok'): void {
  const id = ++tid;
  toasts.value = [...toasts.value, { id, text, kind }];
  setTimeout(() => (toasts.value = toasts.value.filter((t) => t.id !== id)), 2800);
}
