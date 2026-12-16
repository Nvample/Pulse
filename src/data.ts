import type { SavedFood, Template } from "./types";

export const FOODS: SavedFood[] = [
  { name: "Egg (large)", serving: "1 egg", calories: 72, protein: 6.3, carbs: 0.4, fat: 4.8 },
  { name: "Oatmeal", serving: "40 g dry", calories: 150, protein: 5, carbs: 27, fat: 2.5 },
  { name: "Greek yogurt (plain)", serving: "170 g", calories: 100, protein: 17, carbs: 6, fat: 0.7 },
  { name: "Whole wheat bread", serving: "1 slice", calories: 80, protein: 4, carbs: 14, fat: 1 },
  { name: "White bread", serving: "1 slice", calories: 75, protein: 2.6, carbs: 14, fat: 1 },
  { name: "Banana", serving: "1 medium", calories: 105, protein: 1.3, carbs: 27, fat: 0.4 },
  { name: "Apple", serving: "1 medium", calories: 95, protein: 0.5, carbs: 25, fat: 0.3 },
  { name: "Orange", serving: "1 medium", calories: 62, protein: 1.2, carbs: 15, fat: 0.2 },
  { name: "Dates", serving: "3 dates", calories: 200, protein: 1.8, carbs: 54, fat: 0.1 },
  { name: "Chicken breast (cooked)", serving: "100 g", calories: 165, protein: 31, carbs: 0, fat: 3.6 },
  { name: "Beef steak (cooked)", serving: "100 g", calories: 250, protein: 26, carbs: 0, fat: 15 },
  { name: "Salmon (cooked)", serving: "100 g", calories: 208, protein: 20, carbs: 0, fat: 13 },
  { name: "Tuna (canned in water)", serving: "1 can (120 g)", calories: 130, protein: 29, carbs: 0, fat: 1 },
  { name: "White rice (cooked)", serving: "1 cup (158 g)", calories: 205, protein: 4.3, carbs: 45, fat: 0.4 },
  { name: "Brown rice (cooked)", serving: "1 cup (195 g)", calories: 216, protein: 5, carbs: 45, fat: 1.8 },
  { name: "Pasta (cooked)", serving: "1 cup (140 g)", calories: 220, protein: 8, carbs: 43, fat: 1.3 },
  { name: "Potato (baked)", serving: "1 medium", calories: 160, protein: 4.3, carbs: 37, fat: 0.2 },
  { name: "Sweet potato (baked)", serving: "1 medium", calories: 112, protein: 2, carbs: 26, fat: 0.1 },
  { name: "Lentils (cooked)", serving: "1 cup", calories: 230, protein: 18, carbs: 40, fat: 0.8 },
  { name: "Hummus", serving: "2 tbsp", calories: 70, protein: 2, carbs: 4, fat: 5 },
  { name: "Avocado", serving: "1/2 fruit", calories: 120, protein: 1.5, carbs: 6, fat: 11 },
  { name: "Almonds", serving: "28 g", calories: 164, protein: 6, carbs: 6, fat: 14 },
  { name: "Peanut butter", serving: "2 tbsp", calories: 190, protein: 7, carbs: 7, fat: 16 },
  { name: "Olive oil", serving: "1 tbsp", calories: 119, protein: 0, carbs: 0, fat: 13.5 },
  { name: "Milk (whole)", serving: "1 cup", calories: 150, protein: 8, carbs: 12, fat: 8 },
  { name: "Milk (skim)", serving: "1 cup", calories: 83, protein: 8, carbs: 12, fat: 0.2 },
  { name: "Cheddar cheese", serving: "28 g", calories: 115, protein: 7, carbs: 0.4, fat: 9.5 },
  { name: "Whey protein shake", serving: "1 scoop", calories: 120, protein: 24, carbs: 3, fat: 1.5 },
  { name: "Broccoli", serving: "1 cup", calories: 31, protein: 2.5, carbs: 6, fat: 0.3 },
  { name: "Mixed salad", serving: "1 bowl", calories: 35, protein: 2, carbs: 7, fat: 0.3 },
  { name: "Pizza", serving: "1 slice", calories: 285, protein: 12, carbs: 36, fat: 10 },
  { name: "Burger", serving: "1 burger", calories: 540, protein: 25, carbs: 40, fat: 29 },
  { name: "French fries", serving: "medium", calories: 365, protein: 4, carbs: 48, fat: 17 },
  { name: "Shawarma wrap (chicken)", serving: "1 wrap", calories: 550, protein: 32, carbs: 45, fat: 26 },
  { name: "Falafel", serving: "4 pieces", calories: 230, protein: 9, carbs: 22, fat: 12 },
  { name: "Dark chocolate", serving: "20 g", calories: 120, protein: 1.5, carbs: 9, fat: 8.5 },
  { name: "Coffee with milk", serving: "1 cup", calories: 40, protein: 2, carbs: 3, fat: 2 },
  { name: "Soda", serving: "330 ml can", calories: 140, protein: 0, carbs: 39, fat: 0 },
  { name: "Orange juice", serving: "1 cup", calories: 110, protein: 2, carbs: 26, fat: 0.5 },
];

export const EXERCISES: Record<string, string[]> = {
  Chest: ["Bench Press", "Incline Bench Press", "Incline Dumbbell Press", "Dumbbell Fly", "Cable Crossover", "Push-up", "Chest Dip"],
  Back: ["Deadlift", "Pull-up", "Chin-up", "Lat Pulldown", "Barbell Row", "Dumbbell Row", "Seated Cable Row", "Face Pull"],
  Shoulders: ["Overhead Press", "Dumbbell Shoulder Press", "Lateral Raise", "Rear Delt Fly", "Arnold Press", "Shrug"],
  Legs: ["Squat", "Front Squat", "Leg Press", "Romanian Deadlift", "Lunge", "Bulgarian Split Squat", "Leg Curl", "Leg Extension", "Hip Thrust", "Calf Raise"],
  Arms: ["Barbell Curl", "Dumbbell Curl", "Hammer Curl", "Preacher Curl", "Tricep Pushdown", "Skull Crusher", "Overhead Tricep Extension", "Bench Dip"],
  Core: ["Plank", "Crunch", "Hanging Leg Raise", "Russian Twist", "Cable Crunch", "Ab Wheel Rollout"],
};

export const ALL_EXERCISES = Object.values(EXERCISES).flat();

export const DEFAULT_TEMPLATES: Template[] = [
  {
    id: "tpl-push",
    name: "Push day",
    exercises: [
      { name: "Bench Press", sets: 4, reps: 8, weight: 40 },
      { name: "Overhead Press", sets: 3, reps: 10, weight: 25 },
      { name: "Incline Dumbbell Press", sets: 3, reps: 10, weight: 14 },
      { name: "Lateral Raise", sets: 3, reps: 15, weight: 6 },
      { name: "Tricep Pushdown", sets: 3, reps: 12, weight: 20 },
    ],
  },
  {
    id: "tpl-pull",
    name: "Pull day",
    exercises: [
      { name: "Deadlift", sets: 3, reps: 5, weight: 60 },
      { name: "Lat Pulldown", sets: 3, reps: 10, weight: 40 },
      { name: "Seated Cable Row", sets: 3, reps: 10, weight: 35 },
      { name: "Face Pull", sets: 3, reps: 15, weight: 15 },
      { name: "Dumbbell Curl", sets: 3, reps: 12, weight: 10 },
    ],
  },
  {
    id: "tpl-legs",
    name: "Leg day",
    exercises: [
      { name: "Squat", sets: 4, reps: 8, weight: 50 },
      { name: "Romanian Deadlift", sets: 3, reps: 10, weight: 40 },
      { name: "Leg Press", sets: 3, reps: 12, weight: 80 },
      { name: "Leg Curl", sets: 3, reps: 12, weight: 25 },
      { name: "Calf Raise", sets: 4, reps: 15, weight: 30 },
    ],
  },
  {
    id: "tpl-full",
    name: "Full body",
    exercises: [
      { name: "Squat", sets: 3, reps: 8, weight: 45 },
      { name: "Bench Press", sets: 3, reps: 8, weight: 40 },
      { name: "Barbell Row", sets: 3, reps: 10, weight: 35 },
      { name: "Plank", sets: 3, reps: 45, weight: 0 },
    ],
  },
];

export const MOODS = [
  { value: 1, emoji: "😞", label: "Rough" },
  { value: 2, emoji: "😕", label: "Low" },
  { value: 3, emoji: "😐", label: "Okay" },
  { value: 4, emoji: "🙂", label: "Good" },
  { value: 5, emoji: "😄", label: "Great" },
];

export const ENERGY = [
  { value: 1, label: "Drained" },
  { value: 2, label: "Tired" },
  { value: 3, label: "Steady" },
  { value: 4, label: "Energised" },
  { value: 5, label: "Unstoppable" },
];
