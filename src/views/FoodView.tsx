import { useMemo, useState } from "react";
import { FOODS } from "../data";
import { clockTime, getDay, shiftDate, uid } from "../storage";
import { dayTotals, sumBy, useStore } from "../store";
import type { FoodEntry, Meal, SavedFood } from "../types";
import { EmptyState, Icon, Modal, PanelHeading } from "../ui";
import { CalorieSummary } from "./shared";

const MEALS: Meal[] = ["Breakfast", "Lunch", "Dinner", "Snacks"];

type Draft = SavedFood & { servings: number; meal: Meal; remember: boolean; isCustom: boolean };

function mealForNow(): Meal {
  const hour = new Date().getHours();
  if (hour < 11) return "Breakfast";
  if (hour < 16) return "Lunch";
  if (hour < 21) return "Dinner";
  return "Snacks";
}

const round1 = (value: number) => Math.round(value * 10) / 10;

export function FoodView() {
  const { state, today, todayKey, update, updateDay, notify } = useStore();
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const totals = dayTotals(today);

  const library = useMemo(() => [...state.customFoods, ...FOODS], [state.customFoods]);
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return library.slice(0, 8);
    return library.filter((food) => food.name.toLowerCase().includes(q)).slice(0, 12);
  }, [library, query]);

  function openFood(food: SavedFood, meal: Meal = mealForNow()) {
    setDraft({ ...food, servings: 1, meal, remember: false, isCustom: false });
  }

  function openCustom(meal: Meal = mealForNow()) {
    setDraft({ name: query.trim(), serving: "1 serving", calories: 0, protein: 0, carbs: 0, fat: 0, servings: 1, meal, remember: true, isCustom: true });
  }

  function saveDraft(event: React.FormEvent) {
    event.preventDefault();
    if (!draft) return;
    if (!draft.name.trim() || draft.calories < 0 || draft.calories > 5000 || draft.servings <= 0 || draft.servings > 20) {
      notify("Add a food name, calories (0–5000) and servings (0.25–20).");
      return;
    }
    const entry: FoodEntry = {
      id: uid(),
      name: draft.name.trim(),
      meal: draft.meal,
      servings: draft.servings,
      calories: Math.round(draft.calories * draft.servings),
      protein: round1(draft.protein * draft.servings),
      carbs: round1(draft.carbs * draft.servings),
      fat: round1(draft.fat * draft.servings),
      time: clockTime(),
    };
    updateDay((day) => ({ ...day, foods: [...day.foods, entry] }));
    if (draft.isCustom && draft.remember) {
      const saved: SavedFood = { name: entry.name, serving: draft.serving, calories: draft.calories, protein: draft.protein, carbs: draft.carbs, fat: draft.fat };
      update((s) => ({ ...s, customFoods: [saved, ...s.customFoods.filter((f) => f.name.toLowerCase() !== saved.name.toLowerCase())].slice(0, 60) }));
    }
    setDraft(null);
    setQuery("");
    notify(`${entry.name} added to ${entry.meal.toLowerCase()}.`);
  }

  function removeFood(id: string) {
    updateDay((day) => ({ ...day, foods: day.foods.filter((food) => food.id !== id) }));
  }

  function copyYesterday() {
    const yesterday = getDay(state, shiftDate(todayKey, -1));
    if (!yesterday.foods.length) {
      notify("Nothing was logged yesterday.");
      return;
    }
    updateDay((day) => ({ ...day, foods: [...day.foods, ...yesterday.foods.map((food) => ({ ...food, id: uid(), time: clockTime() }))] }));
    notify(`Copied ${yesterday.foods.length} items from yesterday.`);
  }

  return (
    <section className="view-section">
      <div className="two-col wide-left">
        <div className="panel">
          <PanelHeading eyebrow="TODAY'S FUEL" title="Calorie budget"><span className="pill">{totals.eaten.toLocaleString()} kcal eaten</span></PanelHeading>
          <CalorieSummary />
        </div>
        <div className="panel">
          <PanelHeading eyebrow="ADD FOOD" title="What did you eat?" />
          <div className="search-box"><Icon name="search" size={17} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search foods, e.g. rice, egg, chicken" /></div>
          <div className="food-results">
            {results.map((food) => (
              <button key={food.name} className="food-result" onClick={() => openFood(food)}>
                <span><strong>{food.name}</strong><small>{food.serving}</small></span>
                <em>{food.calories} kcal</em>
                <Icon name="plus" size={16} />
              </button>
            ))}
            {!results.length && <p className="muted-text">No match for “{query}”. Add it as a custom food below.</p>}
          </div>
          <div className="row-actions">
            <button className="secondary-button" onClick={() => openCustom()}><Icon name="plus" size={15} /> Custom food</button>
            <button className="secondary-button" onClick={copyYesterday}><Icon name="repeat" size={15} /> Copy yesterday</button>
          </div>
        </div>
      </div>

      <div className="meal-grid">
        {MEALS.map((meal) => {
          const items = today.foods.filter((food) => food.meal === meal);
          return (
            <div className="panel meal-card" key={meal}>
              <div className="panel-heading">
                <div><div className="eyebrow">{meal.toUpperCase()}</div><h2>{Math.round(sumBy(items, (f) => f.calories)).toLocaleString()} <small>kcal</small></h2></div>
                <button className="icon-circle" onClick={() => openCustom(meal)} aria-label={`Add to ${meal}`}><Icon name="plus" size={16} /></button>
              </div>
              {items.length ? (
                <ul className="food-list">
                  {items.map((food) => (
                    <li key={food.id}>
                      <div><strong>{food.name}</strong><small>{food.servings !== 1 ? `${food.servings} × · ` : ""}P {food.protein}g · C {food.carbs}g · F {food.fat}g</small></div>
                      <span>{food.calories}</span>
                      <button className="delete-button" onClick={() => removeFood(food.id)} aria-label={`Remove ${food.name}`}><Icon name="x" size={14} /></button>
                    </li>
                  ))}
                </ul>
              ) : <p className="muted-text small">Nothing logged yet.</p>}
            </div>
          );
        })}
      </div>

      {draft && (
        <Modal eyebrow={draft.isCustom ? "CUSTOM FOOD" : draft.serving.toUpperCase()} title={draft.isCustom ? "Add your own food" : draft.name} onClose={() => setDraft(null)}>
          <form onSubmit={saveDraft}>
            {draft.isCustom && <label>Food name<input autoFocus value={draft.name} maxLength={60} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="e.g. Mum's lasagna" /></label>}
            {draft.isCustom && (
              <>
                <div className="form-grid">
                  <label>Serving<input value={draft.serving} maxLength={30} onChange={(e) => setDraft({ ...draft, serving: e.target.value })} /></label>
                  <label>Calories / serving<input type="number" min={0} max={5000} value={draft.calories || ""} onChange={(e) => setDraft({ ...draft, calories: Number(e.target.value) })} /></label>
                </div>
                <div className="form-grid three">
                  <label>Protein (g)<input type="number" min={0} step={0.1} value={draft.protein || ""} onChange={(e) => setDraft({ ...draft, protein: Number(e.target.value) })} /></label>
                  <label>Carbs (g)<input type="number" min={0} step={0.1} value={draft.carbs || ""} onChange={(e) => setDraft({ ...draft, carbs: Number(e.target.value) })} /></label>
                  <label>Fat (g)<input type="number" min={0} step={0.1} value={draft.fat || ""} onChange={(e) => setDraft({ ...draft, fat: Number(e.target.value) })} /></label>
                </div>
              </>
            )}
            <div className="form-grid">
              <label>Meal<select value={draft.meal} onChange={(e) => setDraft({ ...draft, meal: e.target.value as Meal })}>{MEALS.map((meal) => <option key={meal}>{meal}</option>)}</select></label>
              <label>Servings<input type="number" min={0.25} max={20} step={0.25} value={draft.servings || ""} onChange={(e) => setDraft({ ...draft, servings: Number(e.target.value) })} /></label>
            </div>
            <div className="food-preview">
              <div><strong>{Math.round(draft.calories * (draft.servings || 0))}</strong><span>kcal</span></div>
              <div><strong>{round1(draft.protein * (draft.servings || 0))}g</strong><span>protein</span></div>
              <div><strong>{round1(draft.carbs * (draft.servings || 0))}g</strong><span>carbs</span></div>
              <div><strong>{round1(draft.fat * (draft.servings || 0))}g</strong><span>fat</span></div>
            </div>
            {draft.isCustom && <label className="check-label"><input type="checkbox" checked={draft.remember} onChange={(e) => setDraft({ ...draft, remember: e.target.checked })} /> Save to my foods for next time</label>}
            <button className="primary-button modal-submit" type="submit"><Icon name="plus" size={17} /> Add to {draft.meal.toLowerCase()}</button>
          </form>
        </Modal>
      )}

      {!today.foods.length && <div className="panel tip-panel"><EmptyState icon="food" title="Start your food diary" text="Search above or add a custom food. Your calorie budget updates instantly." /></div>}
    </section>
  );
}
