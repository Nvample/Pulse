import type { ActivityLevel, GoalType, Profile, WorkoutExercise } from "./types";

export const ACTIVITY_LEVELS: Record<ActivityLevel, { label: string; hint: string; factor: number }> = {
  sedentary: { label: "Sedentary", hint: "Desk job, little exercise", factor: 1.2 },
  light: { label: "Lightly active", hint: "Exercise 1–3 days / week", factor: 1.375 },
  moderate: { label: "Moderately active", hint: "Exercise 3–5 days / week", factor: 1.55 },
  active: { label: "Very active", hint: "Hard exercise 6–7 days / week", factor: 1.725 },
  athlete: { label: "Athlete", hint: "Physical job or 2x training / day", factor: 1.9 },
};

export const GOAL_LABELS: Record<GoalType, string> = {
  lose: "Lose weight",
  maintain: "Maintain weight",
  gain: "Build muscle / gain",
};

/** Mifflin–St Jeor basal metabolic rate. */
export function bmr(p: Profile) {
  const base = 10 * p.weight + 6.25 * p.height - 5 * p.age;
  return Math.round(p.sex === "male" ? base + 5 : base - 161);
}

/** Total daily energy expenditure (maintenance calories). */
export function tdee(p: Profile) {
  return Math.round(bmr(p) * ACTIVITY_LEVELS[p.activityLevel].factor);
}

/** ~7700 kcal per kg of body weight. */
export function dailyAdjustment(pace: number) {
  return Math.round((pace * 7700) / 7);
}

export function calorieTarget(p: Profile, goal: GoalType = p.goal, pace: number = p.pace) {
  const maintenance = tdee(p);
  const floor = p.sex === "male" ? 1500 : 1200;
  if (goal === "lose") return Math.max(floor, maintenance - dailyAdjustment(pace));
  if (goal === "gain") return maintenance + dailyAdjustment(Math.min(pace, 0.5));
  return maintenance;
}

export function macroTargets(calories: number, weight: number, goal: GoalType) {
  const protein = Math.round(weight * (goal === "maintain" ? 1.6 : 2));
  const fat = Math.round((calories * 0.27) / 9);
  const carbs = Math.max(0, Math.round((calories - protein * 4 - fat * 9) / 4));
  return { protein, carbs, fat };
}

export function bmi(p: Profile) {
  const h = p.height / 100;
  return h > 0 ? p.weight / (h * h) : 0;
}

export function bmiCategory(value: number) {
  if (value < 18.5) return { label: "Underweight", tone: "blue" };
  if (value < 25) return { label: "Healthy range", tone: "green" };
  if (value < 30) return { label: "Overweight", tone: "orange" };
  return { label: "Obese range", tone: "orange" };
}

/** Metabolic equivalents used to estimate exercise calories. */
export const MET: Record<string, number> = {
  Walking: 3.5,
  Running: 9.8,
  Cycling: 7.5,
  Swimming: 7,
  Strength: 5,
  HIIT: 8,
  Yoga: 2.5,
  Sports: 7,
  Other: 4,
};

export function activityCalories(category: string, minutes: number, weight: number) {
  return Math.round(((MET[category] ?? 4) * weight * minutes) / 60);
}

export function stepsCalories(steps: number, weight: number) {
  return Math.round(steps * weight * 0.0005);
}

export function stepsDistanceKm(steps: number, heightCm: number) {
  return (steps * heightCm * 0.415) / 100000;
}

export function exerciseVolume(exercise: WorkoutExercise) {
  return exercise.sets.reduce((sum, set) => sum + (set.done ? set.reps * set.weight : 0), 0);
}

export function workoutVolume(exercises: WorkoutExercise[]) {
  return exercises.reduce((sum, exercise) => sum + exerciseVolume(exercise), 0);
}

/** Epley one-rep-max estimate. */
export function estimate1RM(weight: number, reps: number) {
  if (reps <= 0 || weight <= 0) return 0;
  return reps === 1 ? weight : weight * (1 + reps / 30);
}
