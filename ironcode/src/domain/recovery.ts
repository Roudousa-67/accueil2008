import type { DailyCheck, WorkoutLog } from '../lib/types.ts';
import { addDays } from '../lib/date.ts';

/**
 * Score de récupération (0–100) — heuristique transparente, pas une mesure médicale.
 * Pondération : sommeil 40 %, ressenti (courbatures, fatigue, stress) 45 %, charge récente 15 %.
 */
export interface RecoveryResult {
  score: number | null;
  label: string;
  advice: string;
  factors: { label: string; value: string; impact: 'good' | 'mid' | 'bad' }[];
}

export function recoveryScore(check: DailyCheck | undefined, workouts: WorkoutLog[], todayIso: string): RecoveryResult {
  if (!check || (check.sleepHours == null && check.soreness == null && check.fatigue == null)) {
    return { score: null, label: 'غير محدد', advice: 'سجّل نومك وإحساسك اليوم لحساب حالة الاستشفاء.', factors: [] };
  }
  const factors: RecoveryResult['factors'] = [];
  let sleepPts = 0.6;
  if (check.sleepHours != null) {
    const h = check.sleepHours;
    sleepPts = h >= 7 && h <= 9.5 ? 1 : h >= 6 ? 0.65 : h >= 5 ? 0.35 : 0.1;
    factors.push({ label: 'مدة النوم', value: `${h} س`, impact: sleepPts >= 1 ? 'good' : sleepPts >= 0.6 ? 'mid' : 'bad' });
  }
  if (check.sleepQuality != null) {
    const q = (check.sleepQuality - 1) / 4;
    sleepPts = sleepPts * 0.7 + q * 0.3;
    factors.push({ label: 'جودة النوم', value: `${check.sleepQuality}/5`, impact: q >= 0.75 ? 'good' : q >= 0.5 ? 'mid' : 'bad' });
  }
  const inv = (v: number | undefined) => (v == null ? 0.6 : (5 - v) / 4);
  const feel = (inv(check.soreness) + inv(check.fatigue) + inv(check.stress)) / 3;
  if (check.soreness != null) factors.push({ label: 'الآلام العضلية', value: `${check.soreness}/5`, impact: check.soreness <= 2 ? 'good' : check.soreness <= 3 ? 'mid' : 'bad' });
  if (check.fatigue != null) factors.push({ label: 'التعب', value: `${check.fatigue}/5`, impact: check.fatigue <= 2 ? 'good' : check.fatigue <= 3 ? 'mid' : 'bad' });
  if (check.stress != null) factors.push({ label: 'الضغط النفسي', value: `${check.stress}/5`, impact: check.stress <= 2 ? 'good' : check.stress <= 3 ? 'mid' : 'bad' });

  const from = addDays(todayIso, -3);
  const recent = workouts.filter((w) => w.finishedAt && w.date >= from && w.date < todayIso);
  const hard = recent.filter((w) => (w.difficulty ?? 7) >= 8).length;
  const loadPts = recent.length >= 3 ? 0.3 : recent.length === 2 ? (hard ? 0.5 : 0.7) : 1;
  factors.push({ label: 'الحصص في آخر 3 أيام', value: `${recent.length}`, impact: loadPts >= 0.9 ? 'good' : loadPts >= 0.5 ? 'mid' : 'bad' });

  const score = Math.round((sleepPts * 0.4 + feel * 0.45 + loadPts * 0.15) * 100);
  if (score >= 70) return { score, label: 'جاهز', advice: 'استشفاء جيد: نفّذ الحصة كما هي مخططة.', factors };
  if (score >= 45) return { score, label: 'متوسط', advice: 'خفّف قليلاً: احذف مجموعة من كل تمرين أو اترك تكراراً إضافياً في الاحتياط.', factors };
  return { score, label: 'منخفض', advice: 'استشفاء ضعيف: يوم راحة أو مشي خفيف وتمارين حركية أفضل اليوم. إذا استمر عدة أيام فكّر في أسبوع تخفيف.', factors };
}

export interface Routine {
  id: string;
  ar: string;
  en: string;
  minutes: number;
  items: { name: string; dose: string; note?: string }[];
}

export const WARMUP_GENERAL: Routine = {
  id: 'warmup',
  ar: 'إحماء عام',
  en: 'WARM-UP',
  minutes: 8,
  items: [
    { name: 'مشي سريع أو دراجة أو حبل', dose: '3–5 دقائق', note: 'حتى يرتفع النبض قليلاً وتبدأ بالتعرق الخفيف' },
    { name: 'دوائر الذراعين والكتفين', dose: '10 للأمام + 10 للخلف' },
    { name: 'تأرجح الرجلين أمام/خلف وجانبياً', dose: '10 لكل رجل' },
    { name: 'سكوات بوزن الجسم ببطء', dose: '10 تكرارات' },
    { name: 'Hip hinge (انحناء الورك) بعصا أو بدون', dose: '10 تكرارات' },
    { name: 'Band pull-apart أو فتح الذراعين', dose: '15 تكراراً' }
  ]
};

export const WARMUP_SETS = [
  { pct: 0, reps: '10–15', note: 'البار فارغاً أو وزن خفيف جداً' },
  { pct: 50, reps: '8', note: 'من وزن العمل' },
  { pct: 70, reps: '4–5', note: '' },
  { pct: 85, reps: '1–2', note: 'للتمرين الأساسي الثقيل فقط' }
];

export const MOBILITY: Routine[] = [
  {
    id: 'upper',
    ar: 'مرونة الجزء العلوي',
    en: 'UPPER MOBILITY',
    minutes: 8,
    items: [
      { name: 'تمديد الصدر على إطار الباب', dose: '2 × 30 ث لكل جهة' },
      { name: 'Thread the needle (دوران الصدر)', dose: '8 لكل جهة' },
      { name: 'تمديد العضلة الظهرية على مقعد', dose: '2 × 30 ث' },
      { name: 'تمديد الترايسبس فوق الرأس', dose: '30 ث لكل ذراع' },
      { name: 'Wall slides (انزلاق على الجدار)', dose: '10 تكرارات' }
    ]
  },
  {
    id: 'lower',
    ar: 'مرونة الجزء السفلي',
    en: 'LOWER MOBILITY',
    minutes: 10,
    items: [
      { name: 'تمديد ثني الورك (وضعية الطعن)', dose: '2 × 30 ث لكل جهة' },
      { name: 'تمديد الفخذ الخلفي', dose: '2 × 30 ث لكل رجل' },
      { name: 'وضعية 90/90 للورك', dose: '6 تبديلات لكل جهة' },
      { name: 'تمديد السمانة على الجدار', dose: '30 ث لكل رجل' },
      { name: 'Deep squat hold (جلوس سكوات عميق)', dose: '2 × 30 ث' }
    ]
  },
  {
    id: 'rest',
    ar: 'استشفاء يوم الراحة',
    en: 'ACTIVE RECOVERY',
    minutes: 25,
    items: [
      { name: 'مشي بوتيرة مريحة', dose: '15–20 دقيقة' },
      { name: 'Cat-camel (القط والجمل)', dose: '10 تكرارات' },
      { name: 'Child pose (وضعية الطفل)', dose: '60 ث' },
      { name: 'تنفس بطني بطيء', dose: '2 دقيقة', note: 'شهيق 4 ث، زفير 6 ث' }
    ]
  }
];

export const SLEEP_TIPS = [
  'ثبّت وقت النوم والاستيقاظ حتى في نهاية الأسبوع.',
  'الهدف 7–9 ساعات للبالغين.',
  'تجنّب الكافيين في الساعات 6–8 قبل النوم.',
  'غرفة مظلمة وباردة وهادئة، والهاتف بعيداً عن السرير.',
  'وجبة العشاء قبل النوم بساعتين إلى ثلاث ساعات تقريباً.'
];
