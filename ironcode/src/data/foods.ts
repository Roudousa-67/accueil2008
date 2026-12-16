import type { Allergen } from '../lib/types.ts';

export type FoodCat = 'protein' | 'dairy' | 'grain' | 'legume' | 'veg' | 'fruit' | 'fat' | 'sweet';
export type FoodRole = 'P' | 'C' | 'F' | 'V' | 'X';

/**
 * Valeurs pour 100 g de partie comestible.
 * Source principale : USDA FoodData Central (SR Legacy / Foundation) — https://fdc.nal.usda.gov/
 * `estimate: true` = recette maison ou produit variable : valeur indicative seulement.
 */
export interface Food {
  id: string;
  ar: string;
  cat: FoodCat;
  kcal: number;
  p: number;
  c: number;
  f: number;
  fiber: number;
  roles: FoodRole[];
  allergens: Allergen[];
  unit?: { ar: string; g: number }; // portion pratique
  state?: 'raw' | 'cooked' | 'dry' | 'ready';
  estimate?: boolean;
  note?: string;
  icon: string; // clé d'icône
}

export const CAT_AR: Record<FoodCat, string> = {
  protein: 'بروتينات',
  dairy: 'ألبان',
  grain: 'حبوب ونشويات',
  legume: 'بقوليات',
  veg: 'خضروات',
  fruit: 'فواكه',
  fat: 'دهون ومكسرات',
  sweet: 'سكريات'
};

export const STATE_AR = { raw: 'نيء', cooked: 'مطبوخ', dry: 'جاف (قبل الطهي)', ready: 'جاهز' } as const;

export const FOODS: Food[] = [
  // Protéines
  { id: 'egg', ar: 'بيض كامل', cat: 'protein', kcal: 143, p: 12.6, c: 0.7, f: 9.5, fiber: 0, roles: ['P'], allergens: ['eggs'], unit: { ar: 'بيضة', g: 50 }, state: 'raw', icon: 'egg' },
  { id: 'egg_white', ar: 'بياض البيض', cat: 'protein', kcal: 52, p: 10.9, c: 0.7, f: 0.2, fiber: 0, roles: ['P'], allergens: ['eggs'], unit: { ar: 'بياض بيضة', g: 33 }, state: 'raw', icon: 'egg' },
  { id: 'chicken_breast', ar: 'صدر دجاج بدون جلد', cat: 'protein', kcal: 120, p: 22.5, c: 0, f: 2.6, fiber: 0, roles: ['P'], allergens: [], state: 'raw', icon: 'drumstick' },
  { id: 'chicken_thigh', ar: 'فخذ دجاج بدون جلد', cat: 'protein', kcal: 121, p: 19.7, c: 0, f: 4.1, fiber: 0, roles: ['P'], allergens: [], state: 'raw', icon: 'drumstick' },
  { id: 'turkey_breast', ar: 'صدر ديك رومي', cat: 'protein', kcal: 114, p: 23.7, c: 0, f: 1.5, fiber: 0, roles: ['P'], allergens: [], state: 'raw', icon: 'drumstick' },
  { id: 'beef_lean', ar: 'لحم بقر مفروم 90٪ صافي', cat: 'protein', kcal: 176, p: 20, c: 0, f: 10, fiber: 0, roles: ['P'], allergens: [], state: 'raw', icon: 'beef' },
  { id: 'lamb_lean', ar: 'لحم غنم (الهبرة فقط)', cat: 'protein', kcal: 134, p: 20.3, c: 0, f: 5.3, fiber: 0, roles: ['P'], allergens: [], state: 'raw', icon: 'beef' },
  { id: 'lamb', ar: 'لحم غنم (هبرة ودهن)', cat: 'protein', kcal: 282, p: 16.6, c: 0, f: 23.4, fiber: 0, roles: ['P'], allergens: [], state: 'raw', icon: 'beef' },
  { id: 'beef_liver', ar: 'كبدة بقر', cat: 'protein', kcal: 135, p: 20.4, c: 3.9, f: 3.6, fiber: 0, roles: ['P'], allergens: [], state: 'raw', icon: 'beef' },
  { id: 'tuna_water', ar: 'تونة معلبة بالماء (مصفاة)', cat: 'protein', kcal: 116, p: 25.5, c: 0, f: 0.8, fiber: 0, roles: ['P'], allergens: ['fish'], unit: { ar: 'علبة صغيرة مصفاة', g: 112 }, state: 'ready', icon: 'fish' },
  { id: 'tuna_oil', ar: 'تونة معلبة بالزيت (مصفاة)', cat: 'protein', kcal: 198, p: 29.1, c: 0, f: 8.2, fiber: 0, roles: ['P'], allergens: ['fish'], unit: { ar: 'علبة صغيرة مصفاة', g: 112 }, state: 'ready', icon: 'fish' },
  { id: 'sardine_can', ar: 'سردين معلب بالزيت (مصفى)', cat: 'protein', kcal: 208, p: 24.6, c: 0, f: 11.5, fiber: 0, roles: ['P'], allergens: ['fish'], state: 'ready', icon: 'fish' },
  { id: 'white_fish', ar: 'سمك أبيض (ميرلان/قد)', cat: 'protein', kcal: 82, p: 17.8, c: 0, f: 0.7, fiber: 0, roles: ['P'], allergens: ['fish'], state: 'raw', icon: 'fish' },
  { id: 'shrimp', ar: 'جمبري (قمرون)', cat: 'protein', kcal: 85, p: 20.1, c: 0, f: 0.5, fiber: 0, roles: ['P'], allergens: ['shellfish'], state: 'raw', icon: 'fish' },

  // Laitiers
  { id: 'milk_whole', ar: 'حليب كامل الدسم', cat: 'dairy', kcal: 61, p: 3.2, c: 4.8, f: 3.3, fiber: 0, roles: ['P', 'C'], allergens: ['lactose'], unit: { ar: 'كأس', g: 250 }, state: 'ready', icon: 'milk' },
  { id: 'milk_semi', ar: 'حليب نصف دسم', cat: 'dairy', kcal: 50, p: 3.3, c: 4.8, f: 2.0, fiber: 0, roles: ['P', 'C'], allergens: ['lactose'], unit: { ar: 'كأس', g: 250 }, state: 'ready', icon: 'milk' },
  { id: 'lben', ar: 'لبن', cat: 'dairy', kcal: 40, p: 3.3, c: 4.8, f: 0.9, fiber: 0, roles: ['P', 'C'], allergens: ['lactose'], unit: { ar: 'كأس', g: 250 }, state: 'ready', estimate: true, note: 'القيمة لِلَّبن الرائب قليل الدسم؛ تختلف حسب العلامة.', icon: 'milk' },
  { id: 'yogurt', ar: 'ياغورت طبيعي', cat: 'dairy', kcal: 61, p: 3.5, c: 4.7, f: 3.3, fiber: 0, roles: ['P', 'X'], allergens: ['lactose'], unit: { ar: 'علبة', g: 110 }, state: 'ready', icon: 'milk' },
  { id: 'greek_yogurt', ar: 'ياغورت يوناني خالي الدسم', cat: 'dairy', kcal: 59, p: 10.2, c: 3.6, f: 0.4, fiber: 0, roles: ['P'], allergens: ['lactose'], state: 'ready', icon: 'milk' },
  { id: 'cottage', ar: 'جبن قريش (كوتاج)', cat: 'dairy', kcal: 98, p: 11.1, c: 3.4, f: 4.3, fiber: 0, roles: ['P'], allergens: ['lactose'], state: 'ready', icon: 'milk' },
  { id: 'camembert', ar: 'جبن كامومبير', cat: 'dairy', kcal: 300, p: 19.8, c: 0.5, f: 24.3, fiber: 0, roles: ['F', 'P'], allergens: ['lactose'], state: 'ready', icon: 'milk' },

  // Céréales
  { id: 'rice_dry', ar: 'أرز أبيض (جاف)', cat: 'grain', kcal: 365, p: 7.1, c: 80, f: 0.7, fiber: 1.3, roles: ['C'], allergens: [], state: 'dry', icon: 'wheat' },
  { id: 'rice_cooked', ar: 'أرز أبيض مطبوخ', cat: 'grain', kcal: 130, p: 2.7, c: 28.2, f: 0.3, fiber: 0.4, roles: ['C'], allergens: [], state: 'cooked', icon: 'wheat' },
  { id: 'pasta_dry', ar: 'معكرونة (جافة)', cat: 'grain', kcal: 371, p: 13, c: 74.7, f: 1.5, fiber: 3.2, roles: ['C'], allergens: ['gluten'], state: 'dry', icon: 'wheat' },
  { id: 'pasta_cooked', ar: 'معكرونة مطبوخة', cat: 'grain', kcal: 158, p: 5.8, c: 30.9, f: 0.9, fiber: 1.8, roles: ['C'], allergens: ['gluten'], state: 'cooked', icon: 'wheat' },
  { id: 'couscous_dry', ar: 'كسكس (جاف)', cat: 'grain', kcal: 376, p: 12.8, c: 77.4, f: 0.6, fiber: 5, roles: ['C'], allergens: ['gluten'], state: 'dry', icon: 'wheat' },
  { id: 'couscous_cooked', ar: 'كسكس مطبوخ', cat: 'grain', kcal: 112, p: 3.8, c: 23.2, f: 0.2, fiber: 1.4, roles: ['C'], allergens: ['gluten'], state: 'cooked', icon: 'wheat' },
  { id: 'bulgur_dry', ar: 'برغل (جاف)', cat: 'grain', kcal: 342, p: 12.3, c: 75.9, f: 1.3, fiber: 18.3, roles: ['C'], allergens: ['gluten'], state: 'dry', icon: 'wheat' },
  { id: 'oats', ar: 'شوفان', cat: 'grain', kcal: 389, p: 16.9, c: 66.3, f: 6.9, fiber: 10.6, roles: ['C'], allergens: ['gluten'], state: 'dry', note: 'الشوفان خالٍ طبيعياً من الغلوتين لكنه غالباً ملوث به أثناء التصنيع.', icon: 'wheat' },
  { id: 'baguette', ar: 'خبز أبيض (باقيت)', cat: 'grain', kcal: 270, p: 9, c: 55, f: 1.3, fiber: 2.7, roles: ['C'], allergens: ['gluten'], unit: { ar: 'ربع باقيت', g: 60 }, state: 'ready', estimate: true, icon: 'wheat' },
  { id: 'whole_bread', ar: 'خبز القمح الكامل', cat: 'grain', kcal: 252, p: 12.5, c: 42.7, f: 3.5, fiber: 6, roles: ['C'], allergens: ['gluten'], state: 'ready', icon: 'wheat' },
  { id: 'kesra', ar: 'كسرة (خبز السميد)', cat: 'grain', kcal: 300, p: 8.5, c: 52, f: 6, fiber: 3, roles: ['C'], allergens: ['gluten'], unit: { ar: 'ربع كسرة', g: 70 }, state: 'ready', estimate: true, note: 'قيمة تقديرية: تختلف حسب كمية الزيت والسميد في الوصفة.', icon: 'wheat' },
  { id: 'potato', ar: 'بطاطا مسلوقة', cat: 'grain', kcal: 87, p: 1.9, c: 20.1, f: 0.1, fiber: 1.8, roles: ['C'], allergens: [], state: 'cooked', icon: 'potato' },
  { id: 'sweet_potato', ar: 'بطاطا حلوة (نيئة)', cat: 'grain', kcal: 86, p: 1.6, c: 20.1, f: 0.1, fiber: 3, roles: ['C'], allergens: [], state: 'raw', icon: 'potato' },

  // Légumineuses
  { id: 'lentils_cooked', ar: 'عدس مطبوخ', cat: 'legume', kcal: 116, p: 9, c: 20.1, f: 0.4, fiber: 7.9, roles: ['C', 'P'], allergens: [], state: 'cooked', icon: 'bean' },
  { id: 'chickpeas_cooked', ar: 'حمص مطبوخ', cat: 'legume', kcal: 164, p: 8.9, c: 27.4, f: 2.6, fiber: 7.6, roles: ['C', 'P'], allergens: [], state: 'cooked', icon: 'bean' },
  { id: 'white_beans_cooked', ar: 'لوبيا بيضاء مطبوخة', cat: 'legume', kcal: 139, p: 9.7, c: 25.1, f: 0.4, fiber: 6.3, roles: ['C', 'P'], allergens: [], state: 'cooked', icon: 'bean' },
  { id: 'split_peas_cooked', ar: 'جلبانة يابسة مطبوخة', cat: 'legume', kcal: 118, p: 8.3, c: 21.1, f: 0.4, fiber: 8.3, roles: ['C', 'P'], allergens: [], state: 'cooked', icon: 'bean' },
  { id: 'fava_cooked', ar: 'فول مطبوخ', cat: 'legume', kcal: 110, p: 7.6, c: 19.7, f: 0.4, fiber: 5.4, roles: ['C', 'P'], allergens: [], state: 'cooked', icon: 'bean' },

  // Légumes
  { id: 'tomato', ar: 'طماطم', cat: 'veg', kcal: 18, p: 0.9, c: 3.9, f: 0.2, fiber: 1.2, roles: ['V'], allergens: [], icon: 'leaf' },
  { id: 'cucumber', ar: 'خيار', cat: 'veg', kcal: 15, p: 0.7, c: 3.6, f: 0.1, fiber: 0.5, roles: ['V'], allergens: [], icon: 'leaf' },
  { id: 'carrot', ar: 'جزر', cat: 'veg', kcal: 41, p: 0.9, c: 9.6, f: 0.2, fiber: 2.8, roles: ['V'], allergens: [], icon: 'carrot' },
  { id: 'onion', ar: 'بصل', cat: 'veg', kcal: 40, p: 1.1, c: 9.3, f: 0.1, fiber: 1.7, roles: ['V'], allergens: [], icon: 'leaf' },
  { id: 'zucchini', ar: 'قرعة (كوسة)', cat: 'veg', kcal: 17, p: 1.2, c: 3.1, f: 0.3, fiber: 1, roles: ['V'], allergens: [], icon: 'leaf' },
  { id: 'pepper', ar: 'فلفل أخضر', cat: 'veg', kcal: 20, p: 0.9, c: 4.6, f: 0.2, fiber: 1.7, roles: ['V'], allergens: [], icon: 'leaf' },
  { id: 'lettuce', ar: 'خس (سلاطة)', cat: 'veg', kcal: 15, p: 1.4, c: 2.9, f: 0.2, fiber: 1.3, roles: ['V'], allergens: [], icon: 'leaf' },
  { id: 'spinach', ar: 'سبانخ', cat: 'veg', kcal: 23, p: 2.9, c: 3.6, f: 0.4, fiber: 2.2, roles: ['V'], allergens: [], icon: 'leaf' },
  { id: 'eggplant', ar: 'باذنجان', cat: 'veg', kcal: 25, p: 1, c: 5.9, f: 0.2, fiber: 3, roles: ['V'], allergens: [], icon: 'leaf' },
  { id: 'green_beans', ar: 'لوبيا خضراء', cat: 'veg', kcal: 31, p: 1.8, c: 7, f: 0.2, fiber: 2.7, roles: ['V'], allergens: [], icon: 'leaf' },
  { id: 'peas', ar: 'جلبانة خضراء', cat: 'veg', kcal: 81, p: 5.4, c: 14.5, f: 0.4, fiber: 5.1, roles: ['V', 'C'], allergens: [], icon: 'leaf' },
  { id: 'broccoli', ar: 'بروكلي', cat: 'veg', kcal: 34, p: 2.8, c: 6.6, f: 0.4, fiber: 2.6, roles: ['V'], allergens: [], icon: 'leaf' },

  // Fruits
  { id: 'banana', ar: 'موز', cat: 'fruit', kcal: 89, p: 1.1, c: 22.8, f: 0.3, fiber: 2.6, roles: ['X', 'C'], allergens: [], unit: { ar: 'موزة متوسطة', g: 118 }, icon: 'banana' },
  { id: 'apple', ar: 'تفاح', cat: 'fruit', kcal: 52, p: 0.3, c: 13.8, f: 0.2, fiber: 2.4, roles: ['X'], allergens: [], unit: { ar: 'تفاحة متوسطة', g: 180 }, icon: 'apple' },
  { id: 'orange', ar: 'برتقال', cat: 'fruit', kcal: 47, p: 0.9, c: 11.8, f: 0.1, fiber: 2.4, roles: ['X'], allergens: [], unit: { ar: 'برتقالة', g: 150 }, icon: 'citrus' },
  { id: 'mandarin', ar: 'مندرين', cat: 'fruit', kcal: 53, p: 0.8, c: 13.3, f: 0.3, fiber: 1.8, roles: ['X'], allergens: [], unit: { ar: 'حبة', g: 80 }, icon: 'citrus' },
  { id: 'dates', ar: 'تمر (دقلة نور)', cat: 'fruit', kcal: 282, p: 2.5, c: 75, f: 0.4, fiber: 8, roles: ['X', 'C'], allergens: [], unit: { ar: 'تمرة', g: 8 }, icon: 'cherry' },
  { id: 'fig_fresh', ar: 'كرموس (تين طازج)', cat: 'fruit', kcal: 74, p: 0.8, c: 19.2, f: 0.3, fiber: 2.9, roles: ['X'], allergens: [], unit: { ar: 'حبة', g: 50 }, icon: 'cherry' },
  { id: 'fig_dried', ar: 'تين مجفف', cat: 'fruit', kcal: 249, p: 3.3, c: 63.9, f: 0.9, fiber: 9.8, roles: ['X', 'C'], allergens: [], unit: { ar: 'حبة', g: 20 }, icon: 'cherry' },
  { id: 'watermelon', ar: 'دلاع', cat: 'fruit', kcal: 30, p: 0.6, c: 7.6, f: 0.2, fiber: 0.4, roles: ['X'], allergens: [], icon: 'apple' },
  { id: 'grapes', ar: 'عنب', cat: 'fruit', kcal: 69, p: 0.7, c: 18.1, f: 0.2, fiber: 0.9, roles: ['X'], allergens: [], icon: 'grape' },
  { id: 'strawberry', ar: 'فراولة', cat: 'fruit', kcal: 32, p: 0.7, c: 7.7, f: 0.3, fiber: 2, roles: ['X'], allergens: [], icon: 'cherry' },
  { id: 'pomegranate', ar: 'رمان', cat: 'fruit', kcal: 83, p: 1.7, c: 18.7, f: 1.2, fiber: 4, roles: ['X'], allergens: [], icon: 'apple' },

  // Matières grasses
  { id: 'olive_oil', ar: 'زيت زيتون', cat: 'fat', kcal: 884, p: 0, c: 0, f: 100, fiber: 0, roles: ['F'], allergens: [], unit: { ar: 'ملعقة كبيرة', g: 13.5 }, icon: 'droplet' },
  { id: 'butter', ar: 'زبدة', cat: 'fat', kcal: 717, p: 0.9, c: 0.1, f: 81, fiber: 0, roles: ['F'], allergens: ['lactose'], unit: { ar: 'ملعقة صغيرة', g: 5 }, icon: 'droplet' },
  { id: 'almonds', ar: 'لوز', cat: 'fat', kcal: 579, p: 21.2, c: 21.6, f: 49.9, fiber: 12.5, roles: ['F'], allergens: ['nuts'], unit: { ar: 'حفنة', g: 28 }, icon: 'nut' },
  { id: 'walnuts', ar: 'جوز', cat: 'fat', kcal: 654, p: 15.2, c: 13.7, f: 65.2, fiber: 6.7, roles: ['F'], allergens: ['nuts'], unit: { ar: 'حفنة', g: 28 }, icon: 'nut' },
  { id: 'peanuts', ar: 'كاوكاو (فول سوداني)', cat: 'fat', kcal: 567, p: 25.8, c: 16.1, f: 49.2, fiber: 8.5, roles: ['F'], allergens: ['peanuts'], unit: { ar: 'حفنة', g: 28 }, icon: 'nut' },
  { id: 'peanut_butter', ar: 'زبدة الفول السوداني', cat: 'fat', kcal: 588, p: 25, c: 20, f: 50, fiber: 6, roles: ['F'], allergens: ['peanuts'], unit: { ar: 'ملعقة كبيرة', g: 16 }, icon: 'nut' },
  { id: 'olives', ar: 'زيتون أخضر', cat: 'fat', kcal: 145, p: 1, c: 3.8, f: 15.3, fiber: 3.3, roles: ['F'], allergens: [], unit: { ar: '5 حبات', g: 20 }, icon: 'nut' },
  { id: 'avocado', ar: 'أفوكا', cat: 'fat', kcal: 160, p: 2, c: 8.5, f: 14.7, fiber: 6.7, roles: ['F'], allergens: [], icon: 'apple' },
  { id: 'tahini', ar: 'طحينة', cat: 'fat', kcal: 595, p: 17, c: 21.2, f: 53.8, fiber: 9.3, roles: ['F'], allergens: ['sesame'], unit: { ar: 'ملعقة كبيرة', g: 15 }, icon: 'nut' },

  // Sucres
  { id: 'honey', ar: 'عسل', cat: 'sweet', kcal: 304, p: 0.3, c: 82.4, f: 0, fiber: 0.2, roles: ['X', 'C'], allergens: [], unit: { ar: 'ملعقة كبيرة', g: 21 }, icon: 'droplet' },
  { id: 'jam', ar: 'مربى', cat: 'sweet', kcal: 278, p: 0.4, c: 68.9, f: 0.1, fiber: 1.1, roles: ['X'], allergens: [], unit: { ar: 'ملعقة كبيرة', g: 20 }, icon: 'droplet' },
  { id: 'sugar', ar: 'سكر', cat: 'sweet', kcal: 387, p: 0, c: 100, f: 0, fiber: 0, roles: ['X'], allergens: [], unit: { ar: 'ملعقة صغيرة', g: 4 }, icon: 'droplet' }
];

export const FOOD_BY_ID: Record<string, Food> = Object.fromEntries(FOODS.map((f) => [f.id, f]));

/** Indication d'usage selon l'objectif — aucun aliment naturel n'est « interdit ». */
export function suitability(food: Food, goal: string): { level: 'great' | 'ok' | 'measure'; text: string } {
  const pPer100kcal = food.kcal > 0 ? (food.p * 4 * 100) / food.kcal / 4 : 0; // g de protéines / 100 kcal
  const dense = food.kcal >= 350;
  if (food.cat === 'veg') return { level: 'great', text: 'مناسب لكل الأهداف؛ يزيد الشبع والألياف.' };
  if (pPer100kcal >= 15) return { level: 'great', text: 'مصدر بروتين مركّز؛ مناسب جداً لبناء العضلات والتنشيف.' };
  if (dense && goal === 'fat_loss') return { level: 'measure', text: 'كثيف السعرات: مناسب بكميات موزونة أثناء التنشيف.' };
  if (dense) return { level: 'ok', text: 'كثيف الطاقة: مفيد لرفع السعرات في التضخيم، وزنه بدقة.' };
  if (food.cat === 'sweet') return { level: 'measure', text: 'سكر سريع: مفيد حول التمرين بكميات صغيرة.' };
  return { level: 'ok', text: 'مناسب ضمن الكميات المحسوبة في خطتك.' };
}
