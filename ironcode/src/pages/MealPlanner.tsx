import { useEffect, useState } from 'preact/hooks';
import { Check, ChevronLeft, ChevronRight, RefreshCw, Shuffle, ArrowLeftRight } from 'lucide-preact';
import type { MealPlanDay, MealSlot, PlannedItem } from '../lib/types';
import { put } from '../lib/db';
import { bump, profile, targets, toast } from '../lib/store';
import { addDays, fmtDate, today } from '../lib/date';
import { useFoodDay, usePlan } from '../lib/hooks';
import { setSlotEaten } from '../lib/actions';
import { alternativesFor, buildDayPlan, buildMealWith, SLOTS, slotTargets, templateName, templatesFor, totalsOf, equivalentGrams } from '../domain/mealplan';
import { FOOD_BY_ID, STATE_AR } from '../data/foods';
import { Bar, Callout, Hero, PageSkeleton, Sheet, fmt } from '../components/ui';
import { FoodIcon } from '../components/FoodIcon';

export function MealPlanner() {
  const p = profile.value!;
  const t = targets.value!;
  const [date, setDate] = useState(today());
  const plan = usePlan(date);
  const food = useFoodDay(date);
  const [swap, setSwap] = useState<{ slot: MealSlot; idx: number } | null>(null);
  const r = { allergens: p.allergens, excluded: p.excludedFoods };

  // Génération automatique du plan si absent
  useEffect(() => {
    if (plan === null) save(buildDayPlan(date, t, r));
  }, [plan, date]);

  async function save(next: MealPlanDay) {
    await put('plans', next);
    bump();
  }
  async function regenerate() {
    await save(buildDayPlan(date, t, r));
    toast('تمت إعادة حساب الخطة');
  }
  async function swapMeal(slot: MealSlot) {
    if (!plan) return;
    const cur = plan.meals.find((m) => m.slot === slot);
    const list = templatesFor(slot);
    const curIdx = list.findIndex((x) => x.id === cur?.templateId);
    for (let k = 1; k < list.length; k++) {
      const built = buildMealWith(slot, t, r, list[(curIdx + k + list.length) % list.length].id);
      if (built) {
        await save({ ...plan, meals: plan.meals.map((x) => (x.slot === slot ? built : x)) });
        if (food?.eatenSlots.includes(slot)) await setSlotEaten(date, slot, null);
        return;
      }
    }
    toast('لا توجد وجبة بديلة متوافقة مع قيودك', 'info');
  }
  async function swapItem(slot: MealSlot, idx: number, toId: string) {
    if (!plan) return;
    const meals = plan.meals.map((m) => {
      if (m.slot !== slot) return m;
      const it = m.items[idx];
      const items: PlannedItem[] = m.items.map((x, j) => (j === idx ? { ...x, foodId: toId, grams: equivalentGrams(it.foodId, it.grams, toId, it.role) } : x));
      return { ...m, items };
    });
    await save({ ...plan, meals });
    setSwap(null);
    toast('تم الاستبدال بكمية مكافئة');
  }
  async function toggleEaten(slot: MealSlot, items: PlannedItem[]) {
    const eaten = food?.eatenSlots.includes(slot);
    await setSlotEaten(date, slot, eaten ? null : items);
    if (!eaten) toast('سُجّلت الوجبة في سجل الأكل');
  }

  if (!plan) return <PageSkeleton />;
  const all = plan.meals.flatMap((m) => m.items);
  const tot = totalsOf(all);
  const stale = Math.abs(plan.targetsKcal - t.kcal) > 40;
  const swapCtx = swap ? plan.meals.find((m) => m.slot === swap.slot)?.items[swap.idx] : null;

  return (
    <div class="page">
      <Hero bg="meals" eyebrow="MEAL PLANNER" title="خطة الوجبات" sub="6 وجبات محسوبة على أهدافك، من أطعمة متوفرة في الجزائر" backTo="/nutrition" size="compact" />
      <div class="content stagger">
        <div class="date-nav card">
          <button class="icon-btn sm" aria-label="اليوم السابق" onClick={() => setDate(addDays(date, -1))}>
            <ChevronRight size={18} />
          </button>
          <strong>{date === today() ? 'اليوم' : date === addDays(today(), 1) ? 'غداً' : fmtDate(date)}</strong>
          <button class="icon-btn sm" aria-label="اليوم التالي" disabled={date >= addDays(today(), 6)} onClick={() => setDate(addDays(date, 1))}>
            <ChevronLeft size={18} />
          </button>
        </div>

        {stale && (
          <Callout kind="info">
            أهدافك تغيّرت منذ إنشاء هذه الخطة.{' '}
            <button class="link-btn" onClick={regenerate}>
              أعد الحساب
            </button>
          </Callout>
        )}

        <div class="card stack">
          <div class="row between">
            <span class="eyebrow plain latin">DAY TOTAL</span>
            <button class="btn btn-ghost btn-sm" onClick={regenerate}>
              <RefreshCw size={14} /> إعادة توليد
            </button>
          </div>
          <div class="grid-4 macro-grid">
            <div>
              <b class="num">{fmt(tot.kcal)}</b>
              <span>/ {fmt(t.kcal)} kcal</span>
            </div>
            <div>
              <b class="num">{fmt(tot.p)}</b>
              <span>/ {t.protein} بروتين</span>
            </div>
            <div>
              <b class="num">{fmt(tot.c)}</b>
              <span>/ {t.carbs} كربو</span>
            </div>
            <div>
              <b class="num">{fmt(tot.f)}</b>
              <span>/ {t.fat} دهون</span>
            </div>
          </div>
          <Bar value={tot.kcal} max={t.kcal} />
        </div>

        {SLOTS.map((s) => {
          const m = plan.meals.find((x) => x.slot === s.id);
          if (!m)
            return (
              <div class="card dim" style={{ fontSize: 'var(--fs-sm)' }}>
                {s.ar}: لا توجد وجبة متوافقة مع قيودك الغذائية.
              </div>
            );
          const mt = totalsOf(m.items);
          const target = slotTargets(t, s.id);
          const eaten = food?.eatenSlots.includes(s.id);
          return (
            <article class={`card meal ${eaten ? 'eaten' : ''}`}>
              <div class="row between">
                <div class="stack" style={{ gap: 0 }}>
                  <span class="eyebrow plain latin">{s.en}</span>
                  <strong class="h3">{s.ar}</strong>
                  <span class="muted" style={{ fontSize: 'var(--fs-sm)' }}>
                    {templateName(m.templateId)}
                  </span>
                </div>
                <div class="stack" style={{ gap: 0, alignItems: 'flex-end' }}>
                  <span class="num h3">{fmt(mt.kcal)}</span>
                  <span class="dim num" style={{ fontSize: 'var(--fs-xs)' }}>
                    ~{fmt(target.kcal)} kcal
                  </span>
                </div>
              </div>
              <ul class="list meal__items">
                {m.items.map((it, idx) => {
                  const f = FOOD_BY_ID[it.foodId];
                  return (
                    <li class="list-item">
                      <FoodIcon food={f} size={16} />
                      <div class="grow stack" style={{ gap: 0 }}>
                        <span>{f?.ar}</span>
                        <span class="dim" style={{ fontSize: 'var(--fs-xs)' }}>
                          {f?.state ? STATE_AR[f.state] : ''}
                          {f?.unit && f.unit.g ? ` · ≈ ${fmt(it.grams / f.unit.g, 1)} ${f.unit.ar}` : ''}
                        </span>
                      </div>
                      <span class="num">{it.grams} غ</span>
                      {(it.role === 'P' || it.role === 'C' || it.role === 'F') && (
                        <button class="icon-btn sm" aria-label="بدائل" onClick={() => setSwap({ slot: s.id, idx })}>
                          <ArrowLeftRight size={14} />
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
              <div class="row dim num meal__macros">
                <span>P {fmt(mt.p)}</span>
                <span>C {fmt(mt.c)}</span>
                <span>F {fmt(mt.f)}</span>
                <span>Fiber {fmt(mt.fiber)}</span>
              </div>
              <div class="row" style={{ gap: 8 }}>
                <button class={`btn btn-sm grow ${eaten ? 'btn-primary' : 'btn-metal'}`} onClick={() => toggleEaten(s.id, m.items)}>
                  <Check size={14} /> {eaten ? 'مأكولة' : 'علّم كمأكولة'}
                </button>
                <button class="btn btn-ghost btn-sm" onClick={() => swapMeal(s.id)}>
                  <Shuffle size={14} /> وجبة أخرى
                </button>
              </div>
            </article>
          );
        })}
        <p class="dim" style={{ fontSize: 'var(--fs-xs)' }}>
          الأوزان للطعام كما هو مذكور (نيء/مطبوخ/جاف). القيم الغذائية من USDA FoodData Central؛ الأطباق المحلية (كسرة، لبن…) تقديرية. لا يوجد طعام ممنوع: الاستبدال يحافظ على نفس كمية البروتين أو الكربوهيدرات أو الدهون.
        </p>
      </div>

      <Sheet open={!!swap} onClose={() => setSwap(null)} title="بدائل مكافئة">
        {swapCtx && (
          <div class="stack">
            <p class="muted" style={{ fontSize: 'var(--fs-sm)' }}>
              بدل {FOOD_BY_ID[swapCtx.foodId]?.ar} ({swapCtx.grams} غ) — نفس كمية {swapCtx.role === 'P' ? 'البروتين' : swapCtx.role === 'C' ? 'الكربوهيدرات' : 'الدهون'} تقريباً:
            </p>
            <ul class="list">
              {alternativesFor(swapCtx.foodId, swapCtx.role, r, 8).map((a) => {
                const g = equivalentGrams(swapCtx.foodId, swapCtx.grams, a.id, swapCtx.role);
                return (
                  <li>
                    <button class="list-item pressable" style={{ width: '100%' }} onClick={() => swapItem(swap!.slot, swap!.idx, a.id)}>
                      <FoodIcon food={a} size={16} />
                      <span class="grow" style={{ textAlign: 'right' }}>
                        {a.ar}
                      </span>
                      <span class="num">{g} غ</span>
                      <span class="num dim" style={{ fontSize: 'var(--fs-xs)', minWidth: 56, textAlign: 'left' }}>
                        {fmt((a.kcal * g) / 100)} kcal
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </Sheet>
    </div>
  );
}
