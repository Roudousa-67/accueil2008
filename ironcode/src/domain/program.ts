import type { EquipmentAccess, Goal, Injury, PhaseId, Profile, WorkoutLog } from '../lib/types.ts';
import { addDays } from '../lib/date.ts';
import { EXERCISES, isTimed, type Equip, type Exercise, type Slot } from '../data/exercises.ts';

export interface PhaseInfo {
  id: PhaseId;
  code: string;
  en: string;
  ar: string;
  focus: string;
  minWeeks: number;
  deloadEvery: number | null; // semaine de décharge
}

export const PHASES: PhaseInfo[] = [
  { id: 1, code: 'PHASE 01', en: 'Beginner Foundation', ar: 'أساس المبتدئ', focus: 'تعلّم التقنية الصحيحة، تقوية الأوتار والمفاصل، وبناء عادة التدريب. أوزان معتدلة مع 3–4 تكرارات في الاحتياط.', minWeeks: 4, deloadEvery: null },
  { id: 2, code: 'PHASE 02', en: 'Muscle Adaptation', ar: 'تكيّف العضلات', focus: 'زيادة الحجم التدريبي تدريجياً وتثبيت التقدم في الأوزان مع 2–3 تكرارات في الاحتياط.', minWeeks: 6, deloadEvery: 6 },
  { id: 3, code: 'PHASE 03', en: 'Progressive Hypertrophy', ar: 'تضخيم تدريجي', focus: 'تقدّم مزدوج (تكرارات ثم وزن) قريباً من الفشل العضلي، مع أسبوع تخفيف كل 5 أسابيع.', minWeeks: 8, deloadEvery: 5 },
  { id: 4, code: 'PHASE 04', en: 'Advanced Development', ar: 'تطوير متقدم', focus: 'تناوب بين أيام ثقيلة وأيام حجم، وتمارين عزل أقرب للفشل، مع تخفيف دوري.', minWeeks: 8, deloadEvery: 5 },
  { id: 5, code: 'PHASE 05', en: 'Personal Goal Optimization', ar: 'تحسين حسب الهدف', focus: 'برمجة مخصصة لهدفك الأساسي (قوة، تضخيم، تنشيف أو إعادة تشكيل).', minWeeks: 0, deloadEvery: 5 }
];

export interface Prescription {
  sets: number;
  repMin: number;
  repMax: number;
  rir: number;
  restSec: number;
}

/** Séries × répétitions selon la phase, le type d'exercice et l'objectif. */
export function prescribe(phase: PhaseId, ex: Exercise, goal: Goal, variant: 'A' | 'B', deload: boolean): Prescription {
  const compound = ex.mechanics === 'compound';
  const main = compound && ['squat', 'hinge', 'hpush', 'vpush', 'hpull', 'vpull'].some((s) => ex.slots.includes(s as Slot));
  let p: Prescription;
  switch (phase) {
    case 1:
      p = compound ? { sets: 3, repMin: 10, repMax: 12, rir: 3, restSec: 120 } : { sets: 2, repMin: 12, repMax: 15, rir: 3, restSec: 75 };
      break;
    case 2:
      p = compound ? { sets: 3, repMin: 8, repMax: 12, rir: 2, restSec: 120 } : { sets: 3, repMin: 10, repMax: 15, rir: 2, restSec: 75 };
      break;
    case 3:
      p = compound ? { sets: 3, repMin: 6, repMax: 10, rir: 2, restSec: 150 } : { sets: 3, repMin: 10, repMax: 15, rir: 1, restSec: 75 };
      if (main && variant === 'B') p = { sets: 3, repMin: 8, repMax: 12, rir: 2, restSec: 120 };
      break;
    case 4:
      p = compound
        ? variant === 'A'
          ? { sets: 4, repMin: 5, repMax: 8, rir: 2, restSec: 180 }
          : { sets: 3, repMin: 8, repMax: 12, rir: 1, restSec: 120 }
        : { sets: 3, repMin: 10, repMax: 20, rir: 0, restSec: 75 };
      break;
    default: {
      if (goal === 'strength') p = main ? { sets: 4, repMin: 3, repMax: 6, rir: 2, restSec: 210 } : compound ? { sets: 3, repMin: 6, repMax: 10, rir: 2, restSec: 150 } : { sets: 3, repMin: 8, repMax: 12, rir: 1, restSec: 90 };
      else if (goal === 'fat_loss') p = compound ? { sets: 3, repMin: 6, repMax: 10, rir: 2, restSec: 150 } : { sets: 2, repMin: 12, repMax: 15, rir: 1, restSec: 60 };
      else if (goal === 'recomp') p = compound ? { sets: 3, repMin: 6, repMax: 10, rir: 1, restSec: 150 } : { sets: 3, repMin: 10, repMax: 15, rir: 1, restSec: 75 };
      else p = compound ? { sets: 4, repMin: 6, repMax: 10, rir: 1, restSec: 150 } : { sets: 4, repMin: 10, repMax: 15, rir: 0, restSec: 75 };
    }
  }
  if (isTimed(ex)) p = { ...p, repMin: phase <= 2 ? 20 : 30, repMax: phase <= 2 ? 40 : 60, restSec: 60 };
  if (deload) p = { ...p, sets: Math.max(1, Math.round(p.sets * 0.6)), rir: p.rir + 2 };
  return p;
}

// ───────── Séances ─────────

interface DayTemplate {
  key: string;
  ar: string;
  en: string;
  slots: Slot[]; // par ordre de priorité/exécution
}

const FB_A: DayTemplate = { key: 'full_a', ar: 'كامل الجسم A', en: 'FULL BODY A', slots: ['squat', 'hpush', 'hpull', 'hinge', 'lat_raise', 'biceps', 'core', 'triceps'] };
const FB_B: DayTemplate = { key: 'full_b', ar: 'كامل الجسم B', en: 'FULL BODY B', slots: ['hinge', 'vpull', 'incline_push', 'lunge', 'rear_delt', 'triceps', 'calves', 'biceps'] };
const FB_C: DayTemplate = { key: 'full_c', ar: 'كامل الجسم C', en: 'FULL BODY C', slots: ['squat', 'vpush', 'hpull', 'glute', 'chest_iso', 'ham_iso', 'core', 'biceps'] };
const UP_A: DayTemplate = { key: 'upper_a', ar: 'الجزء العلوي A', en: 'UPPER A', slots: ['hpush', 'hpull', 'vpush', 'vpull', 'lat_raise', 'biceps', 'triceps', 'rear_delt'] };
const LO_A: DayTemplate = { key: 'lower_a', ar: 'الجزء السفلي A', en: 'LOWER A', slots: ['squat', 'hinge', 'lunge', 'ham_iso', 'calves', 'core', 'quad_iso'] };
const UP_B: DayTemplate = { key: 'upper_b', ar: 'الجزء العلوي B', en: 'UPPER B', slots: ['incline_push', 'vpull', 'hpull', 'chest_iso', 'lat_raise', 'triceps', 'biceps', 'forearm'] };
const LO_B: DayTemplate = { key: 'lower_b', ar: 'الجزء السفلي B', en: 'LOWER B', slots: ['hinge', 'squat', 'glute', 'quad_iso', 'ham_iso', 'calves', 'core'] };
const PUSH_A: DayTemplate = { key: 'push_a', ar: 'دفع A', en: 'PUSH A', slots: ['hpush', 'vpush', 'incline_push', 'lat_raise', 'triceps', 'chest_iso'] };
const PULL_A: DayTemplate = { key: 'pull_a', ar: 'سحب A', en: 'PULL A', slots: ['vpull', 'hpull', 'rear_delt', 'biceps', 'forearm', 'core'] };
const LEGS_A: DayTemplate = { key: 'legs_a', ar: 'أرجل A', en: 'LEGS A', slots: ['squat', 'hinge', 'lunge', 'ham_iso', 'calves', 'core'] };
const PUSH_B: DayTemplate = { key: 'push_b', ar: 'دفع B', en: 'PUSH B', slots: ['incline_push', 'vpush', 'chest_iso', 'lat_raise', 'triceps', 'hpush'] };
const PULL_B: DayTemplate = { key: 'pull_b', ar: 'سحب B', en: 'PULL B', slots: ['hpull', 'vpull', 'rear_delt', 'biceps', 'lat_raise', 'core'] };
const LEGS_B: DayTemplate = { key: 'legs_b', ar: 'أرجل B', en: 'LEGS B', slots: ['hinge', 'squat', 'glute', 'quad_iso', 'calves', 'core'] };

export function splitFor(days: number, phase: PhaseId): { name: string; days: DayTemplate[] } {
  const d = Math.max(2, Math.min(6, days));
  if (phase === 1) {
    if (d <= 3) return { name: 'Full Body', days: d === 2 ? [FB_A, FB_B] : [FB_A, FB_B, FB_C] };
    return { name: 'Upper / Lower', days: [UP_A, LO_A, UP_B, LO_B] };
  }
  if (d === 2) return { name: 'Full Body', days: [FB_A, FB_B] };
  if (d === 3) return { name: 'Full Body', days: [FB_A, FB_B, FB_C] };
  if (d === 4) return { name: 'Upper / Lower', days: [UP_A, LO_A, UP_B, LO_B] };
  if (d === 5) return { name: 'Upper / Lower + PPL', days: [UP_A, LO_A, PUSH_A, PULL_A, LEGS_B] };
  return { name: 'Push / Pull / Legs', days: [PUSH_A, PULL_A, LEGS_A, PUSH_B, PULL_B, LEGS_B] };
}

export function availableEquipment(access: EquipmentAccess, hasBench: boolean, hasBar: boolean): Set<Equip> {
  const s = new Set<Equip>(['bodyweight']);
  if (access === 'gym') ['barbell', 'ez_bar', 'dumbbell', 'machine', 'cable', 'bench', 'bar'].forEach((e) => s.add(e as Equip));
  if (access === 'home_dumbbells') s.add('dumbbell');
  if (access !== 'gym') {
    if (hasBench) s.add('bench');
    if (hasBar) s.add('bar');
  }
  return s;
}

export function eligible(ex: Exercise, equip: Set<Equip>, injuries: Injury[], phase: PhaseId): boolean {
  if (!ex.equipment.every((e) => equip.has(e))) return false;
  if (ex.avoidIf.some((i) => injuries.includes(i))) return false;
  if (phase === 1 && ex.level === 3) return false;
  return true;
}

/** Choix de l'exercice pour un créneau : variante A = meilleure priorité, B = deuxième si possible. */
export function pickExercise(slot: Slot, equip: Set<Equip>, injuries: Injury[], phase: PhaseId, variant: number, used: Set<string>): Exercise | null {
  const list = EXERCISES.filter((e) => e.slots.includes(slot) && eligible(e, equip, injuries, phase) && !used.has(e.id)).sort((a, b) => {
    // en phase 1 on favorise les mouvements simples
    const la = phase === 1 ? a.level : 0;
    const lb = phase === 1 ? b.level : 0;
    return la - lb || b.priority - a.priority;
  });
  if (!list.length) return null;
  return list[Math.min(variant, list.length - 1)];
}

export interface PlannedExercise {
  exercise: Exercise;
  rx: Prescription;
  slot: Slot;
}
export interface PlannedSession {
  key: string;
  ar: string;
  en: string;
  index: number;
  exercises: PlannedExercise[];
  estMinutes: number;
  deload: boolean;
}

export function estimateMinutes(items: { rx: Prescription }[]): number {
  return Math.round(items.reduce((t, i) => t + i.rx.sets * (45 + i.rx.restSec) / 60 + 1.5, 8));
}

export function weekInPhase(phaseStartedAt: string, todayIso: string): number {
  const a = new Date(phaseStartedAt + 'T00:00:00').getTime();
  const b = new Date(todayIso + 'T00:00:00').getTime();
  return Math.max(1, Math.floor((b - a) / (7 * 86400000)) + 1);
}

export function isDeloadWeek(phase: PhaseId, week: number): boolean {
  const info = PHASES[phase - 1];
  return !!info.deloadEvery && week % info.deloadEvery === 0;
}

const FALLBACK: Partial<Record<Slot, Slot[]>> = {
  incline_push: ['hpush'],
  chest_iso: ['hpush'],
  vpush: ['hpush'],
  vpull: ['hpull'],
  lat_raise: ['rear_delt'],
  biceps: ['hpull']
};

export function buildSession(profile: Profile, phase: PhaseId, dayIndex: number, deload: boolean): PlannedSession {
  const split = splitFor(profile.daysPerWeek, phase);
  const tpl = split.days[dayIndex % split.days.length];
  const equip = availableEquipment(profile.equipment, profile.hasBench, profile.hasPullupBar);
  const variantLetter: 'A' | 'B' = tpl.key.endsWith('_b') || tpl.key.endsWith('_c') ? 'B' : 'A';
  const variantIdx = variantLetter === 'B' ? 1 : 0;
  const used = new Set<string>();
  const items: PlannedExercise[] = [];
  for (const slot of tpl.slots) {
    let ex = pickExercise(slot, equip, profile.injuries, phase, variantIdx, used) ?? pickExercise(slot, equip, profile.injuries, phase, 0, used);
    // Matériel limité : on se rabat sur un schéma moteur proche
    for (const alt of FALLBACK[slot] ?? []) ex ??= pickExercise(alt, equip, profile.injuries, phase, 0, used);
    if (!ex) continue;
    used.add(ex.id);
    items.push({ exercise: ex, rx: prescribe(phase, ex, profile.goal, variantLetter, deload), slot });
  }
  // Adapter au temps disponible : on retire les derniers créneaux (moins prioritaires)
  while (items.length > 3 && estimateMinutes(items) > profile.sessionMinutes) items.pop();
  return { key: tpl.key, ar: tpl.ar, en: tpl.en, index: dayIndex % split.days.length, exercises: items, estMinutes: estimateMinutes(items), deload };
}

/** Phase de départ conseillée selon l'expérience déclarée. */
export function startingPhase(exp: Profile['experience']): PhaseId {
  return exp === 'advanced' ? 3 : exp === 'intermediate' ? 2 : 1;
}

// ───────── Évaluation du passage de phase ─────────

export interface Criterion {
  id: string;
  label: string;
  detail: string;
  pass: boolean;
  required: boolean;
}

export function epley(weight: number, reps: number): number {
  if (!weight || !reps) return 0;
  return reps === 1 ? weight : weight * (1 + reps / 30);
}

export function bestE1rm(log: WorkoutLog, exerciseId: string): number {
  const ex = log.exercises.find((e) => e.exerciseId === exerciseId);
  if (!ex) return 0;
  return Math.max(0, ...ex.sets.filter((s) => s.done && s.weight && s.reps).map((s) => epley(s.weight!, s.reps!)));
}

export function evaluateReadiness(opts: {
  phase: PhaseId;
  phaseStartedAt: string;
  today: string;
  workouts: WorkoutLog[];
  daysPerWeek: number;
  avgSleep: number | null;
}): { criteria: Criterion[]; ready: boolean } {
  const info = PHASES[opts.phase - 1];
  const weeks = weekInPhase(opts.phaseStartedAt, opts.today) - 1;
  const inPhase = opts.workouts.filter((w) => w.date >= opts.phaseStartedAt && w.finishedAt);
  const crit: Criterion[] = [];

  crit.push({ id: 'weeks', label: 'المدة الدنيا في المرحلة', detail: `${weeks} / ${info.minWeeks} أسابيع مكتملة`, pass: weeks >= info.minWeeks, required: true });

  // Assiduité sur les 4 dernières semaines (ou depuis le début de phase)
  const span = Math.min(4, Math.max(1, weeks));
  const fromIso = addDays(opts.today, -span * 7);
  const recent = inPhase.filter((w) => w.date >= fromIso).length;
  const planned = span * opts.daysPerWeek;
  const adherence = planned ? recent / planned : 0;
  crit.push({ id: 'adherence', label: 'الالتزام (آخر الأسابيع)', detail: `${recent} من ${planned} حصة (${Math.round(adherence * 100)}٪) — المطلوب 80٪`, pass: adherence >= 0.8, required: true });

  // Progression : e1RM des exercices composés suivis
  const byEx = new Map<string, { first: number; last: number }>();
  const sorted = [...inPhase].sort((a, b) => (a.date < b.date ? -1 : 1));
  for (const w of sorted) {
    for (const e of w.exercises) {
      const v = bestE1rm(w, e.exerciseId);
      if (!v) continue;
      const cur = byEx.get(e.exerciseId);
      if (!cur) byEx.set(e.exerciseId, { first: v, last: v });
      else cur.last = v;
    }
  }
  const tracked = [...byEx.values()].filter((v) => v.first > 0);
  const improved = tracked.filter((v) => v.last > v.first * 1.02).length;
  const ratio = tracked.length ? improved / tracked.length : 0;
  crit.push({ id: 'progress', label: 'تطور القوة', detail: tracked.length ? `${improved} من ${tracked.length} تمارين تحسّنت (1RM تقديري)` : 'لا توجد بيانات أوزان كافية بعد', pass: tracked.length >= 3 && ratio >= 0.6, required: true });

  // Douleur signalée récemment
  const twIso = addDays(opts.today, -14);
  const painCount = inPhase.filter((w) => w.date >= twIso).reduce((n, w) => n + w.exercises.filter((e) => e.pain).length, 0);
  crit.push({ id: 'pain', label: 'غياب الألم', detail: painCount ? `تم تسجيل ألم ${painCount} مرة في آخر أسبوعين` : 'لا ألم مسجّل في آخر أسبوعين', pass: painCount === 0, required: true });

  // Effort maîtrisé : pas de RPE 10 systématique
  const rpes = inPhase.slice(-6).flatMap((w) => w.exercises.flatMap((e) => e.sets.filter((s) => s.done && s.rpe).map((s) => s.rpe!)));
  const maxed = rpes.filter((r) => r >= 10).length;
  crit.push({ id: 'rpe', label: 'التحكم في الجهد', detail: rpes.length ? `${maxed} مجموعة وصلت للفشل التام من ${rpes.length}` : 'سجّل مستوى الصعوبة (RPE) لتقييم هذا المعيار', pass: rpes.length >= 10 && maxed / rpes.length <= 0.15, required: false });

  crit.push({ id: 'sleep', label: 'النوم', detail: opts.avgSleep ? `المعدل ${opts.avgSleep.toFixed(1)} س — المستهدف 7 س أو أكثر` : 'لا توجد بيانات نوم', pass: (opts.avgSleep ?? 0) >= 7, required: false });

  const ready = opts.phase < 5 && crit.filter((c) => c.required).every((c) => c.pass);
  return { criteria: crit, ready };
}
