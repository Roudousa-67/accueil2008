import { useEffect, useState } from 'preact/hooks';
import { all, bodySorted, get, kvGet, workoutsSorted } from './db';
import { dataVersion, profile, program } from './store';
import type { BodyLog, DailyCheck, FoodDay, MealPlanDay, ProgramState, Profile, WorkoutLog } from './types';
import { buildSession, isDeloadWeek, weekInPhase, type PlannedSession } from '../domain/program';
import { parse, today } from './date';

/** Charge une donnée asynchrone et la recharge quand `dataVersion` change. */
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[] = []): T | undefined {
  const [v, setV] = useState<T | undefined>(undefined);
  const ver = dataVersion.value;
  useEffect(() => {
    let alive = true;
    fn().then((x) => alive && setV(x));
    return () => {
      alive = false;
    };
  }, [ver, ...deps]);
  return v;
}

export function useWorkouts(): WorkoutLog[] | undefined {
  return useAsync(workoutsSorted);
}
export function useBody(): BodyLog[] | undefined {
  return useAsync(bodySorted);
}
export function useChecks(): DailyCheck[] | undefined {
  return useAsync(async () => (await all('daily')).sort((a, b) => (a.date < b.date ? -1 : 1)));
}
export function useDaily(date: string): DailyCheck | null | undefined {
  return useAsync(async () => (await get('daily', date)) ?? null, [date]);
}
export function useFoodDay(date: string): FoodDay | null | undefined {
  return useAsync(async () => (await get('food', date)) ?? null, [date]);
}
export function usePlan(date: string): MealPlanDay | null | undefined {
  return useAsync(async () => (await get('plans', date)) ?? null, [date]);
}
export function useActiveWorkout(): WorkoutLog | null | undefined {
  return useAsync(async () => (await kvGet<WorkoutLog>('activeWorkout')) ?? null);
}

export function isTrainingDay(p: Profile, dateIso: string): boolean {
  return p.trainingWeekdays.includes(parse(dateIso).getDay());
}

export function currentSession(p: Profile, s: ProgramState, dateIso = today()): PlannedSession & { week: number } {
  const week = weekInPhase(s.phaseStartedAt, dateIso);
  const deload = isDeloadWeek(s.phase, week);
  return { ...buildSession(p, s.phase, s.rotationIndex, deload), week };
}

export function useProfile(): { profile: Profile; program: ProgramState } | null {
  const p = profile.value;
  const s = program.value;
  return p && s ? { profile: p, program: s } : null;
}
