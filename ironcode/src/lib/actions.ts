import { all, get, put, uid } from './db';
import { bump } from './store';
import type { BodyLog, CustomFood, DailyCheck, FoodDay, FoodEntry, MealSlot } from './types';
import type { Food } from '../data/foods';
import { FOOD_BY_ID } from '../data/foods';
import { addDays, today } from './date';

/** Mise à jour partielle du suivi quotidien (sommeil, eau, ressenti…). */
export async function patchDaily(date: string, patch: Partial<DailyCheck>): Promise<DailyCheck> {
  const cur = (await get('daily', date)) ?? { date };
  const next = { ...cur, ...patch, date };
  await put('daily', next);
  bump();
  return next;
}
export async function addWater(date: string, ml: number): Promise<number> {
  const cur = (await get('daily', date)) ?? { date };
  const water = Math.max(0, (cur.waterMl ?? 0) + ml);
  await patchDaily(date, { waterMl: water });
  return water;
}

export async function getFoodDay(date: string): Promise<FoodDay> {
  return (await get('food', date)) ?? { date, entries: [], eatenSlots: [] };
}
export async function addFoodEntries(date: string, items: Omit<FoodEntry, 'id'>[]): Promise<void> {
  const d = await getFoodDay(date);
  d.entries.push(...items.map((i) => ({ ...i, id: uid() })));
  await put('food', d);
  bump();
}
export async function removeFoodEntry(date: string, id: string): Promise<void> {
  const d = await getFoodDay(date);
  d.entries = d.entries.filter((e) => e.id !== id);
  await put('food', d);
  bump();
}
export async function setSlotEaten(date: string, slot: MealSlot, items: { foodId: string; grams: number }[] | null): Promise<void> {
  const d = await getFoodDay(date);
  d.entries = d.entries.filter((e) => !(e.fromPlan && e.meal === slot));
  d.eatenSlots = d.eatenSlots.filter((s) => s !== slot);
  if (items) {
    d.eatenSlots.push(slot);
    d.entries.push(...items.map((i) => ({ id: uid(), foodId: i.foodId, grams: i.grams, meal: slot, fromPlan: true })));
  }
  await put('food', d);
  bump();
}

export function customToFood(c: CustomFood): Food {
  return { id: c.id, ar: c.name, cat: 'protein', kcal: c.kcal, p: c.p, c: c.c, f: c.f, fiber: c.fiber, roles: ['X'], allergens: [], icon: 'utensils', state: 'ready' };
}
export async function customFoodMap(): Promise<Record<string, Food>> {
  const list = await all('customFoods');
  return Object.fromEntries(list.map((c) => [c.id, customToFood(c)]));
}
export function foodById(id: string, custom: Record<string, Food> = {}): Food | undefined {
  return FOOD_BY_ID[id] ?? custom[id];
}

export async function saveBody(log: Partial<BodyLog> & { date: string }): Promise<void> {
  // Une seule entrée par jour : on fusionne
  const list = await all('body');
  const same = list.find((b) => b.date === log.date);
  const merged: BodyLog = { ...(same ?? { id: uid() }), ...log } as BodyLog;
  if (log.custom && same?.custom) merged.custom = { ...same.custom, ...log.custom };
  await put('body', merged);
  bump();
}

/** Série de jours consécutifs avec une séance terminée, en tolérant les jours de repos planifiés. */
export function streakWeeks(dates: string[]): number {
  const set = new Set(dates);
  let weeks = 0;
  let cursor = today();
  for (let w = 0; w < 52; w++) {
    let any = false;
    for (let d = 0; d < 7; d++) if (set.has(addDays(cursor, -d))) any = true;
    if (!any) break;
    weeks++;
    cursor = addDays(cursor, -7);
  }
  return weeks;
}

// ───────── Séances ─────────
import { kvDel, kvGet, kvSet, workoutsSorted } from './db';
import type { WorkoutLog } from './types';
import type { PlannedSession } from '../domain/program';
import { suggest } from '../domain/progression';
import { program, saveProgram, settings } from './store';

export async function startWorkout(session: PlannedSession, phase: WorkoutLog['phase']): Promise<WorkoutLog> {
  const existing = await kvGet<WorkoutLog>('activeWorkout');
  if (existing) return existing;
  const history = await workoutsSorted();
  const w: WorkoutLog = {
    id: uid(),
    date: today(),
    dayKey: session.key,
    dayTitle: session.ar,
    phase,
    deload: session.deload,
    startedAt: Date.now(),
    finishedAt: null,
    difficulty: null,
    notes: '',
    exercises: session.exercises.map(({ exercise, rx, slot }) => {
      const sg = suggest(exercise, rx, history, settings.value.weightIncrementKg);
      return {
        exerciseId: exercise.id,
        targetSets: rx.sets,
        repMin: rx.repMin,
        repMax: rx.repMax,
        targetRir: rx.rir,
        restSec: rx.restSec,
        slot,
        notes: '',
        pain: false,
        sets: Array.from({ length: rx.sets }, () => ({ weight: sg.weight, reps: null, rpe: null, done: false }))
      };
    })
  };
  await kvSet('activeWorkout', w);
  bump();
  return w;
}
export async function saveActive(w: WorkoutLog): Promise<void> {
  await kvSet('activeWorkout', w);
}
export async function discardActive(): Promise<void> {
  await kvDel('activeWorkout');
  bump();
}
export async function finishWorkout(w: WorkoutLog): Promise<WorkoutLog> {
  const done: WorkoutLog = {
    ...w,
    finishedAt: Date.now(),
    exercises: w.exercises.map((e) => ({ ...e, sets: e.sets.filter((s) => s.done || s.reps != null) })).filter((e) => e.sets.length)
  };
  await put('workouts', done);
  await kvDel('activeWorkout');
  const s = program.value;
  if (s) await saveProgram({ ...s, rotationIndex: s.rotationIndex + 1 });
  bump();
  return done;
}
