import { dayTotals, pct, useStore } from "../store";
import { Ring } from "../ui";

export function CalorieSummary({ compact }: { compact?: boolean }) {
  const { state, today } = useStore();
  const totals = dayTotals(today);
  const { goals } = state;
  const budget = goals.calories + totals.burned;
  const remaining = budget - totals.eaten;
  const over = remaining < 0;
  return (
    <div className={`calorie-summary ${compact ? "compact" : ""}`}>
      <Ring percent={pct(totals.eaten, budget)} size={compact ? 140 : 160} stroke={compact ? 11 : 13} color={over ? "var(--danger)" : "var(--accent)"}>
        <strong>{Math.abs(remaining).toLocaleString()}</strong>
        <span>{over ? "kcal over" : "kcal left"}</span>
      </Ring>
      <div className="calorie-breakdown">
        <div className="equation">
          <div><span>Goal</span><strong>{goals.calories.toLocaleString()}</strong></div>
          <i>−</i>
          <div><span>Food</span><strong>{totals.eaten.toLocaleString()}</strong></div>
          <i>+</i>
          <div><span>Exercise</span><strong>{totals.burned.toLocaleString()}</strong></div>
        </div>
        <MacroBar label="Protein" value={totals.protein} target={goals.protein} tone="protein" />
        <MacroBar label="Carbs" value={totals.carbs} target={goals.carbs} tone="carbs" />
        <MacroBar label="Fat" value={totals.fat} target={goals.fat} tone="fat" />
      </div>
    </div>
  );
}

function MacroBar({ label, value, target, tone }: { label: string; value: number; target: number; tone: string }) {
  return (
    <div className="macro-bar">
      <div><span>{label}</span><small>{value} / {target} g</small></div>
      <div className="health-progress"><div className={`macro-fill ${tone}`} style={{ width: `${pct(value, target)}%` }} /></div>
    </div>
  );
}
