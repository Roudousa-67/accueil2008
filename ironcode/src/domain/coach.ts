import type Anthropic from '@anthropic-ai/sdk';
import type { BodyLog, DailyCheck, Profile, ProgramState, WorkoutLog } from '../lib/types';
import { EXERCISES, EXERCISE_BY_ID, MUSCLE_AR, type Exercise } from '../data/exercises';
import { FOOD_BY_ID } from '../data/foods';
import { buildSession, PHASES, isDeloadWeek, weekInPhase, evaluateReadiness, bestE1rm } from './program';
import { suggest } from './progression';
import { recoveryScore } from './recovery';
import { computeTargets } from './nutrition';
import { addDays, today } from '../lib/date';
import type { MealPlanDay } from '../lib/types';
import { SLOT_AR } from './mealplan';

export interface CoachContext {
  profile: Profile;
  program: ProgramState;
  workouts: WorkoutLog[];
  body: BodyLog[];
  checks: DailyCheck[];
  plan: MealPlanDay | null;
  isTrainingDay: boolean;
}

const OFF_TOPIC = 'أنا مدرب متخصص فقط في كمال الأجسام والتغذية الرياضية والاستشفاء. اسألني عن تدريبك، تمارينك، أكلك، نومك أو تطورك.';
const BANNED = /(ستيرويد|سترويد|منشط|هرمون|تستوستيرون|ترين|ديكا|انافار|أنافار|دبول|winstrol|steroid|sarm|trenbolone|testosterone|anavar|dianabol|clenbuterol|كلين|hgh)/i;
const FITNESS = /(تمرين|تمارين|حصة|تدريب|عضل|وزن|أوزان|كغ|تكرار|مجموع|سكوات|ضغط|بنش|ديدلفت|رفعة|عقلة|ظهر|صدر|كتف|ذراع|رجل|بطن|أكل|ناكل|وجب|بروتين|سعرات|كالوري|كارب|دهون|نوم|راحة|تعب|إرهاق|استشفاء|مكمل|كرياتين|واي|ماء|تقدم|تطور|برنامج|مرحلة|إحماء|مرونة|ألم|وجع|اليوم|غدوة|workout|exercise|protein|sleep|rest|squat|bench|reps|sets|diet|meal)/i;

function norm(s: string): string {
  return s.toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
}

export function findExerciseInText(text: string): Exercise | undefined {
  const t = norm(text);
  let best: { ex: Exercise; score: number } | undefined;
  for (const ex of EXERCISES) {
    const names = [norm(ex.ar), ex.en.toLowerCase()];
    for (const n of names) {
      const words = n.split(/\s+/).filter((w) => w.length > 2 && !['بال', 'على', 'the'].includes(w));
      const hits = words.filter((w) => t.includes(w)).length;
      const score = words.length ? hits / words.length : 0;
      if (hits && (!best || score > best.score)) best = { ex, score };
    }
  }
  return best && best.score >= 0.5 ? best.ex : undefined;
}

/** Moteur local hors ligne : règles + données de l'utilisateur. */
export function localAnswer(q: string, c: CoachContext): string {
  if (BANNED.test(q)) {
    return 'لا أقدّم أي معلومات عن المنشطات أو الهرمونات أو دوراتها. هذه مواد لها مخاطر صحية جدية (قلب، كبد، هرمونات، خصوبة) وتحتاج متابعة طبية. يمكنني مساعدتك في التقدم بشكل طبيعي عبر التدريب والأكل والنوم.';
  }
  const t = norm(q);
  const now = today();
  const week = weekInPhase(c.program.phaseStartedAt, now);
  const deload = isDeloadWeek(c.program.phase, week);
  const session = buildSession(c.profile, c.program.phase, c.program.rotationIndex, deload);
  const checkToday = c.checks.find((x) => x.date === now);
  const rec = recoveryScore(checkToday, c.workouts, now);

  // Comment faire un exercice
  const ex = findExerciseInText(q);
  if (ex && /(كيف|طريقه|نفذ|ندير|اداء|how)/.test(t)) {
    return [
      `**${ex.ar}** (${ex.en})`,
      `العضلة المستهدفة: ${ex.primary.map((m) => MUSCLE_AR[m]).join('، ')}.`,
      `البداية: ${ex.start}`,
      `القبضة: ${ex.grip}`,
      ...ex.steps.map((s, i) => `${i + 1}. ${s}`),
      `التنفس: ${ex.breathing}`,
      `تجنّب: ${ex.mistakes.slice(0, 3).join('، ')}.`,
      `افتح صفحة التمرين لترى الرسم المتحرك.`
    ].join('\n');
  }
  if (ex && /(وزن|اوزان|نزيد|تطوير|زيد|weight)/.test(t)) {
    const planned = session.exercises.find((p) => p.exercise.id === ex.id);
    const s = suggest(ex, planned?.rx ?? { sets: 3, repMin: 8, repMax: 12, rir: 2, restSec: 120 }, c.workouts);
    return `**${ex.ar}**\n${s.text}${s.last ? `\nآخر مرة (${s.last.date}): ${s.last.sets.map((x) => `${x.w ?? 'BW'}×${x.r ?? '-'}`).join('، ')}` : ''}`;
  }

  // Séance du jour
  if (/(اليوم|today|واش ندير|شنو ندير|ما التمرين|اي تمرين|حصه)/.test(t) && !/(اكل|ناكل|وجبه)/.test(t)) {
    if (!c.isTrainingDay) {
      return `اليوم يوم راحة حسب جدولك. الأفضل: مشي خفيف 20 دقيقة وروتين الاستشفاء في صفحة النوم والاستشفاء.\nالحصة القادمة: **${session.ar}** (${session.exercises.length} تمارين، ≈ ${session.estMinutes} د).`;
    }
    const lines = session.exercises.map((p, i) => `${i + 1}. ${p.exercise.ar} — ${p.rx.sets}×${p.rx.repMin}–${p.rx.repMax} (راحة ${p.rx.restSec} ث)`);
    const recLine = rec.score != null ? `\nحالة الاستشفاء: ${rec.score}/100 — ${rec.advice}` : '\nسجّل نومك وإحساسك اليوم لأعطيك توصية استشفاء.';
    return `حصة اليوم: **${session.ar}**${deload ? ' (أسبوع تخفيف)' : ''}\n${lines.join('\n')}${recLine}`;
  }

  // Nutrition pré-entraînement
  if (/(قبل التمرين|قبل الحصه|pre|ناكل قبل|اكل قبل)/.test(t)) {
    const meal = c.plan?.meals.find((m) => m.slot === 'pre');
    const items = meal?.items.map((i) => `${FOOD_BY_ID[i.foodId]?.ar ?? i.foodId} ${i.grams} غ`).join('، ');
    return `قبل التمرين بـ 60–90 دقيقة: وجبة غنية بالكربوهيدرات مع بروتين متوسط ودهون قليلة لتسهيل الهضم.${items ? `\nفي خطتك اليوم: ${items}.` : ''}\nإذا كان الوقت أقل من 45 دقيقة: موزة أو تمرات مع كأس لبن.`;
  }
  if (/(بعد التمرين|بعد الحصه|post)/.test(t)) {
    const meal = c.plan?.meals.find((m) => m.slot === 'post');
    const items = meal?.items.map((i) => `${FOOD_BY_ID[i.foodId]?.ar ?? i.foodId} ${i.grams} غ`).join('، ');
    return `بعد التمرين: بروتين (20–40 غ) مع كربوهيدرات خلال الساعات التالية. التوقيت أقل أهمية من مجموع اليوم.${items ? `\nفي خطتك: ${items}.` : ''}`;
  }

  // Repos
  if (/(راحه|نرتاح|يوم راحه|rest|تعبان|عيان|مرهق)/.test(t)) {
    if (rec.score == null) return 'سجّل نومك ومستوى التعب والآلام اليوم (صفحة النوم والاستشفاء) وسأحسب لك حالة الاستشفاء.';
    return `حالة الاستشفاء اليوم: **${rec.score}/100 (${rec.label})**.\n${rec.advice}\n${rec.factors.map((f) => `• ${f.label}: ${f.value}`).join('\n')}`;
  }

  // Stagnation
  if (/(ما نقدرش|لم اعد|ما قدرتش|نكمل التكرار|توقف|ركود|stuck|plateau|نقص)/.test(t)) {
    const reasons: string[] = [];
    const last7 = c.checks.filter((x) => x.date >= addDays(now, -7) && x.sleepHours != null);
    const avgSleep = last7.length ? last7.reduce((a, b) => a + (b.sleepHours ?? 0), 0) / last7.length : null;
    if (avgSleep != null && avgSleep < 7) reasons.push(`نومك في آخر أسبوع ${avgSleep.toFixed(1)} س في المتوسط (أقل من 7).`);
    if (c.profile.goal === 'fat_loss') reasons.push('أنت في عجز حراري: تراجع بسيط في الأداء متوقع؛ الهدف الحفاظ على الأوزان.');
    const recent = c.workouts.filter((w) => w.finishedAt && w.date >= addDays(now, -14));
    const rpe = recent.flatMap((w) => w.exercises.flatMap((e) => e.sets.filter((s) => s.done && s.rpe).map((s) => s.rpe!)));
    if (rpe.length && rpe.filter((r) => r >= 10).length / rpe.length > 0.25) reasons.push('كثير من مجموعاتك وصلت للفشل التام (RPE 10): هذا يراكم التعب.');
    if (week >= 5 && !deload) reasons.push(`أنت في الأسبوع ${week} من المرحلة: أسبوع تخفيف قد يساعد.`);
    if (recent.length < c.profile.daysPerWeek) reasons.push('عدد الحصص في آخر أسبوعين أقل من المخطط.');
    return `أسباب محتملة حسب بياناتك:\n${reasons.length ? reasons.map((r) => '• ' + r).join('\n') : '• لا أرى سبباً واضحاً في بياناتك. تأكد من تسجيل RPE والنوم والأكل.'}\nما يمكن فعله: ثبّت الوزن وحاول إضافة تكرار واحد، نم 7–9 ساعات، تأكد من الوصول لهدف البروتين والسعرات، وإذا تكرر الفشل مرتين خفّض الوزن 10٪.`;
  }

  // Ajuster le programme / phase
  if (/(برنامج|مرحله|نعدل|تعديل|انتقل|phase)/.test(t)) {
    const r = evaluateReadiness({ phase: c.program.phase, phaseStartedAt: c.program.phaseStartedAt, today: now, workouts: c.workouts, daysPerWeek: c.profile.daysPerWeek, avgSleep: null });
    return `أنت في **${PHASES[c.program.phase - 1].ar}** (الأسبوع ${week}).\n${r.criteria.map((x) => `${x.pass ? '✔' : '✘'} ${x.label}: ${x.detail}`).join('\n')}\n${r.ready ? 'أنت جاهز للانتقال: افتح صفحة «تدريبي».' : 'لم تتحقق كل الشروط بعد. لتعديل عدد الأيام أو مدة الحصة أو المعدات: صفحة ملفي.'}`;
  }

  // Calories / protéines
  if (/(سعرات|بروتين|كالوري|كم ناكل|macro|protein|calor)/.test(t)) {
    const tg = computeTargets(c.profile);
    return `أهدافك اليومية التقديرية: ${tg.kcal} kcal، بروتين ${tg.protein} غ، كربوهيدرات ${tg.carbs} غ، دهون ${tg.fat} غ، ألياف ${tg.fiber} غ، ماء ≈ ${(tg.waterMl / 1000).toFixed(1)} ل (+${tg.waterTrainingExtraMl} مل أيام التدريب).\nهذه تقديرات: راقب وزنك أسبوعين وعدّل بـ ±150 kcal حسب النتيجة.`;
  }

  if (/(وجبه|ناكل|اكل|غداء|عشاء|فطور)/.test(t) && c.plan) {
    return c.plan.meals.map((m) => `**${SLOT_AR[m.slot]}**: ${m.items.map((i) => `${FOOD_BY_ID[i.foodId]?.ar ?? i.foodId} ${i.grams} غ`).join('، ')}`).join('\n');
  }

  if (/(وزني|تطور|تقدم|progress)/.test(t)) {
    const w = c.body.filter((b) => b.weight);
    if (w.length < 2) return 'سجّل وزنك عدة مرات (يفضل صباحاً قبل الأكل) لأحلل تطورك.';
    const first = w[0];
    const last = w[w.length - 1];
    const diff = (last.weight! - first.weight!).toFixed(1);
    const strong = EXERCISES.map((e) => {
      const logs = c.workouts.filter((x) => x.exercises.some((y) => y.exerciseId === e.id));
      if (logs.length < 2) return null;
      const a = bestE1rm(logs[0], e.id);
      const b = bestE1rm(logs[logs.length - 1], e.id);
      return a && b ? { e, d: ((b - a) / a) * 100 } : null;
    }).filter(Boolean) as { e: Exercise; d: number }[];
    return `الوزن: من ${first.weight} إلى ${last.weight} كغ (${diff} كغ) بين ${first.date} و${last.date}.\n${strong.slice(0, 5).map((s) => `• ${s.e.ar}: ${s.d >= 0 ? '+' : ''}${s.d.toFixed(0)}٪ (1RM تقديري)`).join('\n')}`;
  }

  if (!FITNESS.test(t) && !ex) return OFF_TOPIC;
  if (ex) return `${ex.ar}: اسألني «كيف أنفذ ${ex.ar}؟» أو «كيف أطور الوزن في ${ex.ar}؟».`;
  return 'لم أفهم السؤال بدقة. جرّب مثلاً: «ما تمرين اليوم؟»، «كيف أنفذ السكوات؟»، «ماذا آكل قبل التدريب؟»، «هل أحتاج يوم راحة؟»، «لماذا لم أعد أكمل التكرارات؟». للإجابات المفتوحة فعّل مساعد Claude من الإعدادات.';
}

// ───────── Claude (en ligne, clé API de l'utilisateur) ─────────

export function buildDataSummary(c: CoachContext): string {
  const now = today();
  const tg = computeTargets(c.profile);
  const week = weekInPhase(c.program.phaseStartedAt, now);
  const deload = isDeloadWeek(c.program.phase, week);
  const session = buildSession(c.profile, c.program.phase, c.program.rotationIndex, deload);
  const recent = c.workouts.filter((w) => w.finishedAt).slice(-8).map((w) => ({
    date: w.date,
    session: w.dayTitle,
    difficulty: w.difficulty,
    exercises: w.exercises.filter((e) => e.sets.some((s) => s.done)).map((e) => ({
      name: EXERCISE_BY_ID[e.exerciseId]?.en ?? e.exerciseId,
      sets: e.sets.filter((s) => s.done).map((s) => `${s.weight ?? 'BW'}x${s.reps}${s.rpe ? '@' + s.rpe : ''}`).join(' '),
      pain: e.pain || undefined,
      notes: e.notes || undefined
    }))
  }));
  const checks = c.checks.filter((x) => x.date >= addDays(now, -14));
  const body = c.body.slice(-10);
  return JSON.stringify({
    today: now,
    profile: { sex: c.profile.sex, age: c.profile.age, heightCm: c.profile.heightCm, weightKg: c.profile.weightKg, targetWeightKg: c.profile.targetWeightKg, experience: c.profile.experience, goal: c.profile.goal, daysPerWeek: c.profile.daysPerWeek, sessionMinutes: c.profile.sessionMinutes, equipment: c.profile.equipment, injuries: c.profile.injuries, injuryNotes: c.profile.injuryNotes, allergens: c.profile.allergens },
    targets: { kcal: tg.kcal, protein: tg.protein, carbs: tg.carbs, fat: tg.fat, fiber: tg.fiber, waterMl: tg.waterMl },
    program: { phase: PHASES[c.program.phase - 1].en, weekInPhase: week, deloadWeek: deload, isTrainingDay: c.isTrainingDay, nextSession: { name: session.en, exercises: session.exercises.map((p) => `${p.exercise.en} ${p.rx.sets}x${p.rx.repMin}-${p.rx.repMax} RIR${p.rx.rir}`) } },
    recentWorkouts: recent,
    dailyChecks: checks,
    bodyLogs: body,
    todayMealPlan: c.plan?.meals.map((m) => ({ slot: m.slot, items: m.items.map((i) => `${FOOD_BY_ID[i.foodId]?.ar ?? i.foodId} ${i.grams}g`) }))
  });
}

export const SYSTEM_PROMPT = `أنت SINOU GYM Coach، مدرب شخصي داخل تطبيق خاص بمستخدم واحد. تخصصك حصري: كمال الأجسام، تدريب المقاومة، التغذية الرياضية، النوم والاستشفاء.

القواعد:
- أجب بالعربية بأسلوب مباشر وواضح ومختصر. استعمل الأرقام الغربية (1، 2، 3).
- اعتمد على بيانات المستخدم الموجودة في رسالة النظام (البرنامج، السجلات، النوم، القياسات، الخطة الغذائية). إذا كانت البيانات ناقصة قل ذلك واقترح ما يجب تسجيله. لا تخترع أرقاماً لم يسجلها.
- إذا كان السؤال خارج مجال اللياقة والتغذية الرياضية والاستشفاء، اعتذر بلطف في جملة واحدة وأعد توجيهه.
- لا تقترح ولا تشرح أبداً استعمال الستيرويدات أو الهرمونات أو المنشطات أو SARMs أو أي مادة محظورة، حتى لو طلب المستخدم ذلك.
- لا تصف أدوية ولا تعطي جرعات دوائية، ولا تشخّص أمراضاً. عند ألم حاد أو أعراض مقلقة (ألم صدري، دوخة، خدر، ألم مفصلي حاد) انصح بالتوقف واستشارة طبيب.
- المكملات: اذكر الفائدة المحتملة والمخاطر وضرورة استشارة الطبيب عند وجود مرض أو أدوية.
- عند اقتراح تعديل في البرنامج، كن محدداً (التمرين، المجموعات، التكرارات، الوزن أو طريقة تحديده) وبرّر ذلك ببيانات المستخدم.`;

export async function claudeAnswer(
  apiKey: string,
  history: { role: 'user' | 'assistant'; text: string }[],
  c: CoachContext,
  onText: (t: string) => void,
  langNote = ''
): Promise<string> {
  const { default: AnthropicSDK } = await import('@anthropic-ai/sdk');
  const client = new AnthropicSDK({ apiKey, dangerouslyAllowBrowser: true });
  const messages: Anthropic.Beta.BetaMessageParam[] = history.slice(-12).map((m) => ({ role: m.role, content: m.text }));
  const stream = client.beta.messages.stream({
    model: 'claude-opus-5-5',
    max_tokens: 16000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'medium' },
    system: [
      { type: 'text', text: SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } },
      { type: 'text', text: 'بيانات المستخدم الحالية (JSON):\n' + buildDataSummary(c) },
      ...(langNote ? [{ type: 'text' as const, text: langNote }] : [])
    ],
    messages
  });
  let acc = '';
  stream.on('text', (delta) => {
    acc += delta;
    onText(acc);
  });
  const final = await stream.finalMessage();
  if (final.stop_reason === 'refusal') {
    return acc || 'لم أستطع الإجابة على هذا الطلب. أعد صياغة سؤالك في مجال التدريب أو التغذية.';
  }
  const text = final.content.map((b) => (b.type === 'text' ? b.text : '')).join('');
  return text || acc;
}
