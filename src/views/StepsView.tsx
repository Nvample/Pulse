import { useState } from "react";
import { stepsCalories, stepsDistanceKm } from "../calc";
import { dayLabel, getDay, lastNDays } from "../storage";
import { pct, useStore } from "../store";
import { BarChart, Icon, PanelHeading, Ring } from "../ui";

export function StepsView() {
  const { state, today, updateDay, notify, stepCounter } = useStore();
  const [manual, setManual] = useState("");
  const goal = state.goals.steps;
  const steps = today.steps;
  const week = lastNDays(7);
  const weekSteps = week.map((key) => getDay(state, key).steps);
  const month = lastNDays(30).map((key) => getDay(state, key).steps);
  const trackedMonth = month.filter((value) => value > 0);
  const average = trackedMonth.length ? Math.round(trackedMonth.reduce((a, b) => a + b, 0) / trackedMonth.length) : 0;
  const best = Math.max(0, ...month);
  const goalDays = weekSteps.filter((value) => value >= goal).length;

  function addSteps(amount: number) {
    updateDay((day) => ({ ...day, steps: Math.max(0, Math.min(150000, day.steps + amount)) }));
    notify(`${amount > 0 ? "+" : ""}${amount.toLocaleString()} steps`);
  }

  function setExact(event: React.FormEvent) {
    event.preventDefault();
    const value = Number(manual);
    if (!Number.isInteger(value) || value < 0 || value > 150000) {
      notify("Enter a whole number between 0 and 150,000.");
      return;
    }
    updateDay((day) => ({ ...day, steps: value }));
    setManual("");
    notify("Step count updated.");
  }

  const statusText = {
    idle: "Tap start and keep this page open with your phone in your pocket or hand.",
    listening: "Counting… keep the screen on and this page open.",
    "no-sensor": "No motion sensor detected. Live counting works on phones — you can still enter steps from your watch or phone's health app.",
    denied: "Motion access was denied. Allow motion & orientation access in your browser settings to count steps.",
  }[stepCounter.status];

  return (
    <section className="view-section">
      <div className="two-col">
        <div className="panel steps-hero">
          <Ring percent={pct(steps, goal)} size={190} stroke={15} color="var(--accent)" track="var(--track-bg)">
            <strong>{steps.toLocaleString()}</strong>
            <span>of {goal.toLocaleString()} steps</span>
          </Ring>
          <div className="steps-facts">
            <div><Icon name="target" size={18} /><strong>{stepsDistanceKm(steps, state.profile.height).toFixed(2)} km</strong><span>distance</span></div>
            <div><Icon name="fire" size={18} /><strong>{stepsCalories(steps, state.profile.weight)} kcal</strong><span>burned walking</span></div>
            <div><Icon name="clock" size={18} /><strong>{Math.round(steps / 110)} min</strong><span>on your feet</span></div>
          </div>
          <p className="muted-text center">{steps >= goal ? "Goal reached — amazing work! 🎉" : `${(goal - steps).toLocaleString()} steps to go — about ${Math.ceil((goal - steps) / 110)} minutes of walking.`}</p>
        </div>

        <div className="steps-side">
          <div className={`panel live-panel ${stepCounter.active ? "live" : ""}`}>
            <PanelHeading eyebrow="LIVE STEP COUNTER" title={stepCounter.active ? "Tracking your steps" : "Count with your phone"}>
              {stepCounter.active && <span className="live-badge"><span className="live-dot" /> LIVE</span>}
            </PanelHeading>
            <p className="muted-text">{statusText}</p>
            {stepCounter.active && <div className="session-steps"><strong>{stepCounter.sessionSteps.toLocaleString()}</strong><span>steps this session</span></div>}
            {stepCounter.active
              ? <button className="danger-button full" onClick={stepCounter.stop}><Icon name="stop" size={15} /> Stop counting</button>
              : <button className="primary-button full" onClick={() => void stepCounter.start()}><Icon name="play" size={15} /> Start counting</button>}
          </div>

          <div className="panel">
            <PanelHeading eyebrow="ADD MANUALLY" title="Update steps" />
            <div className="quick-grid">
              {[500, 1000, 2500, 5000].map((amount) => <button key={amount} className="quick-button" onClick={() => addSteps(amount)}>+{amount.toLocaleString()}</button>)}
            </div>
            <form className="inline-form" onSubmit={setExact}>
              <input type="number" min={0} max={150000} value={manual} onChange={(e) => setManual(e.target.value)} placeholder="Set exact total, e.g. 8450" />
              <button className="primary-button small-button" type="submit">Save</button>
            </form>
          </div>
        </div>
      </div>

      <div className="panel">
        <PanelHeading eyebrow="LAST 7 DAYS" title="Steps this week"><span className="pill">{goalDays}/7 days at goal</span></PanelHeading>
        <div className="chart-summary"><strong>{weekSteps.reduce((a, b) => a + b, 0).toLocaleString()} <small>steps</small></strong><span className="summary-caption">this week</span></div>
        <BarChart values={weekSteps} labels={week.map((key) => dayLabel(key))} goal={goal} color="blue" formatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : String(v))} />
        <div className="mini-stats">
          <div><span>30-day average</span><strong>{average.toLocaleString()}</strong></div>
          <div><span>Best day</span><strong>{best.toLocaleString()}</strong></div>
          <div><span>30-day total</span><strong>{month.reduce((a, b) => a + b, 0).toLocaleString()}</strong></div>
        </div>
      </div>
    </section>
  );
}
