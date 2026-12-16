export type Sex = "male" | "female";
export type ActivityLevel = "sedentary" | "light" | "moderate" | "active" | "athlete";
export type GoalType = "lose" | "maintain" | "gain";
export type Meal = "Breakfast" | "Lunch" | "Dinner" | "Snacks";

export type View = "Today" | "Food" | "Gym" | "Steps" | "Life" | "Calories";

export type Profile = {
  name: string;
  sex: Sex;
  age: number;
  height: number; // cm
  weight: number; // kg
  activityLevel: ActivityLevel;
  goal: GoalType;
  pace: number; // kg per week
};

export type Goals = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  steps: number;
  water: number; // glasses
  activeMinutes: number;
  sleep: number; // hours
};

export type FoodEntry = {
  id: string;
  name: string;
  meal: Meal;
  servings: number;
  calories: number; // totals (already multiplied by servings)
  protein: number;
  carbs: number;
  fat: number;
  time: string;
};

export type Activity = {
  id: string;
  name: string;
  category: string;
  duration: number;
  calories: number;
  time: string;
  workoutId?: string;
};

export type DayLog = {
  water: number;
  sleep: number;
  steps: number;
  mood: number; // 0 = not set, 1..5
  energy: number; // 0 = not set, 1..5
  journal: string;
  foods: FoodEntry[];
  activities: Activity[];
  habits: string[]; // completed habit ids
};

export type WorkoutSet = { id: string; reps: number; weight: number; done: boolean };
export type WorkoutExercise = { id: string; name: string; sets: WorkoutSet[] };

export type Workout = {
  id: string;
  name: string;
  date: string;
  startedAt: number;
  duration: number; // minutes
  exercises: WorkoutExercise[];
  notes: string;
  calories: number;
};

export type ActiveWorkout = {
  name: string;
  startedAt: number;
  exercises: WorkoutExercise[];
  notes: string;
};

export type TemplateExercise = { name: string; sets: number; reps: number; weight: number };
export type Template = { id: string; name: string; exercises: TemplateExercise[] };

export type Habit = { id: string; name: string };
export type WeightEntry = { date: string; kg: number };
export type SavedFood = { name: string; serving: string; calories: number; protein: number; carbs: number; fat: number };

export type AppState = {
  version: 2;
  profile: Profile;
  goals: Goals;
  days: Record<string, DayLog>;
  workouts: Workout[];
  templates: Template[];
  activeWorkout: ActiveWorkout | null;
  habits: Habit[];
  weights: WeightEntry[];
  customFoods: SavedFood[];
};
