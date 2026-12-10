import { useState } from 'preact/hooks';
import { BookOpen, ChevronLeft, ChevronRight, Droplets, FlaskConical, Info, Minus, Plus, Trash2, UtensilsCrossed, Database } from 'lucide-preact';
import { profile, targets, toast } from '../lib/store';
import { addDays, fmtDate, today } from '../lib/date';
import { isTrainingDay, useAsync, useDaily, useFoodDay } from '../lib/hooks';
import { addFoodEntries, addWater, customFoodMap, foodById, removeFoodEntry } from '../lib/actions';
import { SLOTS, totalsOf } from '../domain/mealplan';
import { GOAL_ADJ } from '../domain/nutrition';
import { SOURCES } from '../data/sources';
import { Bar, Callout, Hero, Ring, Section, Sheet, fmt } from '../components/ui';
import { FoodPicker } from '../components/FoodPicker';
import { FoodIcon } from '../components/FoodIcon';

export function Nutrition() {
  const p = profile.value!;
  const t = targets.value!;
  const [date, setDate] = useState(today());
  const food = useFoodDay(date);
  const daily = useDaily(date);
  const custom = useAsync(customFoodMap) ?? {};
  const [adding, setAdding] = useState(false);
  const [how, setHow] = useState(false);
  const tot = totalsOf(food?.entries ?? [], custom);
  const training = isTrainingDay(p, date);
  const waterTarget = t.waterMl + (training ? t.waterTrainingExtraMl : 0);
  const water = daily?.waterMl ?? 0;
  const left = t.kcal - tot.kcal;

  return (
    <div class="page">
      <Hero bg="nutrition" eyebrow="NUTRITION" title="التغذية" sub={GOAL_ADJ[p.goal].label} backTo={false} />
      <div class="content stagger">
        <div class="date-nav card">
          <button class="icon-btn sm" aria-label="اليوم السابق" onClick={() => setDate(addDays(date, -1))}>
            <ChevronRight size={18} />
          </button>
          <div class="stack" style={{ alignItems: 'center', gap: 0 }}>
            <strong>{date === today() ? 'اليوم' : fmtDate(date)}</strong>
            <span class="dim" style={{ fontSize: 'var(--fs-xs)' }}>{training ? 'يوم تدريب' : 'يوم راحة'}</span>
          </div>
          <button class="icon-btn sm" aria-label="اليوم التالي" disabled={date >= today()} onClick={() => setDate(addDays(date, 1))}>
            <ChevronLeft size={18} />
          </button>
        </div>

        <div class="card nut-hero">
          <Ring value={tot.kcal} max={t.kcal} size={150} stroke={11}>
            <span class="num ring-big">{fmt(Math.abs(left))}</span>
            <span class="dim ring-small">{left >= 0 ? 'سعرة متبقية' : 'سعرة زائدة'}</span>
          </Ring>
          <div class="stack grow" style={{ gap: 14 }}>
            <Macro label="بروتين" v={tot.p} max={t.protein} />
            <Macro label="كربوهيدرات" v={tot.c} max={t.carbs} silver />
            <Macro label="دهون" v={tot.f} max={t.fat} silver />
            <Macro label="ألياف" v={tot.fiber} max={t.fiber} silver />
          </div>
        </div>
        <div class="row between dim" style={{ fontSize: 'var(--fs-xs)' }}>
          <span>
            المستهلك <span class="num">{fmt(tot.kcal)}</span> / <span class="num">{fmt(t.kcal)}</span> kcal
          </span>
          <button class="link-btn" onClick={() => setHow(true)}>
            <Info size={13} /> كيف حُسبت أهدافي؟
          </button>
        </div>

        <div class="card water">
          <div class="row between">
            <span class="row" style={{ gap: 8 }}>
              <Droplets size={18} class="lime" /> <strong>الماء</strong>
            </span>
            <span class="num">
              {(water / 1000).toFixed(2)} <span class="dim">/ {(waterTarget / 1000).toFixed(1)} ل</span>
            </span>
          </div>
          <div class="water__glasses">
            {Array.from({ length: Math.ceil(waterTarget / 250) }, (_, k) => (
              <i class={k < Math.floor(water / 250) ? 'on' : ''} />
            ))}
          </div>
          <div class="row" style={{ gap: 8 }}>
            <button class="btn btn-ghost btn-sm" onClick={() => addWater(date, -250)} disabled={!water} aria-label="إنقاص كوب">
              <Minus size={14} />
            </button>
            <button class="btn btn-metal btn-sm grow" onClick={() => addWater(date, 250)}>
              <Plus size={14} /> كوب 250 مل
            </button>
            <button class="btn btn-metal btn-sm grow" onClick={() => addWater(date, 500)}>
              <Plus size={14} /> قارورة 500 مل
            </button>
          </div>
          {training && <span class="dim" style={{ fontSize: 'var(--fs-xs)' }}>يوم تدريب: +{t.waterTrainingExtraMl} مل مضافة للهدف.</span>}
        </div>

        <div class="grid-3">
          <a class="card pressable tile" href="#/meals">
            <UtensilsCrossed size={20} class="lime" />
            <strong>خطة الوجبات</strong>
          </a>
          <a class="card pressable tile" href="#/foods">
            <Database size={20} class="lime" />
            <strong>الأطعمة</strong>
          </a>
          <a class="card pressable tile" href="#/supplements">
            <FlaskConical size={20} class="lime" />
            <strong>المكملات</strong>
          </a>
        </div>

        <Section title="سجل الأكل" eyebrow="FOOD LOG">
          <button class="btn btn-primary btn-block" onClick={() => setAdding(true)}>
            <Plus size={16} /> إضافة طعام
          </button>
          {(food?.entries.length ?? 0) === 0 ? (
            <div class="card dim" style={{ fontSize: 'var(--fs-sm)' }}>
              لا شيء مسجّل لهذا اليوم. أضف ما أكلته، أو علّم وجبات خطتك كمأكولة من صفحة خطة الوجبات.
            </div>
          ) : (
            SLOTS.filter((s) => food!.entries.some((e) => e.meal === s.id)).map((s) => {
              const entries = food!.entries.filter((e) => e.meal === s.id);
              const st = totalsOf(entries, custom);
              return (
                <div class="card">
                  <div class="row between" style={{ marginBottom: 6 }}>
                    <strong>{s.ar}</strong>
                    <span class="num dim">{fmt(st.kcal)} kcal</span>
                  </div>
                  <ul class="list">
                    {entries.map((e) => {
                      const f = foodById(e.foodId, custom);
                      return (
                        <li class="list-item">
                          <FoodIcon food={f} size={16} />
                          <span class="grow">{f?.ar ?? 'طعام محذوف'}</span>
                          <span class="num dim">{e.grams} غ</span>
                          <button class="icon-btn sm" aria-label="حذف" onClick={async () => { await removeFoodEntry(date, e.id); toast('تم الحذف', 'info'); }}>
                            <Trash2 size={14} />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })
          )}
        </Section>
      </div>

      <FoodPicker open={adding} onClose={() => setAdding(false)} custom={custom} onAdd={async (foodId, grams, meal) => { await addFoodEntries(date, [{ foodId, grams, meal }]); toast('تمت الإضافة'); }} />

      <Sheet open={how} onClose={() => setHow(false)} title="حساب الأهداف">
        <div class="stack">
          <Row l="الأيض الأساسي (BMR)" v={`${t.bmr} kcal`} />
          <Row l="معامل النشاط" v={`× ${t.factor.toFixed(2)}`} />
          <Row l="الاحتياج اليومي (TDEE)" v={`${t.tdee} kcal`} />
          <Row l="تعديل الهدف" v={GOAL_ADJ[p.goal].label} />
          <Row l="الهدف اليومي" v={`${t.kcal} kcal`} />
          <div class="hairline" />
          <Row l="بروتين" v={`${t.protein} غ (${(t.protein / t.refWeight).toFixed(1)} غ/كغ)`} />
          <Row l="دهون" v={`${t.fat} غ (≥ 20٪ من السعرات)`} />
          <Row l="كربوهيدرات" v={`${t.carbs} غ (الباقي)`} />
          <Row l="ألياف" v={`${t.fiber} غ (14 غ / 1000 kcal)`} />
          <Row l="ماء" v={`${(t.waterMl / 1000).toFixed(1)} ل (35 مل/كغ)`} />
          {t.warnings.map((w) => (
            <Callout kind="warn">{w}</Callout>
          ))}
          <p class="dim" style={{ fontSize: 'var(--fs-xs)' }}>
            هذه تقديرات انطلاق. القاعدة: إذا لم يتحرك وزنك في الاتجاه المطلوب بعد أسبوعين من القياس المنتظم، عدّل السعرات بـ 100–200 kcal. {GOAL_ADJ[p.goal].rate}.
          </p>
          <span class="eyebrow plain latin row" style={{ gap: 6 }}>
            <BookOpen size={13} /> SOURCES
          </span>
          <ul class="sources">
            {SOURCES.map((s) => (
              <li>
                {s.url ? (
                  <a href={s.url} target="_blank" rel="noopener noreferrer">
                    {s.text}
                  </a>
                ) : (
                  s.text
                )}
              </li>
            ))}
          </ul>
        </div>
      </Sheet>
    </div>
  );
}

function Macro(props: { label: string; v: number; max: number; silver?: boolean }) {
  return (
    <div class="stack" style={{ gap: 5 }}>
      <div class="row between" style={{ fontSize: 'var(--fs-sm)' }}>
        <span class="muted">{props.label}</span>
        <span class="num">
          {fmt(props.v)}
          <span class="dim">/{fmt(props.max)}غ</span>
        </span>
      </div>
      <Bar value={props.v} max={props.max} silver={props.silver} />
    </div>
  );
}
function Row(props: { l: string; v: string }) {
  return (
    <div class="row between" style={{ fontSize: 'var(--fs-sm)' }}>
      <span class="muted">{props.l}</span>
      <span class="num">{props.v}</span>
    </div>
  );
}
