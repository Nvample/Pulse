import { createContext, useContext } from "react";
import type { StepCounter } from "./useStepCounter";
import type { AppState, DayLog, View } from "./types";

export type Store = {
  state: AppState;
  todayKey: string;
  today: DayLog;
  update: (fn: (state: AppState) => AppState) => void;
  updateDay: (fn: (day: DayLog) => DayLog, key?: string) => void;
  notify: (message: string) => void;
  go: (view: View) => void;
  openActivity: () => void;
  stepCounter: StepCounter;
};

export const StoreContext = createContext<Store | null>(null);

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore must be used inside StoreContext");
  return store;
}

export function sumBy<T>(items: T[], pick: (item: T) => number) {
  return items.reduce((sum, item) => sum + pick(item), 0);
}

export function dayTotals(day: DayLog) {
  return {
    eaten: Math.round(sumBy(day.foods, (f) => f.calories)),
    protein: Math.round(sumBy(day.foods, (f) => f.protein)),
    carbs: Math.round(sumBy(day.foods, (f) => f.carbs)),
    fat: Math.round(sumBy(day.foods, (f) => f.fat)),
    burned: Math.round(sumBy(day.activities, (a) => a.calories)),
    activeMinutes: Math.round(sumBy(day.activities, (a) => a.duration)),
  };
}

export function pct(value: number, target: number) {
  return target > 0 ? Math.max(0, Math.min(100, Math.round((value / target) * 100))) : 0;
}
