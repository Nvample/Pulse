import { calorieTarget, macroTargets } from "./calc";
import { DEFAULT_TEMPLATES } from "./data";
import type { Activity, AppState, DayLog, Profile } from "./types";

export const STORAGE_KEY = "pulse-tracker-v2";
const LEGACY_KEY = "pulse-tracker-v1";

export function localDateKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function shiftDate(key: string, days: number) {
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + days);
  return localDateKey(date);
}

export function lastNDays(n: number, end = localDateKey()) {
  return Array.from({ length: n }, (_, index) => shiftDate(end, index - (n - 1)));
}

export function dayLabel(key: string, style: "short" | "long" = "short") {
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return style === "short"
    ? new Intl.DateTimeFormat("en", { weekday: "short" }).format(date)
    : new Intl.DateTimeFormat("en", { weekday: "short", month: "short", day: "numeric" }).format(date);
}

export function uid() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function clockTime(date = new Date()) {
  return new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" }).format(date);
}

export function emptyDay(): DayLog {
  return { water: 0, sleep: 0, steps: 0, mood: 0, energy: 0, journal: "", foods: [], activities: [], habits: [] };
}

export function getDay(state: AppState, key: string): DayLog {
  return state.days[key] ?? emptyDay();
}

const defaultProfile: Profile = {
  name: "",
  sex: "male",
  age: 28,
  height: 175,
  weight: 72,
  activityLevel: "light",
  goal: "maintain",
  pace: 0.5,
};

export function goalsFromProfile(profile: Profile) {
  const calories = calorieTarget(profile);
  return { calories, ...macroTargets(calories, profile.weight, profile.goal) };
}

export function createDefaultState(): AppState {
  return {
    version: 2,
    profile: defaultProfile,
    goals: { ...goalsFromProfile(defaultProfile), steps: 10000, water: 8, activeMinutes: 45, sleep: 8 },
    days: {},
    workouts: [],
    templates: DEFAULT_TEMPLATES,
    activeWorkout: null,
    habits: [
      { id: "h-read", name: "Read 10 pages" },
      { id: "h-stretch", name: "Stretch for 10 min" },
      { id: "h-veg", name: "Eat vegetables" },
      { id: "h-screen", name: "No phone before bed" },
    ],
    weights: [],
    customFoods: [],
  };
}

type LegacyData = {
  date?: string;
  water?: number;
  sleep?: number;
  weight?: number;
  steps?: number;
  activities?: { name: string; category: string; duration: number; calories: number; time: string }[];
};

function migrateLegacy(raw: string): AppState {
  const legacy = JSON.parse(raw) as LegacyData;
  const state = createDefaultState();
  const key = legacy.date ?? localDateKey();
  const activities: Activity[] = (legacy.activities ?? []).map((item) => ({ ...item, id: uid() }));
  state.days[key] = { ...emptyDay(), water: legacy.water ?? 0, sleep: legacy.sleep ?? 0, steps: legacy.steps ?? 0, activities };
  if (legacy.weight) {
    state.profile = { ...state.profile, weight: legacy.weight };
    state.weights = [{ date: key, kg: legacy.weight }];
  }
  return state;
}

export function loadState(): AppState {
  const fallback = createDefaultState();
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as Partial<AppState>;
      return {
        ...fallback,
        ...parsed,
        version: 2,
        profile: { ...fallback.profile, ...parsed.profile },
        goals: { ...fallback.goals, ...parsed.goals },
      };
    }
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy) return migrateLegacy(legacy);
  } catch {
    // Storage unavailable or malformed — start fresh so the app stays usable.
  }
  return fallback;
}

export function saveState(state: AppState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function isValidState(value: unknown): value is AppState {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<AppState>;
  return typeof candidate.days === "object" && Array.isArray(candidate.workouts) && typeof candidate.profile === "object";
}
