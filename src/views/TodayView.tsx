import { useState } from "react";
import { MOODS } from "../data";
import { dayLabel, getDay, lastNDays } from "../storage";
import { dayTotals, pct, useStore } from "../store";
import type { Activity } from "../types";
import { BarChart, EmptyState, Icon, PanelHeading, StatCard } from "../ui";
import { CalorieSummary } from "./shared";

type Metric = "calories" | "steps" | "minutes";

export function TodayView() {
  const { state, today, updateDay, go, openActivity, notify } = useStore();
  const [metric, setMetric] = useState<Metric>("calories");
  const totals = dayTotals(today);
  const { goals } = state;
  const remaining = goals.calories + totals.burned - totals.eaten;
  const week = lastNDays(7);
  const series = week.map((key) => {
    const day = getDay(state, key);
    const t = dayTotals(day);
    return metric === "calories" ? t.eaten : metric === "steps" ? day.steps : t.activeMinutes;
  });
  const goalFor = { calories: goals.calories, steps: goals.steps, minutes: goals.activeMinutes }[metric];
  const mood = MOODS.find((m) => m.value === today.mood);
  const habitsDone = state.habits.filter((h) => today.habits.includes(h.id)).length;

  return (
    <>
      {state.activeWorkout && (
        <button className="resume-banner" onClick={() => go("Gym")}>
          <span className="live-dot" /> <strong>{state.activeWorkout.name}</strong> is in progress <span className="resume-cta">Resume <Icon name="arrow" size={15} /></span>
        </button>
      )}

      <section className="stats-grid" aria-label="Today's stats">
        <StatCard icon="fire" label={remaining >= 0 ? "Calories left" : "Calories over"} value={Math.abs(remaining).toLocaleString()} unit="kcal" foot={`${totals.eaten.toLocaleString()} eaten · ${totals.burned} burned`} tone="orange" percent={pct(totals.eaten, goals.calories + totals.burned)} onClick={() => go("Food")} />
        <StatCard icon="steps" label="Steps" value={today.steps.toLocaleString()} unit="steps" foot={`Goal ${goals.steps.toLocaleString()}`} tone="blue" percent={pct(today.steps, goals.steps)} onClick={() => go("Steps")} />
        <StatCard icon="clock" label="Active time" value={totals.activeMinutes} unit="min" foot={`Goal ${goals.activeMinutes} min`} tone="purple" percent={pct(totals.activeMinutes, goals.activeMinutes)} onClick={() => go("Gym")} />
        <StatCard icon="drop" label="Water" value={today.water} unit={`/ ${goals.water} glasses`} foot="Tap + below to log" tone="green" percent={pct(today.water, goals.water)} onClick={() => go("Life")} />
      </section>

      <section className="middle-grid">
        <div className="panel activity-panel">
          <PanelHeading eyebrow="NUTRITION" title="Calorie budget"><button className="text-link" onClick={() => go("Food")}>Log food <Icon name="arrow" size={15} /></button></PanelHeading>
          <CalorieSummary compact />
        </div>
        <div className="panel wellness-panel">
          <PanelHeading eyebrow="QUICK LOG" title="Daily wellness"><button className="text-link" onClick={() => go("Life")}>Open <Icon name="arrow" size={15} /></button></PanelHeading>
          <div className="quick-row">
            <span className="metric-icon teal"><Icon name="drop" size={18} /></span>
            <div className="metric-text"><strong>Water</strong><small>{today.water} / {goals.water} glasses</small></div>
            <div className="mini-actions">
              <button onClick={() => updateDay((d) => ({ ...d, water: Math.max(0, d.water - 1) }))} aria-label="Remove a glass"><Icon name="minus" size={15} /></button>
              <button onClick={() => { updateDay((d) => ({ ...d, water: Math.min(30, d.water + 1) })); notify("Water logged 💧"); }} aria-label="Add a glass"><Icon name="plus" size={15} /></button>
            </div>
          </div>
          <div className="quick-row">
            <span className="metric-icon violet"><Icon name="moon" size={18} /></span>
            <div className="metric-text"><strong>Sleep</strong><small>{today.sleep ? `${today.sleep} hours` : "Not logged"}</small></div>
            <div className="mini-progress"><div className="violet" style={{ width: `${pct(today.sleep, goals.sleep)}%` }} /></div>
          </div>
          <div className="quick-row">
            <span className="metric-icon mood-icon">{mood ? mood.emoji : <Icon name="smile" size={18} />}</span>
            <div className="metric-text"><strong>Mood</strong><small>{mood ? mood.label : "How do you feel?"}</small></div>
            <div className="mood-mini">{MOODS.map((m) => <button key={m.value} className={today.mood === m.value ? "active" : ""} onClick={() => updateDay((d) => ({ ...d, mood: m.value }))} aria-label={m.label}>{m.emoji}</button>)}</div>
          </div>
          <div className="quick-row">
            <span className="metric-icon green-soft"><Icon name="check" size={18} /></span>
            <div className="metric-text"><strong>Habits</strong><small>{habitsDone} of {state.habits.length} done</small></div>
            <div className="mini-progress"><div className="green" style={{ width: `${pct(habitsDone, state.habits.length)}%` }} /></div>
          </div>
          <div className="quick-actions">
            <button onClick={() => go("Food")}><Icon name="food" size={17} />Food</button>
            <button onClick={() => go("Gym")}><Icon name="dumbbell" size={17} />Workout</button>
            <button onClick={openActivity}><Icon name="activity" size={17} />Cardio</button>
            <button onClick={() => go("Steps")}><Icon name="steps" size={17} />Steps</button>
          </div>
        </div>
      </section>

      <section className="bottom-grid">
        <div className="panel recent-panel">
          <PanelHeading eyebrow="YOUR WEEK" title="Last 7 days">
            <div className="tabs">
              {(["calories", "steps", "minutes"] as Metric[]).map((m) => <button key={m} className={metric === m ? "active" : ""} onClick={() => setMetric(m)}>{m === "calories" ? "Calories" : m === "steps" ? "Steps" : "Active min"}</button>)}
            </div>
          </PanelHeading>
          <div className="chart-summary"><strong>{Math.round(series.reduce((a, b) => a + b, 0) / 7).toLocaleString()} <small>{metric === "calories" ? "kcal" : metric === "steps" ? "steps" : "min"} / day</small></strong><span className="summary-caption">7-day average</span></div>
          <BarChart values={series} labels={week.map((key) => dayLabel(key))} goal={goalFor} color={metric === "calories" ? "orange" : metric === "steps" ? "blue" : "purple"} formatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(v >= 10000 ? 0 : 1)}k` : String(v))} />
        </div>
        <div className="panel goal-panel">
          <PanelHeading eyebrow="SHOWING UP" title="Today's training"><button className="text-link" onClick={openActivity}>Add <Icon name="arrow" size={15} /></button></PanelHeading>
          {today.activities.length ? <div className="activity-list">{today.activities.slice(0, 4).map((activity, index) => <ActivityRow key={activity.id} activity={activity} index={index} onDelete={activity.workoutId ? undefined : () => updateDay((d) => ({ ...d, activities: d.activities.filter((a) => a.id !== activity.id) }))} />)}</div> : <EmptyState icon="dumbbell" title="No training yet" text="Start a gym workout or log cardio." action="Go to gym" onAction={() => go("Gym")} />}
          {today.activities.length > 4 && <div className="list-footnote">And {today.activities.length - 4} more today</div>}
        </div>
      </section>
    </>
  );
}

export function ActivityRow({ activity, index, onDelete }: { activity: Activity; index: number; onDelete?: () => void }) {
  const icon = activity.category === "Strength" ? "dumbbell" : activity.category === "Running" ? "activity" : activity.category === "Walking" ? "steps" : activity.category === "Yoga" ? "heart" : "fire";
  return (
    <div className="activity-row">
      <span className={`activity-type-icon type-${index % 3}`}><Icon name={icon} size={18} /></span>
      <div className="activity-details"><strong>{activity.name}</strong><small>{activity.category} <span>·</span> {activity.time}</small></div>
      <div className="activity-data"><strong>{activity.duration} <small>min</small></strong><span>{activity.calories} kcal</span></div>
      {onDelete && <button className="delete-button" onClick={onDelete} aria-label={`Delete ${activity.name}`}><Icon name="x" size={14} /></button>}
    </div>
  );
}
