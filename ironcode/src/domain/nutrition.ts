import type { Goal, Lifestyle, Profile } from '../lib/types.ts';

/**
 * Calculs nutritionnels — estimations, pas des mesures.
 * BMR : équation de Mifflin-St Jeor (1990).
 *   homme : 10·kg + 6,25·cm − 5·âge + 5
 *   femme : 10·kg + 6,25·cm − 5·âge − 161
 */
export function bmr(sex: Profile['sex'], kg: number, cm: number, age: number): number {
  return 10 * kg + 6.25 * cm - 5 * age + (sex === 'male' ? 5 : -161);
}

/** Facteur d'activité : mode de vie + fréquence d'entraînement (valeurs PAL classiques 1,2–1,9). */
export function activityFactor(lifestyle: Lifestyle, daysPerWeek: number, sessionMinutes: number): number {
  const base = lifestyle === 'sedentary' ? 1.2 : lifestyle === 'light' ? 1.35 : 1.5;
  // ≈ 0,05 par séance hebdomadaire d'une heure de musculation
  const training = Math.min(0.35, (daysPerWeek * Math.max(30, sessionMinutes)) / 60 * 0.05);
  return Math.round((base + training) * 100) / 100;
}

export const GOAL_ADJ: Record<Goal, { pct: number; label: string; rate: string }> = {
  muscle: { pct: 0.12, label: 'فائض حراري معتدل (+12٪)', rate: 'زيادة مستهدفة ≈ 0.25–0.5٪ من وزن الجسم أسبوعياً' },
  lean_bulk: { pct: 0.07, label: 'فائض حراري صغير (+7٪)', rate: 'زيادة مستهدفة ≈ 0.25٪ من وزن الجسم أسبوعياً' },
  fat_loss: { pct: -0.2, label: 'عجز حراري (−20٪)', rate: 'نزول مستهدف ≈ 0.5–1٪ من وزن الجسم أسبوعياً' },
  recomp: { pct: -0.05, label: 'قرب مستوى التوازن (−5٪)', rate: 'وزن شبه ثابت مع تحسّن القياسات والقوة' },
  strength: { pct: 0.05, label: 'فائض خفيف (+5٪)', rate: 'زيادة بطيئة مع أولوية للأداء' }
};

const PROTEIN_PER_KG: Record<Goal, number> = {
  muscle: 1.8,
  lean_bulk: 1.8,
  strength: 1.8,
  recomp: 2.0,
  fat_loss: 2.2
};

export interface Targets {
  bmr: number;
  factor: number;
  tdee: number;
  kcal: number;
  protein: number;
  fat: number;
  carbs: number;
  fiber: number;
  waterMl: number;
  waterTrainingExtraMl: number;
  refWeight: number;
  bmi: number;
  warnings: string[];
}

export function bmi(kg: number, cm: number): number {
  const m = cm / 100;
  return Math.round((kg / (m * m)) * 10) / 10;
}

/** Poids de référence pour les g/kg : en cas d'IMC élevé, on évite de surestimer protéines et lipides. */
export function referenceWeight(p: Pick<Profile, 'weightKg' | 'heightCm' | 'targetWeightKg'>): number {
  const b = bmi(p.weightKg, p.heightCm);
  if (b >= 28 && p.targetWeightKg && p.targetWeightKg < p.weightKg) {
    return Math.round(((p.weightKg + p.targetWeightKg) / 2) * 10) / 10;
  }
  return p.weightKg;
}

export function computeTargets(p: Profile, weightOverride?: number): Targets {
  const kg = weightOverride ?? p.weightKg;
  const base = bmr(p.sex, kg, p.heightCm, p.age);
  const factor = activityFactor(p.lifestyle, p.daysPerWeek, p.sessionMinutes);
  const tdee = base * factor;
  const adj = GOAL_ADJ[p.goal].pct;
  let kcal = tdee * (1 + adj);
  const warnings: string[] = [];
  const floor = p.sex === 'male' ? 1500 : 1200;
  if (kcal < floor) {
    kcal = floor;
    warnings.push('تم رفع السعرات إلى حد أدنى آمن. عجز أكبر من هذا يحتاج متابعة مختص.');
  }
  const ref = referenceWeight({ ...p, weightKg: kg });
  const protein = PROTEIN_PER_KG[p.goal] * ref;
  let fat = (p.goal === 'fat_loss' ? 0.8 : 1.0) * ref;
  fat = Math.max(fat, (kcal * 0.2) / 9); // ≥ 20 % des calories
  let carbs = (kcal - protein * 4 - fat * 9) / 4;
  if (carbs < 2 * ref) {
    warnings.push('الكربوهيدرات منخفضة مقارنة بحجم التدريب؛ راقب الأداء والطاقة.');
  }
  carbs = Math.max(carbs, 0);
  const fiber = (kcal / 1000) * 14; // 14 g / 1000 kcal
  const waterMl = 35 * kg;
  const waterTrainingExtraMl = Math.round((p.sessionMinutes / 60) * 500);
  return {
    bmr: Math.round(base),
    factor,
    tdee: Math.round(tdee),
    kcal: Math.round(kcal / 10) * 10,
    protein: Math.round(protein),
    fat: Math.round(fat),
    carbs: Math.round(carbs),
    fiber: Math.round(fiber),
    waterMl: Math.round(waterMl / 50) * 50,
    waterTrainingExtraMl,
    refWeight: ref,
    bmi: bmi(kg, p.heightCm),
    warnings
  };
}

export function macroKcal(p: number, c: number, f: number): number {
  return p * 4 + c * 4 + f * 9;
}
