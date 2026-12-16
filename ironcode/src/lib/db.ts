import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type {
  BodyLog,
  ChatMessage,
  CustomFood,
  DailyCheck,
  FoodDay,
  MealPlanDay,
  MediaAsset,
  PhotoRecord,
  WorkoutLog
} from './types';

/** Base locale (IndexedDB). Rien ne quitte l'appareil, sauf export manuel ou coach IA en ligne. */
interface IronDB extends DBSchema {
  kv: { key: string; value: unknown };
  workouts: { key: string; value: WorkoutLog; indexes: { date: string } };
  body: { key: string; value: BodyLog; indexes: { date: string } };
  photos: { key: string; value: PhotoRecord; indexes: { date: string } };
  daily: { key: string; value: DailyCheck };
  food: { key: string; value: FoodDay };
  plans: { key: string; value: MealPlanDay };
  media: { key: string; value: MediaAsset };
  customFoods: { key: string; value: CustomFood };
  chat: { key: string; value: ChatMessage; indexes: { at: number } };
}

export type StoreName = 'kv' | 'workouts' | 'body' | 'photos' | 'daily' | 'food' | 'plans' | 'media' | 'customFoods' | 'chat';
export const STORES: StoreName[] = ['kv', 'workouts', 'body', 'photos', 'daily', 'food', 'plans', 'media', 'customFoods', 'chat'];

let dbp: Promise<IDBPDatabase<IronDB>> | null = null;

export function db(): Promise<IDBPDatabase<IronDB>> {
  if (!dbp) {
    dbp = openDB<IronDB>('iron-code', 1, {
      upgrade(d) {
        d.createObjectStore('kv');
        d.createObjectStore('workouts', { keyPath: 'id' }).createIndex('date', 'date');
        d.createObjectStore('body', { keyPath: 'id' }).createIndex('date', 'date');
        d.createObjectStore('photos', { keyPath: 'id' }).createIndex('date', 'date');
        d.createObjectStore('daily', { keyPath: 'date' });
        d.createObjectStore('food', { keyPath: 'date' });
        d.createObjectStore('plans', { keyPath: 'date' });
        d.createObjectStore('media', { keyPath: 'exerciseId' });
        d.createObjectStore('customFoods', { keyPath: 'id' });
        d.createObjectStore('chat', { keyPath: 'id' }).createIndex('at', 'at');
      }
    });
  }
  return dbp;
}

export async function kvGet<T>(key: string): Promise<T | undefined> {
  return (await (await db()).get('kv', key)) as T | undefined;
}
export async function kvSet<T>(key: string, value: T): Promise<void> {
  await (await db()).put('kv', value as unknown, key);
}
export async function kvDel(key: string): Promise<void> {
  await (await db()).delete('kv', key);
}

export async function all<S extends Exclude<StoreName, 'kv'>>(store: S): Promise<IronDB[S]['value'][]> {
  return (await db()).getAll(store);
}
export async function get<S extends Exclude<StoreName, 'kv'>>(store: S, key: string): Promise<IronDB[S]['value'] | undefined> {
  return (await db()).get(store, key);
}
export async function put<S extends Exclude<StoreName, 'kv'>>(store: S, value: IronDB[S]['value']): Promise<void> {
  await (await db()).put(store, value);
}
export async function del<S extends Exclude<StoreName, 'kv'>>(store: S, key: string): Promise<void> {
  await (await db()).delete(store, key);
}
export async function clearStore(store: StoreName): Promise<void> {
  await (await db()).clear(store);
}

export async function workoutsSorted(): Promise<WorkoutLog[]> {
  const list = await all('workouts');
  return list.sort((a, b) => (a.date === b.date ? a.startedAt - b.startedAt : a.date < b.date ? -1 : 1));
}
export async function bodySorted(): Promise<BodyLog[]> {
  const list = await all('body');
  return list.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

/** Demande au navigateur de ne pas effacer les données (important sur Android). */
export async function requestPersistence(): Promise<boolean> {
  try {
    if (navigator.storage?.persist) {
      if (await navigator.storage.persisted()) return true;
      return await navigator.storage.persist();
    }
  } catch {
    /* non supporté */
  }
  return false;
}

export function uid(): string {
  return crypto.randomUUID ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
