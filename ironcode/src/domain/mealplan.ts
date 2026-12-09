import type { Allergen, MealPlanDay, MealSlot, PlannedItem, PlannedMeal } from '../lib/types.ts';
import { FOODS, FOOD_BY_ID, type Food, type FoodRole } from '../data/foods.ts';
import type { Targets } from './nutrition.ts';

export const SLOTS: { id: MealSlot; ar: string; en: string; share: number; time: number }[] = [
  { id: 'breakfast', ar: 'الفطور', en: 'BREAKFAST', share: 0.2, time: -1 },
  { id: 'snack_am', ar: 'وجبة خفيفة صباحية', en: 'MORNING SNACK', share: 0.1, time: -1 },
  { id: 'lunch', ar: 'الغداء', en: 'LUNCH', share: 0.25, time: -1 },
  { id: 'pre', ar: 'قبل التمرين', en: 'PRE-WORKOUT', share: 0.1, time: -1 },
  { id: 'post', ar: 'بعد التمرين', en: 'POST-WORKOUT', share: 0.15, time: -1 },
  { id: 'dinner', ar: 'العشاء', en: 'DINNER', share: 0.2, time: -1 }
];
export const SLOT_AR: Record<MealSlot, string> = Object.fromEntries(SLOTS.map((s) => [s.id, s.ar])) as Record<MealSlot, string>;

interface TemplateItem {
  food: string;
  role: FoodRole;
  g?: number; // grammes fixes (légumes, fruits…)
  min?: number;
  max?: number;
}
interface MealTemplate {
  id: string;
  slot: MealSlot;
  ar: string;
  items: TemplateItem[];
}

export const TEMPLATES: MealTemplate[] = [
  // Petit-déjeuner
  { id: 'b_eggs_kesra', slot: 'breakfast', ar: 'بيض مع كسرة وطماطم', items: [{ food: 'egg', role: 'P', min: 100, max: 200 }, { food: 'kesra', role: 'C', min: 40, max: 160 }, { food: 'tomato', role: 'V', g: 100 }, { food: 'olive_oil', role: 'F', min: 0, max: 15 }] },
  { id: 'b_oats_milk', slot: 'breakfast', ar: 'شوفان بالحليب والموز', items: [{ food: 'milk_semi', role: 'P', min: 200, max: 400 }, { food: 'oats', role: 'C', min: 30, max: 120 }, { food: 'banana', role: 'X', g: 100 }, { food: 'almonds', role: 'F', min: 0, max: 30 }] },
  { id: 'b_lben_dates', slot: 'breakfast', ar: 'لبن وتمر وبيض وخبز', items: [{ food: 'egg', role: 'P', min: 50, max: 150 }, { food: 'lben', role: 'P', g: 250 }, { food: 'whole_bread', role: 'C', min: 30, max: 140 }, { food: 'dates', role: 'X', g: 24 }, { food: 'olive_oil', role: 'F', min: 0, max: 10 }] },
  { id: 'b_omelette', slot: 'breakfast', ar: 'أومليت بالخضر وخبز القمح الكامل', items: [{ food: 'egg', role: 'P', min: 100, max: 200 }, { food: 'egg_white', role: 'P', g: 66 }, { food: 'whole_bread', role: 'C', min: 30, max: 150 }, { food: 'pepper', role: 'V', g: 60 }, { food: 'olive_oil', role: 'F', min: 0, max: 10 }] },
  // Collation matin
  { id: 's_yogurt_walnut', slot: 'snack_am', ar: 'ياغورت يوناني مع جوز وتمر', items: [{ food: 'greek_yogurt', role: 'P', min: 100, max: 300 }, { food: 'dates', role: 'C', min: 8, max: 48 }, { food: 'walnuts', role: 'F', min: 0, max: 25 }] },
  { id: 's_fruit_almond', slot: 'snack_am', ar: 'فاكهة مع لوز وياغورت', items: [{ food: 'yogurt', role: 'P', min: 110, max: 330 }, { food: 'apple', role: 'C', min: 80, max: 250 }, { food: 'almonds', role: 'F', min: 0, max: 25 }] },
  { id: 's_tuna_bread', slot: 'snack_am', ar: 'سندويتش تونة', items: [{ food: 'tuna_water', role: 'P', min: 50, max: 150 }, { food: 'baguette', role: 'C', min: 30, max: 100 }, { food: 'cucumber', role: 'V', g: 60 }, { food: 'olive_oil', role: 'F', min: 0, max: 10 }] },
  // Déjeuner
  { id: 'l_chicken_rice', slot: 'lunch', ar: 'دجاج مشوي مع أرز وسلاطة', items: [{ food: 'chicken_breast', role: 'P', min: 100, max: 250 }, { food: 'rice_cooked', role: 'C', min: 80, max: 400 }, { food: 'lettuce', role: 'V', g: 80 }, { food: 'tomato', role: 'V', g: 80 }, { food: 'olive_oil', role: 'F', min: 0, max: 20 }] },
  { id: 'l_couscous_meat', slot: 'lunch', ar: 'كسكس بلحم الغنم والخضر', items: [{ food: 'lamb_lean', role: 'P', min: 100, max: 220 }, { food: 'couscous_cooked', role: 'C', min: 100, max: 450 }, { food: 'zucchini', role: 'V', g: 100 }, { food: 'carrot', role: 'V', g: 80 }, { food: 'chickpeas_cooked', role: 'X', g: 40 }, { food: 'olive_oil', role: 'F', min: 0, max: 15 }] },
  { id: 'l_fish_potato', slot: 'lunch', ar: 'سمك أبيض مع بطاطا وخضر', items: [{ food: 'white_fish', role: 'P', min: 120, max: 300 }, { food: 'potato', role: 'C', min: 100, max: 500 }, { food: 'green_beans', role: 'V', g: 120 }, { food: 'olive_oil', role: 'F', min: 0, max: 25 }] },
  { id: 'l_beef_pasta', slot: 'lunch', ar: 'معكرونة بلحم مفروم وصلصة طماطم', items: [{ food: 'beef_lean', role: 'P', min: 90, max: 200 }, { food: 'pasta_cooked', role: 'C', min: 80, max: 400 }, { food: 'tomato', role: 'V', g: 120 }, { food: 'onion', role: 'V', g: 40 }, { food: 'olive_oil', role: 'F', min: 0, max: 15 }] },
  { id: 'l_lentils_chicken', slot: 'lunch', ar: 'عدس مع دجاج وخبز', items: [{ food: 'chicken_thigh', role: 'P', min: 80, max: 200 }, { food: 'lentils_cooked', role: 'C', min: 100, max: 350 }, { food: 'whole_bread', role: 'C', g: 40 }, { food: 'carrot', role: 'V', g: 60 }, { food: 'olive_oil', role: 'F', min: 0, max: 15 }] },
  // Avant l'entraînement
  { id: 'p_banana_yogurt', slot: 'pre', ar: 'موز وياغورت', items: [{ food: 'greek_yogurt', role: 'P', min: 80, max: 250 }, { food: 'banana', role: 'C', min: 80, max: 240 }] },
  { id: 'p_bread_honey', slot: 'pre', ar: 'خبز بالعسل ولبن', items: [{ food: 'lben', role: 'P', min: 150, max: 400 }, { food: 'baguette', role: 'C', min: 30, max: 100 }, { food: 'honey', role: 'X', g: 15 }] },
  { id: 'p_dates_milk', slot: 'pre', ar: 'تمر وحليب', items: [{ food: 'milk_semi', role: 'P', min: 150, max: 400 }, { food: 'dates', role: 'C', min: 16, max: 80 }] },
  // Après l'entraînement
  { id: 'o_chicken_rice', slot: 'post', ar: 'دجاج وأرز', items: [{ food: 'chicken_breast', role: 'P', min: 80, max: 220 }, { food: 'rice_cooked', role: 'C', min: 80, max: 350 }, { food: 'cucumber', role: 'V', g: 80 }] },
  { id: 'o_tuna_potato', slot: 'post', ar: 'تونة مع بطاطا', items: [{ food: 'tuna_water', role: 'P', min: 80, max: 220 }, { food: 'potato', role: 'C', min: 100, max: 400 }, { food: 'tomato', role: 'V', g: 80 }, { food: 'olive_oil', role: 'F', min: 0, max: 10 }] },
  { id: 'o_milk_oats', slot: 'post', ar: 'حليب بالشوفان والموز', items: [{ food: 'milk_semi', role: 'P', min: 250, max: 500 }, { food: 'oats', role: 'C', min: 20, max: 90 }, { food: 'banana', role: 'X', g: 100 }] },
  // Dîner
  { id: 'd_fish_veg', slot: 'dinner', ar: 'سمك بالخضر والبطاطا', items: [{ food: 'white_fish', role: 'P', min: 120, max: 300 }, { food: 'potato', role: 'C', min: 80, max: 350 }, { food: 'zucchini', role: 'V', g: 150 }, { food: 'olive_oil', role: 'F', min: 0, max: 25 }] },
  { id: 'd_omelette_salad', slot: 'dinner', ar: 'أومليت مع سلاطة وكسرة', items: [{ food: 'egg', role: 'P', min: 100, max: 200 }, { food: 'cottage', role: 'P', g: 60 }, { food: 'kesra', role: 'C', min: 30, max: 140 }, { food: 'lettuce', role: 'V', g: 80 }, { food: 'tomato', role: 'V', g: 80 }, { food: 'olive_oil', role: 'F', min: 0, max: 15 }] },
  { id: 'd_chorba_style', slot: 'dinner', ar: 'شوربة عدس وجلبانة مع دجاج', items: [{ food: 'chicken_breast', role: 'P', min: 80, max: 200 }, { food: 'split_peas_cooked', role: 'C', min: 80, max: 300 }, { food: 'carrot', role: 'V', g: 60 }, { food: 'onion', role: 'V', g: 40 }, { food: 'olive_oil', role: 'F', min: 0, max: 15 }] },
  { id: 'd_turkey_bulgur', slot: 'dinner', ar: 'ديك رومي مع برغل وخضر', items: [{ food: 'turkey_breast', role: 'P', min: 100, max: 230 }, { food: 'bulgur_dry', role: 'C', min: 20, max: 100 }, { food: 'pepper', role: 'V', g: 80 }, { food: 'spinach', role: 'V', g: 60 }, { food: 'olive_oil', role: 'F', min: 0, max: 20 }] }
];

export interface Restrictions {
  allergens: Allergen[];
  excluded: string[];
}

export function allowed(food: Food, r: Restrictions): boolean {
  if (r.excluded.includes(food.id)) return false;
  return !food.allergens.some((a) => r.allergens.includes(a));
}

/** Aliments de remplacement pour un même rôle (classés par proximité de profil). */
export function alternativesFor(foodId: string, role: FoodRole, r: Restrictions, limit = 4): Food[] {
  const base = FOOD_BY_ID[foodId];
  if (!base) return [];
  return FOODS.filter((f) => f.id !== foodId && f.roles.includes(role) && allowed(f, r))
    .map((f) => ({ f, d: Math.abs(f.p / Math.max(1, f.kcal) - base.p / Math.max(1, base.kcal)) * 50 + Math.abs(f.c / Math.max(1, f.kcal) - base.c / Math.max(1, base.kcal)) * 20 + (f.cat === base.cat ? 0 : 1) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, limit)
    .map((x) => x.f);
}

/** Quantité équivalente (même apport du macro principal du rôle). */
export function equivalentGrams(fromId: string, grams: number, toId: string, role: FoodRole): number {
  const a = FOOD_BY_ID[fromId];
  const b = FOOD_BY_ID[toId];
  if (!a || !b) return grams;
  const key = role === 'P' ? 'p' : role === 'C' ? 'c' : role === 'F' ? 'f' : 'kcal';
  const va = (a[key] * grams) / 100;
  const per = b[key] / 100;
  if (!per) return grams;
  return round5(va / per);
}

function round5(x: number): number {
  return Math.max(0, Math.round(x / 5) * 5);
}

function substitute(item: TemplateItem, r: Restrictions): TemplateItem | null {
  const f = FOOD_BY_ID[item.food];
  if (f && allowed(f, r)) return item;
  const alt = alternativesFor(item.food, item.role, r, 1)[0];
  if (!alt) return null;
  return { ...item, food: alt.id };
}

export interface MacroTotals {
  kcal: number;
  p: number;
  c: number;
  f: number;
  fiber: number;
}
export function totalsOf(items: { foodId: string; grams: number }[], custom?: Record<string, Food>): MacroTotals {
  const t = { kcal: 0, p: 0, c: 0, f: 0, fiber: 0 };
  for (const it of items) {
    const f = FOOD_BY_ID[it.foodId] ?? custom?.[it.foodId];
    if (!f) continue;
    const k = it.grams / 100;
    t.kcal += f.kcal * k;
    t.p += f.p * k;
    t.c += f.c * k;
    t.f += f.f * k;
    t.fiber += f.fiber * k;
  }
  return t;
}

/** Résout les grammes d'un modèle pour atteindre la cible P / G / L de ce repas. */
export function solveMeal(tpl: MealTemplate, target: { p: number; c: number; f: number }, r: Restrictions): PlannedItem[] | null {
  const items: TemplateItem[] = [];
  for (const it of tpl.items) {
    const s = substitute(it, r);
    if (!s) {
      if (it.role === 'V' || it.role === 'X' || it.role === 'F') continue; // facultatif
      return null;
    }
    items.push(s);
  }
  const grams = new Map<number, number>();
  items.forEach((it, i) => grams.set(i, it.g ?? it.min ?? 0));
  const tot = () => totalsOf(items.map((it, i) => ({ foodId: it.food, grams: grams.get(i) ?? 0 })));
  for (let pass = 0; pass < 4; pass++) {
    for (const role of ['P', 'C', 'F'] as const) {
      const idx = items.map((it, i) => ({ it, i })).filter((x) => x.it.role === role && x.it.g == null);
      if (!idx.length) continue;
      const key = role === 'P' ? 'p' : role === 'C' ? 'c' : 'f';
      const others = tot();
      const current = idx.reduce((s, x) => s + (FOOD_BY_ID[x.it.food][key] * (grams.get(x.i) ?? 0)) / 100, 0);
      const need = target[key] - (others[key] - current);
      const share = need / idx.length;
      for (const x of idx) {
        const dens = FOOD_BY_ID[x.it.food][key] / 100;
        let g = dens > 0 ? share / dens : x.it.min ?? 0;
        g = Math.max(x.it.min ?? 0, Math.min(x.it.max ?? 1000, g));
        grams.set(x.i, g);
      }
    }
  }
  return items.map((it, i) => {
    const f = FOOD_BY_ID[it.food];
    let g = grams.get(i) ?? 0;
    if (f.unit && (f.id === 'egg' || f.id === 'dates')) g = Math.max(f.unit.g, Math.round(g / f.unit.g) * f.unit.g);
    else g = it.role === 'F' && g < 10 ? Math.round(g) : round5(g);
    return { foodId: it.food, grams: g, role: it.role };
  }).filter((x) => x.grams > 0);
}

export function slotTargets(t: Targets, slot: MealSlot): { kcal: number; p: number; c: number; f: number } {
  const s = SLOTS.find((x) => x.id === slot)!;
  // Pré/post entraînement : plus de glucides, moins de lipides
  const fatShare = slot === 'pre' || slot === 'post' ? s.share * 0.4 : s.share * 1.15;
  return { kcal: t.kcal * s.share, p: t.protein * s.share, c: t.carbs * s.share * (slot === 'pre' || slot === 'post' ? 1.3 : 0.92), f: t.fat * fatShare };
}

function seededIndex(seed: string, n: number): number {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return n ? h % n : 0;
}

export function templatesFor(slot: MealSlot): MealTemplate[] {
  return TEMPLATES.filter((t) => t.slot === slot);
}

export function buildMeal(slot: MealSlot, t: Targets, r: Restrictions, offset: number, seed: string): PlannedMeal | null {
  const list = templatesFor(slot);
  const start = seededIndex(seed + slot, list.length);
  for (let k = 0; k < list.length; k++) {
    const tpl = list[(start + offset + k) % list.length];
    const items = solveMeal(tpl, slotTargets(t, slot), r);
    if (items && items.length) return { slot, templateId: tpl.id, items };
  }
  return null;
}

export function buildDayPlan(date: string, t: Targets, r: Restrictions): MealPlanDay {
  const meals: PlannedMeal[] = [];
  for (const s of SLOTS) {
    const m = buildMeal(s.id, t, r, 0, date);
    if (m) meals.push(m);
  }
  return { date, meals, targetsKcal: t.kcal };
}

export function templateName(id: string): string {
  return TEMPLATES.find((t) => t.id === id)?.ar ?? '';
}

/** Construit un repas à partir d'un modèle précis (null si incompatible avec les restrictions). */
export function buildMealWith(slot: MealSlot, t: Targets, r: Restrictions, templateId: string): PlannedMeal | null {
  const tpl = TEMPLATES.find((x) => x.id === templateId && x.slot === slot);
  if (!tpl) return null;
  const items = solveMeal(tpl, slotTargets(t, slot), r);
  return items && items.length ? { slot, templateId, items } : null;
}
