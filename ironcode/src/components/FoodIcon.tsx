import { Apple, Banana, Bean, Beef, Carrot, Cherry, Citrus, Cookie, Droplet, Drumstick, Egg, Fish, Grape, Leaf, Milk, Nut, Utensils, Wheat } from 'lucide-preact';
import type { Food } from '../data/foods';

const MAP = { apple: Apple, banana: Banana, bean: Bean, beef: Beef, carrot: Carrot, cherry: Cherry, citrus: Citrus, droplet: Droplet, drumstick: Drumstick, egg: Egg, fish: Fish, grape: Grape, leaf: Leaf, milk: Milk, nut: Nut, potato: Cookie, wheat: Wheat, utensils: Utensils } as const;

/** Pictogramme par catégorie : l'app n'utilise pas de photos d'aliments génériques ou inventées. */
export function FoodIcon({ food, size = 20 }: { food?: Food; size?: number }) {
  const I = (food && MAP[food.icon as keyof typeof MAP]) || Utensils;
  return (
    <span class={`food-ico cat-${food?.cat ?? 'x'}`}>
      <I size={size} strokeWidth={1.7} />
    </span>
  );
}
