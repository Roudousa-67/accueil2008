import { useMemo, useState } from 'preact/hooks';
import { Search } from 'lucide-preact';
import { FOODS, type Food } from '../data/foods';
import { SLOTS } from '../domain/mealplan';
import type { MealSlot } from '../lib/types';
import { Sheet, Stepper, fmt } from './ui';
import { FoodIcon } from './FoodIcon';

/** Feuille d'ajout d'un aliment au journal : recherche → quantité → repas. */
export function FoodPicker(props: { open: boolean; onClose: () => void; custom: Record<string, Food>; onAdd: (foodId: string, grams: number, meal: MealSlot) => void; initial?: Food | null; defaultMeal?: MealSlot }) {
  const [q, setQ] = useState('');
  const [sel, setSel] = useState<Food | null>(props.initial ?? null);
  const [grams, setGrams] = useState<number | null>(100);
  const [meal, setMeal] = useState<MealSlot>(props.defaultMeal ?? guessMeal());
  const list = useMemo(() => {
    const all = [...Object.values(props.custom), ...FOODS];
    return all.filter((f) => !q || f.ar.includes(q.trim())).slice(0, 60);
  }, [q, props.custom]);
  const current = sel ?? props.initial ?? null;
  const k = (grams ?? 0) / 100;
  function close() {
    setSel(null);
    setQ('');
    setGrams(100);
    props.onClose();
  }
  return (
    <Sheet open={props.open} onClose={close} title={current ? current.ar : 'إضافة طعام'}>
      {!current ? (
        <div class="stack">
          <div class="search-bar">
            <Search size={18} class="dim" />
            <input class="grow" placeholder="ابحث…" value={q} onInput={(e) => setQ(e.currentTarget.value)} autoFocus />
          </div>
          <ul class="list" style={{ maxHeight: '55vh', overflowY: 'auto' }}>
            {list.map((f) => (
              <li>
                <button class="list-item pressable" style={{ width: '100%' }} onClick={() => { setSel(f); setGrams(f.unit?.g ?? 100); }}>
                  <FoodIcon food={f} />
                  <span class="grow" style={{ textAlign: 'right' }}>
                    {f.ar}
                  </span>
                  <span class="num dim" style={{ fontSize: 'var(--fs-xs)' }}>
                    {f.kcal} kcal/100غ
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div class="stack lg">
          <div class="field">
            <span>الكمية</span>
            <Stepper value={grams} onChange={setGrams} step={current.unit?.g ?? 10} min={0} max={2000} unit="غرام" />
            {current.unit && (
              <span class="dim" style={{ fontSize: 'var(--fs-xs)' }}>
                {current.unit.ar} ≈ {current.unit.g} غ · {fmt((grams ?? 0) / current.unit.g, 1)} {current.unit.ar}
              </span>
            )}
          </div>
          <div class="grid-4 macro-grid">
            <div>
              <b class="num">{fmt(current.kcal * k)}</b>
              <span>kcal</span>
            </div>
            <div>
              <b class="num">{fmt(current.p * k, 1)}</b>
              <span>بروتين</span>
            </div>
            <div>
              <b class="num">{fmt(current.c * k, 1)}</b>
              <span>كربو</span>
            </div>
            <div>
              <b class="num">{fmt(current.f * k, 1)}</b>
              <span>دهون</span>
            </div>
          </div>
          <div class="field">
            <span>الوجبة</span>
            <select class="select" value={meal} onChange={(e) => setMeal(e.currentTarget.value as MealSlot)}>
              {SLOTS.map((s) => (
                <option value={s.id}>{s.ar}</option>
              ))}
            </select>
          </div>
          <div class="row" style={{ gap: 8 }}>
            {!props.initial && (
              <button class="btn btn-ghost grow" onClick={() => setSel(null)}>
                رجوع
              </button>
            )}
            <button
              class="btn btn-primary grow"
              disabled={!grams}
              onClick={() => {
                props.onAdd(current.id, grams ?? 0, meal);
                close();
              }}
            >
              إضافة إلى اليوم
            </button>
          </div>
        </div>
      )}
    </Sheet>
  );
}

function guessMeal(): MealSlot {
  const h = new Date().getHours();
  return h < 10 ? 'breakfast' : h < 12 ? 'snack_am' : h < 15 ? 'lunch' : h < 18 ? 'pre' : h < 20 ? 'post' : 'dinner';
}
