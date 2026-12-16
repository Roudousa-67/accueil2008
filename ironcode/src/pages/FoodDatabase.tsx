import { useMemo, useState } from 'preact/hooks';
import { Plus, Search, Trash2 } from 'lucide-preact';
import type { CustomFood } from '../lib/types';
import { all, del, put, uid } from '../lib/db';
import { bump, profile, toast } from '../lib/store';
import { today } from '../lib/date';
import { useAsync } from '../lib/hooks';
import { addFoodEntries, customToFood } from '../lib/actions';
import { CAT_AR, FOODS, STATE_AR, suitability, type Food, type FoodCat } from '../data/foods';
import { ALLERGEN_AR } from './Onboarding';
import { Empty, Hero, Sheet, Stepper, fmt } from '../components/ui';
import { FoodIcon } from '../components/FoodIcon';
import { FoodPicker } from '../components/FoodPicker';

type SortKey = 'name' | 'protein' | 'kcal';

export function FoodDatabase() {
  const p = profile.value!;
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<FoodCat | 'custom' | null>(null);
  const [sort, setSort] = useState<SortKey>('name');
  const [detail, setDetail] = useState<Food | null>(null);
  const [logFood, setLogFood] = useState<Food | null>(null);
  const [creating, setCreating] = useState(false);
  const customList = useAsync(() => all('customFoods')) ?? [];
  const custom = useMemo(() => Object.fromEntries(customList.map((c) => [c.id, customToFood(c)])), [customList]);

  const list = useMemo(() => {
    const base = cat === 'custom' ? Object.values(custom) : FOODS.filter((f) => !cat || f.cat === cat);
    const filtered = base.filter((f) => !q || f.ar.includes(q.trim()));
    const sorted = [...filtered];
    if (sort === 'protein') sorted.sort((a, b) => b.p / Math.max(1, b.kcal) - a.p / Math.max(1, a.kcal));
    if (sort === 'kcal') sorted.sort((a, b) => a.kcal - b.kcal);
    return sorted;
  }, [q, cat, sort, custom]);

  return (
    <div class="page">
      <Hero bg="foods" eyebrow="FOOD DATABASE" title="قاعدة الأطعمة" sub={`${FOODS.length} طعاماً — القيم لكل 100 غ`} backTo="/nutrition" size="compact" />
      <div class="content">
        <div class="search-bar">
          <Search size={18} class="dim" />
          <input class="grow" placeholder="ابحث عن طعام…" value={q} onInput={(e) => setQ(e.currentTarget.value)} />
        </div>
        <div class="chips scroll-x">
          <button class="chip" aria-pressed={!cat} onClick={() => setCat(null)}>
            الكل
          </button>
          {(Object.keys(CAT_AR) as FoodCat[]).map((c) => (
            <button class="chip" aria-pressed={cat === c} onClick={() => setCat(c)}>
              {CAT_AR[c]}
            </button>
          ))}
          <button class="chip" aria-pressed={cat === 'custom'} onClick={() => setCat('custom')}>
            أطعمتي
          </button>
        </div>
        <div class="row between">
          <div class="segmented sm">
            {(
              [
                ['name', 'الاسم'],
                ['protein', 'الأغنى بروتيناً'],
                ['kcal', 'الأخف']
              ] as [SortKey, string][]
            ).map(([k, l]) => (
              <button aria-pressed={sort === k} onClick={() => setSort(k)}>
                {l}
              </button>
            ))}
          </div>
          <button class="btn btn-ghost btn-sm" onClick={() => setCreating(true)}>
            <Plus size={14} /> طعام خاص
          </button>
        </div>

        {list.length === 0 ? (
          <Empty icon={<Search size={22} />} title={cat === 'custom' ? 'لا توجد أطعمة خاصة' : 'لا نتائج'} text={cat === 'custom' ? 'أضف منتجاً من ملصقه الغذائي (لكل 100 غ).' : 'جرّب كلمة أخرى.'} action={cat === 'custom' ? <button class="btn btn-primary btn-sm" onClick={() => setCreating(true)}>إضافة</button> : undefined} />
        ) : (
          <div class="card" style={{ padding: '4px 14px' }}>
            <ul class="list">
              {list.map((f) => (
                <li>
                  <button class="list-item pressable" style={{ width: '100%' }} onClick={() => setDetail(f)}>
                    <FoodIcon food={f} />
                    <div class="grow stack" style={{ gap: 0, textAlign: 'right' }}>
                      <span>
                        {f.ar} {f.estimate && <span class="badge">تقديري</span>}
                      </span>
                      <span class="dim num" style={{ fontSize: 'var(--fs-xs)' }}>
                        P {f.p} · C {f.c} · F {f.f}
                      </span>
                    </div>
                    <span class="num">{f.kcal}</span>
                    <span class="dim" style={{ fontSize: 'var(--fs-xs)' }}>
                      kcal
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        <p class="dim" style={{ fontSize: 'var(--fs-xs)' }}>
          المصدر: USDA FoodData Central (fdc.nal.usda.gov). الأطعمة المحلية المعلّمة «تقديري» تختلف حسب الوصفة.
        </p>
      </div>

      <Sheet open={!!detail} onClose={() => setDetail(null)} title={detail?.ar}>
        {detail && (
          <div class="stack">
            <div class="row" style={{ gap: 12 }}>
              <FoodIcon food={detail} size={28} />
              <div class="stack" style={{ gap: 0 }}>
                <span class="muted">{custom[detail.id] ? 'طعام خاص' : CAT_AR[detail.cat]}</span>
                {detail.state && <span class="dim" style={{ fontSize: 'var(--fs-xs)' }}>الوزن: {STATE_AR[detail.state]}</span>}
              </div>
            </div>
            <div class="grid-4 macro-grid">
              <div>
                <b class="num">{detail.kcal}</b>
                <span>kcal</span>
              </div>
              <div>
                <b class="num">{detail.p}</b>
                <span>بروتين</span>
              </div>
              <div>
                <b class="num">{detail.c}</b>
                <span>كربو</span>
              </div>
              <div>
                <b class="num">{detail.f}</b>
                <span>دهون</span>
              </div>
            </div>
            <div class="row between" style={{ fontSize: 'var(--fs-sm)' }}>
              <span class="muted">ألياف</span>
              <span class="num">{detail.fiber} غ</span>
            </div>
            {detail.unit && (
              <div class="row between" style={{ fontSize: 'var(--fs-sm)' }}>
                <span class="muted">{detail.unit.ar}</span>
                <span class="num">
                  ≈ {detail.unit.g} غ · {fmt((detail.kcal * detail.unit.g) / 100)} kcal
                </span>
              </div>
            )}
            {detail.allergens.length > 0 && (
              <div class="row wrap" style={{ gap: 6 }}>
                {detail.allergens.map((a) => (
                  <span class={`badge ${p.allergens.includes(a) ? 'danger' : ''}`}>{ALLERGEN_AR[a]}</span>
                ))}
              </div>
            )}
            {(() => {
              const s = suitability(detail, p.goal);
              return <div class={`suit suit-${s.level}`}>{s.text}</div>;
            })()}
            {detail.note && <p class="dim" style={{ fontSize: 'var(--fs-sm)' }}>{detail.note}</p>}
            <div class="row" style={{ gap: 8 }}>
              <button class="btn btn-primary grow" onClick={() => { setLogFood(detail); setDetail(null); }}>
                <Plus size={16} /> أضف لسجل اليوم
              </button>
              {custom[detail.id] && (
                <button class="btn btn-danger" onClick={async () => { await del('customFoods', detail.id); bump(); setDetail(null); toast('تم الحذف', 'info'); }} aria-label="حذف">
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          </div>
        )}
      </Sheet>

      <FoodPicker open={!!logFood} initial={logFood} onClose={() => setLogFood(null)} custom={custom} onAdd={async (foodId, grams, meal) => { await addFoodEntries(today(), [{ foodId, grams, meal }]); toast('أُضيف إلى سجل اليوم'); }} />
      <CustomFoodSheet open={creating} onClose={() => setCreating(false)} />
    </div>
  );
}

function CustomFoodSheet(props: { open: boolean; onClose: () => void }) {
  const [f, setF] = useState<Omit<CustomFood, 'id'>>({ name: '', kcal: 0, p: 0, c: 0, f: 0, fiber: 0 });
  const set = (patch: Partial<CustomFood>) => setF({ ...f, ...patch });
  const macroK = f.p * 4 + f.c * 4 + f.f * 9;
  const mismatch = f.kcal > 0 && Math.abs(macroK - f.kcal) > Math.max(25, f.kcal * 0.2);
  return (
    <Sheet open={props.open} onClose={props.onClose} title="طعام خاص (لكل 100 غ)">
      <div class="stack">
        <label class="field">
          <span>الاسم</span>
          <input class="input" value={f.name} onInput={(e) => set({ name: e.currentTarget.value })} placeholder="مثلاً: ياغورت يوناني ماركة …" />
        </label>
        <div class="grid-2">
          {(
            [
              ['kcal', 'السعرات'],
              ['p', 'بروتين غ'],
              ['c', 'كربوهيدرات غ'],
              ['f', 'دهون غ'],
              ['fiber', 'ألياف غ']
            ] as [Exclude<keyof CustomFood, 'id' | 'name'>, string][]
          ).map(([k, l]) => (
            <label class="field">
              <span>{l}</span>
              <Stepper value={f[k]} onChange={(v) => set({ [k]: v ?? 0 })} step={k === 'kcal' ? 10 : 0.5} max={k === 'kcal' ? 900 : 100} />
            </label>
          ))}
        </div>
        {mismatch && <p class="warn" style={{ fontSize: 'var(--fs-xs)' }}>تنبيه: المغذيات تعطي ≈ {Math.round(macroK)} kcal، تحقق من الملصق.</p>}
        <button
          class="btn btn-primary btn-block"
          disabled={!f.name.trim() || f.kcal <= 0}
          onClick={async () => {
            await put('customFoods', { ...f, name: f.name.trim(), id: 'c_' + uid() });
            bump();
            toast('تمت الإضافة');
            setF({ name: '', kcal: 0, p: 0, c: 0, f: 0, fiber: 0 });
            props.onClose();
          }}
        >
          حفظ
        </button>
      </div>
    </Sheet>
  );
}
