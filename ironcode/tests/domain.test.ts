import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bmr, computeTargets } from '../src/domain/nutrition.ts';
import { buildSession, evaluateReadiness, epley, splitFor, startingPhase } from '../src/domain/program.ts';
import { suggest } from '../src/domain/progression.ts';
import { buildDayPlan, totalsOf, alternativesFor, equivalentGrams } from '../src/domain/mealplan.ts';
import { recoveryScore } from '../src/domain/recovery.ts';
import { EXERCISE_BY_ID, EXERCISES } from '../src/data/exercises.ts';
import { FOOD_BY_ID } from '../src/data/foods.ts';
import type { Profile, WorkoutLog } from '../src/lib/types.ts';

const P: Profile = {
  name: '', sex: 'male', age: 25, heightCm: 178, weightKg: 72, targetWeightKg: 78, experience: 'beginner', goal: 'muscle',
  daysPerWeek: 4, trainingWeekdays: [6, 0, 2, 3], sessionMinutes: 60, trainingTime: '18:00', equipment: 'gym', hasBench: true,
  hasPullupBar: true, lifestyle: 'light', allergens: [], excludedFoods: [], injuries: [], injuryNotes: '', createdAt: '2026-01-01'
};

test('Mifflin-St Jeor : valeur de référence', () => {
  // 10×72 + 6.25×178 − 5×25 + 5 = 1712.5
  assert.equal(Math.round(bmr('male', 72, 178, 25)), 1713);
  assert.equal(Math.round(bmr('female', 60, 165, 30)), 1320);
});

test('Cibles nutritionnelles cohérentes', () => {
  const t = computeTargets(P);
  assert.ok(t.kcal > t.tdee, 'surplus en prise de muscle');
  assert.ok(t.fat * 9 >= t.kcal * 0.2 - 1, 'lipides ≥ 20 %');
  const sum = t.protein * 4 + t.carbs * 4 + t.fat * 9;
  assert.ok(Math.abs(sum - t.kcal) < 40, 'macros ≈ calories');
  const cut = computeTargets({ ...P, goal: 'fat_loss' });
  assert.ok(cut.kcal < cut.tdee && cut.protein > t.protein);
});

test('Séances : respect des blessures et de l’équipement', () => {
  const home = { ...P, equipment: 'bodyweight' as const, hasBench: false, hasPullupBar: false, injuries: ['shoulder' as const] };
  for (let d = 0; d < 4; d++) {
    const s = buildSession(home, 1, d, false);
    assert.ok(s.exercises.length >= 3, `jour ${d} a assez d'exercices`);
    for (const { exercise } of s.exercises) {
      assert.ok(!exercise.avoidIf.includes('shoulder'), `${exercise.id} évité (épaule)`);
      assert.ok(exercise.equipment.every((e) => e === 'bodyweight'), `${exercise.id} sans matériel`);
    }
  }
  assert.equal(splitFor(3, 2).name, 'Full Body');
  assert.equal(startingPhase('advanced'), 3);
});

test('Durée de séance respectée', () => {
  const s = buildSession({ ...P, sessionMinutes: 40 }, 3, 0, false);
  assert.ok(s.estMinutes <= 40 || s.exercises.length <= 3);
});

test('Double progression : augmentation quand le haut de fourchette est atteint', () => {
  const ex = EXERCISE_BY_ID.bench_press;
  const rx = { sets: 3, repMin: 8, repMax: 10, rir: 2, restSec: 120 };
  const w = (reps: number, pain = false): WorkoutLog => ({
    id: 'a', date: '2026-01-10', dayKey: 'x', dayTitle: 'x', phase: 2, deload: false, startedAt: 1, finishedAt: 2, difficulty: 7, notes: '',
    exercises: [{ exerciseId: 'bench_press', targetSets: 3, repMin: 8, repMax: 10, targetRir: 2, notes: '', pain, sets: [0, 1, 2].map(() => ({ weight: 60, reps, rpe: 8, done: true })) }]
  });
  assert.equal(suggest(ex, rx, [w(10)]).kind, 'increase');
  assert.equal(suggest(ex, rx, [w(10)]).weight, 62.5);
  assert.equal(suggest(ex, rx, [w(9)]).kind, 'reps');
  assert.equal(suggest(ex, rx, [w(10, true)]).kind, 'hold');
  assert.equal(suggest(ex, rx, []).kind, 'first');
});

test('Évaluation de phase : pas de passage sans données', () => {
  const r = evaluateReadiness({ phase: 1, phaseStartedAt: '2026-01-01', today: '2026-01-10', workouts: [], daysPerWeek: 4, avgSleep: null });
  assert.equal(r.ready, false);
  assert.equal(Math.round(epley(100, 5)), 117);
});

test('Plan de repas : proche des cibles et respect des allergies', () => {
  const t = computeTargets(P);
  const plan = buildDayPlan('2026-03-01', t, { allergens: ['lactose', 'eggs'], excluded: ['chicken_breast'] });
  assert.equal(plan.meals.length, 6);
  const items = plan.meals.flatMap((m) => m.items);
  for (const it of items) {
    const f = FOOD_BY_ID[it.foodId];
    assert.ok(!f.allergens.includes('lactose') && !f.allergens.includes('eggs'), `${f.id} sans allergène`);
    assert.notEqual(f.id, 'chicken_breast');
  }
  const tot = totalsOf(items);
  assert.ok(Math.abs(tot.kcal - t.kcal) / t.kcal < 0.15, `calories ${Math.round(tot.kcal)} vs ${t.kcal}`);
  assert.ok(tot.p >= t.protein * 0.85, `protéines ${Math.round(tot.p)} vs ${t.protein}`);
});

test('Équivalences d’aliments', () => {
  const alt = alternativesFor('chicken_breast', 'P', { allergens: [], excluded: [] });
  assert.ok(alt.length > 0);
  const g = equivalentGrams('chicken_breast', 100, alt[0].id, 'P');
  assert.ok(Math.abs((FOOD_BY_ID[alt[0].id].p * g) / 100 - 22.5) < 3);
});

test('Score de récupération borné', () => {
  assert.equal(recoveryScore(undefined, [], '2026-01-01').score, null);
  const good = recoveryScore({ date: '2026-01-01', sleepHours: 8, sleepQuality: 5, soreness: 1, fatigue: 1, stress: 1 }, [], '2026-01-01');
  const bad = recoveryScore({ date: '2026-01-01', sleepHours: 4, sleepQuality: 1, soreness: 5, fatigue: 5, stress: 5 }, [], '2026-01-01');
  assert.ok(good.score! >= 90 && bad.score! < 30);
});

test('Bibliothèque : chaque exercice est complet', () => {
  for (const e of EXERCISES) {
    assert.ok(e.steps.length >= 2 && e.mistakes.length >= 2 && e.safety.length >= 1 && e.breathing && e.start, e.id);
  }
});
