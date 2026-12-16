import { useState } from "react";
import { ENERGY, MOODS } from "../data";
import { dayLabel, getDay, lastNDays, shiftDate, uid } from "../storage";
import { pct, useStore } from "../store";
import type { AppState } from "../types";
import { Counter, Icon, PanelHeading, Progress } from "../ui";

function habitStreak(state: AppState, habitId: string, todayKey: string) {
  let streak = 0;
  let key = getDay(state, todayKey).habits.includes(habitId) ? todayKey : shiftDate(todayKey, -1);
  while (getDay(state, key).habits.includes(habitId) && streak < 365) {
    streak += 1;
    key = shiftDate(key, -1);
  }
  return streak;
}

function WeightChart({ points }: { points: { date: string; kg: number }[] }) {
  if (points.length < 2) return <p className="muted-text small">Log your weight on a few different days to see your trend line.</p>;
  const width = 320;
  const height = 110;
  const values = points.map((p) => p.kg);
  const min = Math.min(...values) - 0.5;
  const max = Math.max(...values) + 0.5;
  const coords = points.map((p, index) => [(index / (points.length - 1)) * (width - 20) + 10, height - 15 - ((p.kg - min) / (max - min)) * (height - 30)] as const);
  const line = coords.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `10,${height - 5} ${line} ${width - 10},${height - 5}`;
  return (
    <svg className="weight-chart" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" role="img" aria-label="Weight trend">
      <polygon points={area} fill="var(--accent-soft)" />
      <polyline points={line} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      {coords.map(([x, y], index) => <circle key={points[index].date} cx={x} cy={y} r="3.2" fill="var(--surface)" stroke="var(--accent)" strokeWidth="2"><title>{`${dayLabel(points[index].date, "long")}: ${points[index].kg} kg`}</title></circle>)}
    </svg>
  );
}

export function LifeView() {
  const { state, today, todayKey, update, updateDay, notify } = useStore();
  const [weightInput, setWeightInput] = useState("");
  const [habitInput, setHabitInput] = useState("");
  const { goals } = state;
  const weights = [...state.weights].sort((a, b) => a.date.localeCompare(b.date));
  const recent = weights.slice(-14);
  const latest = weights[weights.length - 1];
  const change = weights.length > 1 ? latest.kg - weights[0].kg : 0;
  const week = lastNDays(7);
  const habitsDone = state.habits.filter((h) => today.habits.includes(h.id)).length;

  function logWeight(event: React.FormEvent) {
    event.preventDefault();
    const kg = Number(weightInput);
    if (!Number.isFinite(kg) || kg < 20 || kg > 400) {
      notify("Enter a weight between 20 and 400 kg.");
      return;
    }
    const value = Math.round(kg * 10) / 10;
    update((s) => ({ ...s, profile: { ...s.profile, weight: value }, weights: [...s.weights.filter((w) => w.date !== todayKey), { date: todayKey, kg: value }] }));
    setWeightInput("");
    notify("Weight logged.");
  }

  function toggleHabit(id: string) {
    updateDay((day) => ({ ...day, habits: day.habits.includes(id) ? day.habits.filter((h) => h !== id) : [...day.habits, id] }));
  }

  function addHabit(event: React.FormEvent) {
    event.preventDefault();
    const name = habitInput.trim();
    if (!name) return;
    update((s) => ({ ...s, habits: [...s.habits, { id: uid(), name }] }));
    setHabitInput("");
  }

  function removeHabit(id: string, name: string) {
    if (!window.confirm(`Remove the habit "${name}"?`)) return;
    update((s) => ({ ...s, habits: s.habits.filter((h) => h.id !== id) }));
  }

  return (
    <section className="view-section">
      <div className="panel">
        <PanelHeading eyebrow="DAILY CHECK-IN" title="How are you feeling today?" />
        <div className="checkin-grid">
          <div>
            <span className="field-label">Mood</span>
            <div className="mood-picker">
              {MOODS.map((mood) => (
                <button key={mood.value} className={today.mood === mood.value ? "active" : ""} onClick={() => updateDay((d) => ({ ...d, mood: d.mood === mood.value ? 0 : mood.value }))} aria-pressed={today.mood === mood.value}>
                  <span>{mood.emoji}</span><small>{mood.label}</small>
                </button>
              ))}
            </div>
          </div>
          <div>
            <span className="field-label">Energy</span>
            <div className="energy-picker">
              {ENERGY.map((level) => (
                <button key={level.value} className={today.energy >= level.value ? "active" : ""} onClick={() => updateDay((d) => ({ ...d, energy: d.energy === level.value ? 0 : level.value }))} title={level.label} aria-label={`Energy ${level.label}`}><Icon name="zap" size={18} /></button>
              ))}
              <span className="energy-label">{today.energy ? ENERGY[today.energy - 1].label : "Tap to rate"}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="health-cards three-up">
        <div className="panel health-card">
          <span className="health-card-icon teal"><Icon name="drop" size={20} /></span>
          <div className="eyebrow">HYDRATION</div>
          <h2>{today.water}<small> / {goals.water} glasses</small></h2>
          <div className="glasses">{Array.from({ length: Math.max(goals.water, today.water) }, (_, i) => <span key={i} className={i < today.water ? "full" : ""} />)}</div>
          <Counter value={today.water} max={30} onChange={(water) => updateDay((d) => ({ ...d, water }))} unit="glasses" />
        </div>
        <div className="panel health-card">
          <span className="health-card-icon violet"><Icon name="moon" size={20} /></span>
          <div className="eyebrow">SLEEP</div>
          <h2>{today.sleep}<small> / {goals.sleep} hours</small></h2>
          <p>{today.sleep >= goals.sleep ? "Well rested — great job." : today.sleep ? "Try an earlier wind-down tonight." : "How long did you sleep last night?"}</p>
          <label className="range-label">Last night <span>{today.sleep}h</span></label>
          <input className="sleep-range" type="range" min="0" max="14" step=".5" value={today.sleep} onChange={(e) => updateDay((d) => ({ ...d, sleep: Number(e.target.value) }))} />
        </div>
        <div className="panel health-card">
          <span className="health-card-icon peach"><Icon name="scale" size={20} /></span>
          <div className="eyebrow">WEIGHT</div>
          <h2>{(latest?.kg ?? state.profile.weight).toFixed(1)}<small> kg</small></h2>
          <p>{weights.length > 1 ? `${change > 0 ? "+" : ""}${change.toFixed(1)} kg since ${dayLabel(weights[0].date, "long")}` : "Trends matter more than a single number."}</p>
          <form className="inline-form" onSubmit={logWeight}>
            <input type="number" min={20} max={400} step={0.1} value={weightInput} onChange={(e) => setWeightInput(e.target.value)} placeholder="Today's kg" />
            <button className="primary-button small-button" type="submit">Log</button>
          </form>
        </div>
      </div>

      <div className="two-col">
        <div className="panel">
          <PanelHeading eyebrow="SMALL WINS" title="Daily habits"><span className="pill">{habitsDone}/{state.habits.length} done</span></PanelHeading>
          <Progress percent={pct(habitsDone, state.habits.length)} color="green" />
          <ul className="habit-list">
            {state.habits.map((habit) => {
              const done = today.habits.includes(habit.id);
              const streak = habitStreak(state, habit.id, todayKey);
              return (
                <li key={habit.id} className={done ? "done" : ""}>
                  <button className="habit-toggle" onClick={() => toggleHabit(habit.id)} aria-pressed={done}><span className="habit-box">{done && <Icon name="check" size={14} />}</span><span>{habit.name}</span></button>
                  {streak > 0 && <span className="streak">🔥 {streak}</span>}
                  <button className="delete-button" onClick={() => removeHabit(habit.id, habit.name)} aria-label={`Remove ${habit.name}`}><Icon name="x" size={13} /></button>
                </li>
              );
            })}
          </ul>
          <form className="inline-form" onSubmit={addHabit}>
            <input value={habitInput} maxLength={50} onChange={(e) => setHabitInput(e.target.value)} placeholder="Add a habit, e.g. Meditate 5 min" />
            <button className="secondary-button" type="submit"><Icon name="plus" size={14} /> Add</button>
          </form>
        </div>

        <div className="panel">
          <PanelHeading eyebrow="WEIGHT TREND" title="Last 14 check-ins" />
          <WeightChart points={recent} />
          {recent.length > 0 && <ul className="weight-log">{[...recent].reverse().slice(0, 5).map((w) => <li key={w.date}><span>{dayLabel(w.date, "long")}</span><strong>{w.kg.toFixed(1)} kg</strong></li>)}</ul>}
        </div>
      </div>

      <div className="two-col">
        <div className="panel">
          <PanelHeading eyebrow="DEAR DIARY" title="Today's journal"><span className="goal-icon"><Icon name="book" size={17} /></span></PanelHeading>
          <textarea className="journal" value={today.journal} maxLength={2000} placeholder="What went well today? What are you grateful for? Anything on your mind…" onChange={(e) => updateDay((d) => ({ ...d, journal: e.target.value }))} />
          <p className="form-hint">Saved automatically · {today.journal.length}/2000</p>
        </div>
        <div className="panel">
          <PanelHeading eyebrow="YOUR WEEK" title="Life at a glance" />
          <div className="week-strip">
            {week.map((key) => {
              const day = getDay(state, key);
              const mood = MOODS.find((m) => m.value === day.mood);
              return (
                <div key={key} className={key === todayKey ? "today" : ""}>
                  <span className="week-day">{dayLabel(key)}</span>
                  <span className="week-mood">{mood ? mood.emoji : "·"}</span>
                  <span title="Sleep"><Icon name="moon" size={12} /> {day.sleep || "–"}</span>
                  <span title="Water"><Icon name="drop" size={12} /> {day.water || "–"}</span>
                  <span title="Habits"><Icon name="check" size={12} /> {day.habits.length || "–"}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
