export type Sex = 'male' | 'female';
export type Experience = 'none' | 'beginner' | 'intermediate' | 'advanced';
export type Goal = 'muscle' | 'lean_bulk' | 'fat_loss' | 'recomp' | 'strength';
export type EquipmentAccess = 'gym' | 'home_dumbbells' | 'bodyweight';
export type Lifestyle = 'sedentary' | 'light' | 'active';
export type Injury = 'shoulder' | 'lower_back' | 'knee' | 'elbow' | 'wrist' | 'hip' | 'neck';
export type Allergen = 'lactose' | 'eggs' | 'gluten' | 'fish' | 'shellfish' | 'nuts' | 'peanuts' | 'sesame';
export type PhaseId = 1 | 2 | 3 | 4 | 5;

export interface Profile {
  name: string;
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
  targetWeightKg: number;
  experience: Experience;
  goal: Goal;
  daysPerWeek: number;
  trainingWeekdays: number[]; // 0 = dimanche … 6 = samedi (Date.getDay)
  sessionMinutes: number;
  trainingTime: string; // "18:00"
  equipment: EquipmentAccess;
  hasBench: boolean;
  hasPullupBar: boolean;
  lifestyle: Lifestyle;
  allergens: Allergen[];
  excludedFoods: string[]; // ids d'aliments
  injuries: Injury[];
  injuryNotes: string;
  createdAt: string; // ISO date
}

export interface ProgramState {
  phase: PhaseId;
  phaseStartedAt: string; // ISO date (yyyy-mm-dd)
  rotationIndex: number; // prochain jour du cycle
  history: { phase: PhaseId; startedAt: string; endedAt?: string }[];
}

export interface SetLog {
  weight: number | null; // kg ; null = poids du corps
  reps: number | null;
  rpe: number | null; // 6–10
  done: boolean;
}

export interface ExerciseLog {
  exerciseId: string;
  sets: SetLog[];
  notes: string;
  pain: boolean;
  targetSets: number;
  repMin: number;
  repMax: number;
  targetRir: number;
  restSec?: number;
  slot?: string;
}

export interface WorkoutLog {
  id: string;
  date: string; // yyyy-mm-dd
  dayKey: string; // ex. "upper_a"
  dayTitle: string;
  phase: PhaseId;
  deload: boolean;
  exercises: ExerciseLog[];
  startedAt: number;
  finishedAt: number | null;
  difficulty: number | null; // ressenti global 1–10
  notes: string;
}

export interface BodyLog {
  id: string;
  date: string;
  weight?: number;
  chest?: number;
  waist?: number;
  arm?: number;
  thigh?: number;
  hips?: number;
  neck?: number;
  calf?: number;
  custom?: Record<string, number>;
  note?: string;
}

export type PhotoPose = 'front' | 'side' | 'back' | 'other';
export interface PhotoRecord {
  id: string;
  date: string;
  pose: PhotoPose;
  mime: string;
  encrypted: boolean;
  iv?: number[];
  data: ArrayBuffer;
  note?: string;
}

export interface DailyCheck {
  date: string; // clé
  sleepHours?: number;
  bedtime?: string;
  wakeTime?: string;
  sleepQuality?: number; // 1–5
  soreness?: number; // 1–5 (5 = très courbaturé)
  fatigue?: number; // 1–5
  stress?: number; // 1–5
  waterMl?: number;
  warmupDone?: boolean;
  mobilityDone?: boolean;
}

export interface FoodEntry {
  id: string;
  foodId: string;
  grams: number;
  meal: MealSlot;
  fromPlan?: boolean;
}
export interface FoodDay {
  date: string;
  entries: FoodEntry[];
  eatenSlots: MealSlot[];
}

export type MealSlot = 'breakfast' | 'snack_am' | 'lunch' | 'pre' | 'post' | 'dinner';

export interface PlannedItem {
  foodId: string;
  grams: number;
  role: 'P' | 'C' | 'F' | 'V' | 'X';
}
export interface PlannedMeal {
  slot: MealSlot;
  templateId: string;
  items: PlannedItem[];
}
export interface MealPlanDay {
  date: string;
  meals: PlannedMeal[];
  targetsKcal: number;
}

export interface MediaAsset {
  exerciseId: string;
  name: string;
  mime: string;
  blob: Blob;
  addedAt: number;
  kind: 'video' | 'image';
}

export interface CustomFood {
  id: string;
  name: string;
  kcal: number;
  p: number;
  c: number;
  f: number;
  fiber: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  at: number;
  engine: 'local' | 'claude';
}

export interface Settings {
  pinHash?: string;
  pinSalt?: string;
  pinLength?: number;
  encryptPhotos: boolean;
  blurPhotos: boolean;
  restTimerSound: boolean;
  restTimerVibrate: boolean;
  anthropicKey?: string;
  coachEngine: 'local' | 'claude';
  lastBackupAt?: number;
  weightIncrementKg: number;
  backgroundsEnabled: boolean;
  /** Langue principale de l'interface. */
  lang?: 'ar' | 'en' | 'fr';
  /** Deuxième langue affichée sous les textes (mode apprentissage), ou null. */
  lang2?: 'ar' | 'en' | 'fr' | null;
  accent?: string;
  base?: string;
  textScale?: number;
}
