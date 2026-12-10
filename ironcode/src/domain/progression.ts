import type { ExerciseLog, WorkoutLog } from '../lib/types.ts';
import type { Exercise } from '../data/exercises.ts';
import type { Prescription } from './program.ts';

/**
 * Surcharge progressive par « double progression » :
 * 1) monter les répétitions dans la fourchette, 2) quand toutes les séries atteignent le haut
 * de la fourchette avec un effort maîtrisé, augmenter la charge et repartir du bas.
 */
export interface Suggestion {
  kind: 'first' | 'increase' | 'reps' | 'hold' | 'reduce' | 'bodyweight';
  weight: number | null;
  repsTarget: string;
  text: string;
  last?: { date: string; sets: { w: number | null; r: number | null; rpe: number | null }[] };
}

export function increment(ex: Exercise, current: number, base = 2.5): number {
  if (ex.load === 'dumbbell') return current < 10 ? 1 : 2;
  if (ex.load === 'barbell') {
    const lower = ex.slots.some((s) => s === 'squat' || s === 'hinge' || s === 'glute');
    return lower ? base * 2 : base;
  }
  if (ex.load === 'machine' || ex.load === 'cable') return current < 30 ? 2.5 : 5;
  return 0;
}

export function roundTo(x: number, step: number): number {
  if (!step) return x;
  return Math.round(x / step) * step;
}

export function lastLogsFor(workouts: WorkoutLog[], exerciseId: string, n = 3): { date: string; log: ExerciseLog }[] {
  const out: { date: string; log: ExerciseLog }[] = [];
  const sorted = [...workouts].filter((w) => w.finishedAt).sort((a, b) => (a.date === b.date ? b.startedAt - a.startedAt : a.date < b.date ? 1 : -1));
  for (const w of sorted) {
    const e = w.exercises.find((x) => x.exerciseId === exerciseId && x.sets.some((s) => s.done));
    if (e) out.push({ date: w.date, log: e });
    if (out.length >= n) break;
  }
  return out;
}

export function suggest(ex: Exercise, rx: Prescription, workouts: WorkoutLog[], baseIncrement = 2.5): Suggestion {
  const hist = lastLogsFor(workouts, ex.id, 3);
  const range = `${rx.repMin}–${rx.repMax}`;
  const targetRpe = 10 - rx.rir;
  if (!hist.length) {
    if (ex.load === 'bodyweight') {
      return { kind: 'bodyweight', weight: null, repsTarget: range, text: `ابدأ بوزن جسمك: نفّذ ${range} تكرار مع ترك ${rx.rir} تكرارات في الاحتياط تقريباً. سجّل ما أنجزته.` };
    }
    return {
      kind: 'first',
      weight: null,
      repsTarget: range,
      text: `أول مرة: اختر وزناً تستطيع به ${rx.repMax} تكراراً بتقنية نظيفة مع بقاء ${rx.rir} تكرارات في الاحتياط (RPE ${targetRpe} تقريباً). ابدأ بمجموعة تجريبية خفيفة. سيتكيّف التطبيق مع ما تسجّله.`
    };
  }
  const prev = hist[0];
  const done = prev.log.sets.filter((s) => s.done);
  const last = { date: prev.date, sets: done.map((s) => ({ w: s.weight, r: s.reps, rpe: s.rpe })) };
  const working = done.filter((s) => s.reps != null);
  const w = Math.max(0, ...working.map((s) => s.weight ?? 0));
  const repsList = working.map((s) => s.reps ?? 0);
  const rpeList = working.map((s) => s.rpe).filter((x): x is number => x != null);
  const avgRpe = rpeList.length ? rpeList.reduce((a, b) => a + b, 0) / rpeList.length : null;
  const allTop = repsList.length >= Math.min(rx.sets, 2) && repsList.every((r) => r >= rx.repMax);
  const allMin = repsList.length > 0 && repsList.every((r) => r >= rx.repMin);
  const pain = prev.log.pain;

  if (pain) {
    return { kind: 'hold', weight: w || null, repsTarget: range, last, text: 'سجّلت ألماً في المرة الماضية: لا تزد الحمل. خفّف الوزن أو استبدل التمرين إذا عاد الألم، واستشر مختصاً إن استمر.' };
  }
  if (ex.load === 'bodyweight' || !w) {
    const best = Math.max(0, ...repsList);
    if (allTop) return { kind: 'reps', weight: null, repsTarget: `${rx.repMax}+`, last, text: `أكملت ${rx.repMax} في كل المجموعات: زِد الصعوبة (إبطاء النزول 3 ثوانٍ، توقف في الأسفل، أو أضف حِملاً).` };
    return { kind: 'reps', weight: null, repsTarget: `${Math.min(rx.repMax, best + 1)}`, last, text: `حاول إضافة تكرار واحد على الأقل مقارنة بالمرة الماضية (${best}).` };
  }
  if (allTop && (avgRpe == null || avgRpe <= targetRpe + 0.5)) {
    const inc = increment(ex, w, baseIncrement);
    const nw = roundTo(w + inc, ex.load === 'dumbbell' ? 1 : 0.5);
    return { kind: 'increase', weight: nw, repsTarget: `${rx.repMin}–${rx.repMin + 2}`, last, text: `أكملت أعلى الفئة (${rx.repMax}) في كل المجموعات: ارفع الوزن إلى ${nw} كغ وابدأ من ${rx.repMin} تكرارات.` };
  }
  if (allMin) {
    const target = Math.min(rx.repMax, Math.min(...repsList) + 1);
    return { kind: 'reps', weight: w, repsTarget: `${target}–${rx.repMax}`, last, text: `حافظ على ${w} كغ وحاول إضافة تكرار في المجموعات الأضعف (هدف ${target} على الأقل).` };
  }
  // Sous la fourchette : vérifier si c'est récurrent
  const prev2 = hist[1];
  const failedTwice = prev2 && prev2.log.sets.filter((s) => s.done && s.reps != null).every((s) => (s.reps ?? 0) < rx.repMin);
  if (failedTwice) {
    const nw = roundTo(w * 0.9, ex.load === 'dumbbell' ? 1 : 2.5);
    return { kind: 'reduce', weight: nw, repsTarget: range, last, text: `لم تصل إلى ${rx.repMin} تكرارات مرتين متتاليتين: خفّض الوزن إلى ${nw} كغ (−10٪) وأعد البناء. راجع نومك وأكلك أيضاً.` };
  }
  return { kind: 'hold', weight: w, repsTarget: range, last, text: `ابقَ على ${w} كغ واستهدف ${rx.repMin} تكرارات على الأقل في كل مجموعة.` };
}
