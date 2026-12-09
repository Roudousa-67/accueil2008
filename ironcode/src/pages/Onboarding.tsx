import { useMemo, useState } from 'preact/hooks';
import { ArrowLeft, ArrowRight, Dumbbell, Flame, Home, Mountain, Shield, Target, TrendingUp, User, Zap, Armchair, Footprints, Activity } from 'lucide-preact';
import type { ComponentChildren } from 'preact';
import type { Allergen, EquipmentAccess, Experience, Goal, Injury, Lifestyle, Profile, Sex } from '../lib/types';
import { saveProfile } from '../lib/store';
import { today, WEEKDAYS_AR } from '../lib/date';
import { computeTargets, GOAL_ADJ } from '../domain/nutrition';
import { PHASES, splitFor, startingPhase } from '../domain/program';
import { FOODS } from '../data/foods';
import { Callout, Chips, Segmented, Stepper } from '../components/ui';

export const GOAL_INFO: Record<Goal, { ar: string; en: string; desc: string }> = {
  muscle: { ar: 'بناء العضلات', en: 'MUSCLE BUILDING', desc: 'زيادة الكتلة العضلية بفائض حراري معتدل.' },
  lean_bulk: { ar: 'تضخيم نظيف', en: 'LEAN BULK', desc: 'زيادة بطيئة للعضل مع أقل دهون ممكنة.' },
  fat_loss: { ar: 'خسارة الدهون', en: 'FAT LOSS', desc: 'تنشيف مع الحفاظ على العضلات والقوة.' },
  recomp: { ar: 'إعادة تشكيل الجسم', en: 'RECOMPOSITION', desc: 'نقص الدهون وزيادة العضل في نفس الوقت.' },
  strength: { ar: 'القوة', en: 'STRENGTH', desc: 'أولوية لرفع الأحمال في التمارين الأساسية.' }
};
export const EXP_INFO: Record<Experience, { ar: string; desc: string }> = {
  none: { ar: 'بدون خبرة', desc: 'لم أتدرب بالأوزان من قبل.' },
  beginner: { ar: 'مبتدئ', desc: 'أقل من سنة تدريب منتظم.' },
  intermediate: { ar: 'متوسط', desc: '1–3 سنوات تدريب منتظم وأتقن التمارين الأساسية.' },
  advanced: { ar: 'متقدم', desc: 'أكثر من 3 سنوات مع تقدم موثّق.' }
};
export const EQUIP_INFO: Record<EquipmentAccess, { ar: string; desc: string }> = {
  gym: { ar: 'قاعة رياضية كاملة', desc: 'بار، دمبلز، أجهزة وكابلات.' },
  home_dumbbells: { ar: 'المنزل مع دمبلز', desc: 'دمبلز قابلة للتعديل، وربما مقعد وعقلة.' },
  bodyweight: { ar: 'وزن الجسم فقط', desc: 'بدون معدات، مع عقلة اختيارية.' }
};
export const LIFE_INFO: Record<Lifestyle, { ar: string; desc: string }> = {
  sedentary: { ar: 'مكتبي / جالس', desc: 'أغلب اليوم جالس، أقل من 5000 خطوة.' },
  light: { ar: 'نشاط خفيف', desc: 'مشي منتظم أو عمل فيه حركة متوسطة.' },
  active: { ar: 'نشيط', desc: 'عمل بدني أو أكثر من 10000 خطوة يومياً.' }
};
export const ALLERGEN_AR: Record<Allergen, string> = {
  lactose: 'اللاكتوز (الحليب)',
  eggs: 'البيض',
  gluten: 'الغلوتين (القمح)',
  fish: 'السمك',
  shellfish: 'القشريات',
  nuts: 'المكسرات',
  peanuts: 'الفول السوداني',
  sesame: 'السمسم'
};
export const INJURY_AR: Record<Injury, string> = {
  shoulder: 'الكتف',
  lower_back: 'أسفل الظهر',
  knee: 'الركبة',
  elbow: 'المرفق',
  wrist: 'المعصم',
  hip: 'الورك',
  neck: 'الرقبة'
};

const DEFAULT_DAYS: Record<number, number[]> = { 2: [0, 3], 3: [6, 1, 3], 4: [6, 0, 2, 3], 5: [6, 0, 1, 3, 4], 6: [6, 0, 1, 2, 3, 4] };

function Option(props: { selected: boolean; onClick: () => void; icon?: ComponentChildren; title: string; desc?: string; tag?: string }) {
  return (
    <button type="button" class="option pressable" aria-pressed={props.selected} onClick={props.onClick}>
      {props.icon && <span class="option__icon">{props.icon}</span>}
      <span class="stack" style={{ gap: 2 }}>
        {props.tag && <span class="eyebrow plain latin">{props.tag}</span>}
        <span class="option__title">{props.title}</span>
        {props.desc && <span class="option__desc">{props.desc}</span>}
      </span>
    </button>
  );
}

const STEPS = ['welcome', 'body', 'experience', 'goal', 'schedule', 'equipment', 'lifestyle', 'food', 'injuries', 'summary'] as const;
const BGS = ['deadlift', 'onb1', 'onb1', 'onb2', 'onb2', 'rack', 'onb3', 'meals', 'recovery', 'hall'];

export function Onboarding() {
  const [i, setI] = useState(0);
  const [saving, setSaving] = useState(false);
  const [foodQ, setFoodQ] = useState('');
  const [p, setP] = useState<Profile>({
    name: '',
    sex: 'male',
    age: 25,
    heightCm: 175,
    weightKg: 75,
    targetWeightKg: 75,
    experience: 'beginner',
    goal: 'muscle',
    daysPerWeek: 4,
    trainingWeekdays: DEFAULT_DAYS[4],
    sessionMinutes: 60,
    trainingTime: '18:00',
    equipment: 'gym',
    hasBench: true,
    hasPullupBar: true,
    lifestyle: 'light',
    allergens: [],
    excludedFoods: [],
    injuries: [],
    injuryNotes: '',
    createdAt: today()
  });
  const set = (patch: Partial<Profile>) => setP({ ...p, ...patch });
  const step = STEPS[i];

  const valid = useMemo(() => {
    if (step === 'body') return p.age >= 14 && p.age <= 90 && p.heightCm >= 130 && p.heightCm <= 230 && p.weightKg >= 35 && p.weightKg <= 250 && p.targetWeightKg >= 35;
    if (step === 'schedule') return p.trainingWeekdays.length === p.daysPerWeek;
    return true;
  }, [p, step]);

  const t = useMemo(() => computeTargets(p), [p]);
  const phase = PHASES[startingPhase(p.experience) - 1];
  const split = splitFor(p.daysPerWeek, phase.id);

  async function finish() {
    setSaving(true);
    await saveProfile({ ...p, name: p.name.trim(), createdAt: today() });
  }

  const next = () => (i < STEPS.length - 1 ? setI(i + 1) : finish());
  const prev = () => i > 0 && setI(i - 1);

  return (
    <div class="onb">
      <div class="onb__bg" style={{ backgroundImage: `url(./img/bg/${BGS[i]}.webp)` }} key={BGS[i]} />
      <div class="onb__shade" />
      <div class="onb__progress" aria-hidden="true">
        {STEPS.slice(1).map((_, k) => (
          <i class={k < i ? 'on' : ''} />
        ))}
      </div>
      <div class="onb__body page" key={step}>
        {step === 'welcome' && (
          <div class="onb__welcome">
            <div class="wordmark__text latin" style={{ fontSize: '3.4rem', textAlign: 'right' }}>
              IRON <b>CODE</b>
            </div>
            <h1 class="h-display">نظامك التدريبي الشخصي.</h1>
            <p class="lead">بضع أسئلة لبناء ملفك البدني: البرنامج، التغذية والاستشفاء تُحسب كلها من بياناتك. بياناتك تبقى على هذا الجهاز فقط.</p>
            <label class="field">
              <span>اسمك (اختياري)</span>
              <input class="input" value={p.name} maxLength={30} placeholder="مثلاً: أمين" onInput={(e) => set({ name: e.currentTarget.value })} />
            </label>
          </div>
        )}

        {step === 'body' && (
          <div class="stack lg">
            <Head n="01" en="BODY" title="بياناتك الجسدية" />
            <Segmented<Sex> value={p.sex} onChange={(sex) => set({ sex })} options={[{ value: 'male', label: 'ذكر' }, { value: 'female', label: 'أنثى' }]} />
            <div class="grid-2">
              <Field label="العمر">
                <Stepper value={p.age} onChange={(v) => set({ age: v ?? 0 })} min={14} max={90} unit="سنة" />
              </Field>
              <Field label="الطول">
                <Stepper value={p.heightCm} onChange={(v) => set({ heightCm: v ?? 0 })} min={130} max={230} unit="سم" />
              </Field>
              <Field label="الوزن الحالي">
                <Stepper value={p.weightKg} onChange={(v) => set({ weightKg: v ?? 0 })} step={0.5} min={35} max={250} unit="كغ" />
              </Field>
              <Field label="الوزن المستهدف">
                <Stepper value={p.targetWeightKg} onChange={(v) => set({ targetWeightKg: v ?? 0 })} step={0.5} min={35} max={250} unit="كغ" />
              </Field>
            </div>
            {p.age < 18 && <Callout kind="warn">أقل من 18 سنة: البرنامج يبقى محافظاً (تقنية أولاً، بدون أحمال قصوى). يُنصح بإشراف مدرب مؤهل.</Callout>}
          </div>
        )}

        {step === 'experience' && (
          <div class="stack lg">
            <Head n="02" en="EXPERIENCE" title="خبرتك في التدريب" />
            <div class="stack">
              {(Object.keys(EXP_INFO) as Experience[]).map((k) => (
                <Option selected={p.experience === k} onClick={() => set({ experience: k })} title={EXP_INFO[k].ar} desc={EXP_INFO[k].desc} tag={PHASES[startingPhase(k) - 1].code} />
              ))}
            </div>
          </div>
        )}

        {step === 'goal' && (
          <div class="stack lg">
            <Head n="03" en="GOAL" title="هدفك الأساسي" />
            <div class="stack">
              {(Object.keys(GOAL_INFO) as Goal[]).map((k) => {
                const Icon = { muscle: Dumbbell, lean_bulk: TrendingUp, fat_loss: Flame, recomp: Target, strength: Mountain }[k];
                return <Option selected={p.goal === k} onClick={() => set({ goal: k })} icon={<Icon size={22} />} tag={GOAL_INFO[k].en} title={GOAL_INFO[k].ar} desc={GOAL_INFO[k].desc} />;
              })}
            </div>
          </div>
        )}

        {step === 'schedule' && (
          <div class="stack lg">
            <Head n="04" en="SCHEDULE" title="وقتك للتدريب" />
            <Field label="عدد الحصص في الأسبوع">
              <Segmented<number> value={p.daysPerWeek} onChange={(d) => set({ daysPerWeek: d, trainingWeekdays: DEFAULT_DAYS[d] })} options={[2, 3, 4, 5, 6].map((d) => ({ value: d, label: String(d) }))} />
            </Field>
            <Field label={`أيام التدريب (${p.trainingWeekdays.length}/${p.daysPerWeek})`}>
              <div class="weekdays">
                {[6, 0, 1, 2, 3, 4, 5].map((d) => {
                  const on = p.trainingWeekdays.includes(d);
                  return (
                    <button
                      type="button"
                      class="chip"
                      aria-pressed={on}
                      onClick={() => {
                        if (on) set({ trainingWeekdays: p.trainingWeekdays.filter((x) => x !== d) });
                        else if (p.trainingWeekdays.length < p.daysPerWeek) set({ trainingWeekdays: [...p.trainingWeekdays, d] });
                      }}
                    >
                      {WEEKDAYS_AR[d]}
                    </button>
                  );
                })}
              </div>
            </Field>
            <div class="grid-2">
              <Field label="مدة الحصة">
                <Stepper value={p.sessionMinutes} onChange={(v) => set({ sessionMinutes: v ?? 30 })} step={5} min={30} max={120} unit="دقيقة" />
              </Field>
              <Field label="وقت التدريب المعتاد">
                <input class="input num" type="time" value={p.trainingTime} onInput={(e) => set({ trainingTime: e.currentTarget.value })} />
              </Field>
            </div>
          </div>
        )}

        {step === 'equipment' && (
          <div class="stack lg">
            <Head n="05" en="EQUIPMENT" title="المعدات المتوفرة" />
            <div class="stack">
              {(Object.keys(EQUIP_INFO) as EquipmentAccess[]).map((k) => {
                const Icon = { gym: Dumbbell, home_dumbbells: Home, bodyweight: User }[k];
                return <Option selected={p.equipment === k} onClick={() => set({ equipment: k, hasBench: k === 'gym' ? true : p.hasBench, hasPullupBar: k === 'gym' ? true : p.hasPullupBar })} icon={<Icon size={22} />} title={EQUIP_INFO[k].ar} desc={EQUIP_INFO[k].desc} />;
              })}
            </div>
            {p.equipment !== 'gym' && (
              <div class="card stack">
                <ToggleRow label="عندي مقعد (بنك)" checked={p.hasBench} onChange={(v) => set({ hasBench: v })} />
                <div class="hairline" />
                <ToggleRow label="عندي عقلة (بار للسحب)" checked={p.hasPullupBar} onChange={(v) => set({ hasPullupBar: v })} />
              </div>
            )}
          </div>
        )}

        {step === 'lifestyle' && (
          <div class="stack lg">
            <Head n="06" en="DAILY ACTIVITY" title="نشاطك اليومي خارج التمرين" />
            <div class="stack">
              {(Object.keys(LIFE_INFO) as Lifestyle[]).map((k) => {
                const Icon = { sedentary: Armchair, light: Footprints, active: Activity }[k];
                return <Option selected={p.lifestyle === k} onClick={() => set({ lifestyle: k })} icon={<Icon size={22} />} title={LIFE_INFO[k].ar} desc={LIFE_INFO[k].desc} />;
              })}
            </div>
          </div>
        )}

        {step === 'food' && (
          <div class="stack lg">
            <Head n="07" en="NUTRITION" title="الحساسية والأطعمة المستبعدة" />
            <Field label="حساسية أو عدم تحمّل">
              <Chips<Allergen> wrap value={p.allergens} onChange={(allergens) => set({ allergens })} options={(Object.keys(ALLERGEN_AR) as Allergen[]).map((a) => ({ value: a, label: ALLERGEN_AR[a] }))} />
            </Field>
            <Field label="أطعمة لا تريدها في خطتك">
              <input class="input" placeholder="ابحث عن طعام…" value={foodQ} onInput={(e) => setFoodQ(e.currentTarget.value)} />
              <div class="chips wrap" style={{ marginTop: 10, maxHeight: 220, overflowY: 'auto' }}>
                {FOODS.filter((f) => p.excludedFoods.includes(f.id) || !foodQ || f.ar.includes(foodQ))
                  .slice(0, 40)
                  .map((f) => {
                    const on = p.excludedFoods.includes(f.id);
                    return (
                      <button type="button" class="chip" aria-pressed={on} onClick={() => set({ excludedFoods: on ? p.excludedFoods.filter((x) => x !== f.id) : [...p.excludedFoods, f.id] })}>
                        {f.ar}
                      </button>
                    );
                  })}
              </div>
            </Field>
            <p class="dim" style={{ fontSize: 'var(--fs-sm)' }}>
              لا يوجد طعام «ممنوع» في IRON CODE: كل الأطعمة تدخل بكميات محسوبة. هنا تستبعد فقط ما لا تريده أو لا تتحمّله.
            </p>
          </div>
        )}

        {step === 'injuries' && (
          <div class="stack lg">
            <Head n="08" en="LIMITATIONS" title="إصابات أو مناطق حساسة" />
            <Chips<Injury> wrap value={p.injuries} onChange={(injuries) => set({ injuries })} options={(Object.keys(INJURY_AR) as Injury[]).map((a) => ({ value: a, label: INJURY_AR[a] }))} />
            <label class="field">
              <span>ملاحظات (اختياري)</span>
              <textarea class="textarea" rows={3} value={p.injuryNotes} placeholder="مثلاً: ألم خفيف في الكتف الأيمن عند الضغط فوق الرأس" onInput={(e) => set({ injuryNotes: e.currentTarget.value })} />
            </label>
            {p.injuries.length > 0 && <Callout kind="info">التمارين التي تضغط على هذه المناطق تُستبعد تلقائياً من برنامجك. هذا لا يعوّض رأي طبيب أو أخصائي علاج طبيعي.</Callout>}
          </div>
        )}

        {step === 'summary' && (
          <div class="stack lg">
            <Head n="09" en="YOUR PROFILE" title={p.name ? `ملفك جاهز، ${p.name}` : 'ملفك البدني جاهز'} />
            <div class="card card-metal stack">
              <span class="eyebrow plain latin">{phase.code} · {phase.en}</span>
              <div class="h2">{phase.ar}</div>
              <p class="muted" style={{ fontSize: 'var(--fs-sm)' }}>{phase.focus}</p>
              <div class="hairline" />
              <div class="row between">
                <span class="muted">التقسيم</span>
                <span>{split.name}</span>
              </div>
              <div class="row between">
                <span class="muted">الحصص</span>
                <span>
                  <span class="num">{p.daysPerWeek}</span> × <span class="num">{p.sessionMinutes}</span> د
                </span>
              </div>
            </div>
            <div class="card stack">
              <span class="eyebrow plain latin">DAILY TARGETS</span>
              <div class="row between" style={{ alignItems: 'baseline' }}>
                <span class="h-display num">{t.kcal}</span>
                <span class="muted">سعرة / يوم</span>
              </div>
              <div class="grid-3">
                <MiniStat label="بروتين" v={t.protein} u="غ" />
                <MiniStat label="كربوهيدرات" v={t.carbs} u="غ" />
                <MiniStat label="دهون" v={t.fat} u="غ" />
                <MiniStat label="ألياف" v={t.fiber} u="غ" />
                <MiniStat label="ماء" v={(t.waterMl / 1000).toFixed(1)} u="ل" />
                <MiniStat label="BMI" v={t.bmi} u="" />
              </div>
              <p class="dim" style={{ fontSize: 'var(--fs-xs)' }}>
                {GOAL_ADJ[p.goal].label} — {GOAL_ADJ[p.goal].rate}. معادلة Mifflin-St Jeor؛ تقدير يُضبط حسب تطور وزنك الفعلي.
              </p>
            </div>
            {t.warnings.map((w) => (
              <Callout kind="warn">{w}</Callout>
            ))}
            <div class="row" style={{ gap: 8 }}>
              <Shield size={16} class="dim" />
              <span class="dim" style={{ fontSize: 'var(--fs-xs)' }}>كل بياناتك محفوظة محلياً على هذا الجهاز، بدون حساب ولا خادم.</span>
            </div>
          </div>
        )}
      </div>

      <div class="onb__foot">
        {i > 0 ? (
          <button class="icon-btn" aria-label="السابق" onClick={prev}>
            <ArrowRight size={20} />
          </button>
        ) : (
          <span />
        )}
        <button class="btn btn-primary grow" disabled={!valid || saving} onClick={next}>
          {step === 'welcome' ? 'لنبدأ' : step === 'summary' ? (saving ? 'جارٍ الحفظ…' : 'ابدأ البرنامج') : 'التالي'}
          {step === 'summary' ? <Zap size={18} /> : <ArrowLeft size={18} />}
        </button>
      </div>
    </div>
  );
}

function Head(props: { n: string; en: string; title: string }) {
  return (
    <div class="stack sm">
      <span class="eyebrow latin">
        {props.n} — {props.en}
      </span>
      <h1 class="h1">{props.title}</h1>
    </div>
  );
}
function Field(props: { label: string; children: ComponentChildren }) {
  return (
    <div class="field">
      <span>{props.label}</span>
      {props.children}
    </div>
  );
}
function ToggleRow(props: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div class="row between">
      <span>{props.label}</span>
      <button type="button" role="switch" aria-checked={props.checked} class="toggle" onClick={() => props.onChange(!props.checked)} />
    </div>
  );
}
function MiniStat(props: { label: string; v: number | string; u: string }) {
  return (
    <div class="stack" style={{ gap: 0 }}>
      <span class="dim" style={{ fontSize: 'var(--fs-xs)' }}>{props.label}</span>
      <span class="num" style={{ fontSize: 'var(--fs-lg)', fontWeight: 600 }}>
        {props.v}
        <small class="dim"> {props.u}</small>
      </span>
    </div>
  );
}
