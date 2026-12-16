import { useRef, useState } from "react";
import { ACTIVITY_LEVELS, GOAL_LABELS, MET, activityCalories, bmi, bmiCategory, bmr, calorieTarget, macroTargets, tdee } from "../calc";
import { createDefaultState, isValidState, localDateKey, saveState } from "../storage";
import { useStore } from "../store";
import type { ActivityLevel, GoalType, Goals, Profile, Sex } from "../types";
import { Icon, PanelHeading } from "../ui";

export function CaloriesView() {
  const { state, update, notify } = useStore();
  const [profile, setProfile] = useState<Profile>(state.profile);
  const [goals, setGoals] = useState<Goals>(state.goals);
  const [exercise, setExercise] = useState({ category: "Running", minutes: 30 });
  const fileInput = useRef<HTMLInputElement>(null);

  const valid = profile.age >= 13 && profile.age <= 100 && profile.height >= 100 && profile.height <= 250 && profile.weight >= 30 && profile.weight <= 300;
  const base = valid ? bmr(profile) : 0;
  const maintenance = valid ? tdee(profile) : 0;
  const target = valid ? calorieTarget(profile) : 0;
  const macros = macroTargets(target, profile.weight, profile.goal);
  const bmiValue = valid ? bmi(profile) : 0;
  const bmiInfo = bmiCategory(bmiValue);

  function setField<K extends keyof Profile>(key: K, value: Profile[K]) {
    setProfile((current) => ({ ...current, [key]: value }));
  }

  function applyPlan() {
    if (!valid) {
      notify("Check your age, height and weight first.");
      return;
    }
    const nextGoals = { ...goals, calories: target, ...macros };
    setGoals(nextGoals);
    update((s) => ({ ...s, profile, goals: nextGoals }));
    notify(`Daily target set to ${target.toLocaleString()} kcal.`);
  }

  function saveGoals() {
    update((s) => ({ ...s, profile, goals }));
    notify("Goals saved.");
  }

  function exportData() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `pulse-backup-${localDateKey()}.json`;
    link.click();
    URL.revokeObjectURL(url);
    notify("Backup downloaded.");
  }

  function importData(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!isValidState(parsed)) throw new Error("invalid");
        const merged = { ...createDefaultState(), ...parsed };
        saveState(merged);
        update(() => merged);
        setProfile(merged.profile);
        setGoals(merged.goals);
        notify("Backup restored.");
      } catch {
        notify("That file isn't a valid Pulse backup.");
      }
    };
    reader.readAsText(file);
  }

  function resetAll() {
    if (!window.confirm("Delete ALL your Pulse data on this device? This can't be undone.")) return;
    const fresh = createDefaultState();
    update(() => fresh);
    setProfile(fresh.profile);
    setGoals(fresh.goals);
    notify("All data cleared.");
  }

  const goalOptions: { goal: GoalType; pace: number; label: string }[] = [
    { goal: "lose", pace: 1, label: "Lose 1 kg / week" },
    { goal: "lose", pace: 0.5, label: "Lose 0.5 kg / week" },
    { goal: "lose", pace: 0.25, label: "Lose 0.25 kg / week" },
    { goal: "maintain", pace: 0, label: "Maintain weight" },
    { goal: "gain", pace: 0.25, label: "Gain 0.25 kg / week" },
    { goal: "gain", pace: 0.5, label: "Gain 0.5 kg / week" },
  ];

  return (
    <section className="view-section">
      <div className="two-col">
        <div className="panel form-panel">
          <PanelHeading eyebrow="ABOUT YOU" title="Your body profile"><span className="goal-icon"><Icon name="user" size={17} /></span></PanelHeading>
          <div className="form-stack">
            <label>Name<input value={profile.name} maxLength={40} placeholder="Your name" onChange={(e) => setField("name", e.target.value)} /></label>
            <div className="segmented" role="radiogroup" aria-label="Sex">
              {(["male", "female"] as Sex[]).map((sex) => <button key={sex} type="button" className={profile.sex === sex ? "active" : ""} onClick={() => setField("sex", sex)}>{sex === "male" ? "Male" : "Female"}</button>)}
            </div>
            <div className="form-grid three">
              <label>Age<input type="number" min={13} max={100} value={profile.age || ""} onChange={(e) => setField("age", Number(e.target.value))} /></label>
              <label>Height (cm)<input type="number" min={100} max={250} value={profile.height || ""} onChange={(e) => setField("height", Number(e.target.value))} /></label>
              <label>Weight (kg)<input type="number" min={30} max={300} step={0.1} value={profile.weight || ""} onChange={(e) => setField("weight", Number(e.target.value))} /></label>
            </div>
            <label>Activity level
              <select value={profile.activityLevel} onChange={(e) => setField("activityLevel", e.target.value as ActivityLevel)}>
                {(Object.keys(ACTIVITY_LEVELS) as ActivityLevel[]).map((level) => <option key={level} value={level}>{ACTIVITY_LEVELS[level].label} — {ACTIVITY_LEVELS[level].hint}</option>)}
              </select>
            </label>
            <label>Goal
              <select value={`${profile.goal}:${profile.pace}`} onChange={(e) => { const [goal, pace] = e.target.value.split(":"); setProfile((p) => ({ ...p, goal: goal as GoalType, pace: Number(pace) })); }}>
                {goalOptions.map((option) => <option key={option.label} value={`${option.goal}:${option.pace}`}>{option.label}</option>)}
              </select>
            </label>
          </div>
          {!valid && <p className="form-error">Enter an age of 13–100, height of 100–250 cm and weight of 30–300 kg.</p>}
        </div>

        <div className="panel calc-results">
          <PanelHeading eyebrow="YOUR NUMBERS" title="Daily calorie needs"><span className="goal-icon"><Icon name="calc" size={17} /></span></PanelHeading>
          <div className="target-hero">
            <span>Recommended daily intake</span>
            <strong>{target.toLocaleString()}<small> kcal</small></strong>
            <em>{GOAL_LABELS[profile.goal]}{profile.goal !== "maintain" ? ` · ${profile.pace} kg/week` : ""}</em>
          </div>
          <div className="result-grid">
            <div><span>BMR</span><strong>{base.toLocaleString()}</strong><small>kcal at rest</small></div>
            <div><span>Maintenance</span><strong>{maintenance.toLocaleString()}</strong><small>kcal / day</small></div>
            <div><span>BMI</span><strong>{bmiValue ? bmiValue.toFixed(1) : "—"}</strong><small className={`tone-${bmiInfo.tone}`}>{bmiValue ? bmiInfo.label : ""}</small></div>
          </div>
          <div className="macro-split">
            <div className="macro protein"><span>Protein</span><strong>{macros.protein} g</strong></div>
            <div className="macro carbs"><span>Carbs</span><strong>{macros.carbs} g</strong></div>
            <div className="macro fat"><span>Fat</span><strong>{macros.fat} g</strong></div>
          </div>
          <button className="primary-button full" onClick={applyPlan}><Icon name="check" size={17} /> Use this as my daily goal</button>
          <p className="form-hint center">Calculated with the Mifflin–St Jeor formula. A guide, not medical advice.</p>
        </div>
      </div>

      <div className="two-col">
        <div className="panel">
          <PanelHeading eyebrow="COMPARE" title="Calories by goal" />
          <div className="goal-table">
            {goalOptions.map((option) => {
              const kcal = valid ? calorieTarget(profile, option.goal, option.pace) : 0;
              const selected = option.goal === profile.goal && (option.goal === "maintain" || option.pace === profile.pace);
              return <button type="button" key={option.label} className={selected ? "active" : ""} onClick={() => setProfile((p) => ({ ...p, goal: option.goal, pace: option.pace }))}><span>{option.label}</span><strong>{kcal.toLocaleString()} kcal</strong></button>;
            })}
          </div>
        </div>
        <div className="panel">
          <PanelHeading eyebrow="BURN ESTIMATE" title="Exercise calorie calculator" />
          <div className="form-stack">
            <div className="form-grid">
              <label>Activity<select value={exercise.category} onChange={(e) => setExercise((x) => ({ ...x, category: e.target.value }))}>{Object.keys(MET).map((key) => <option key={key}>{key}</option>)}</select></label>
              <label>Minutes<input type="number" min={1} max={600} value={exercise.minutes || ""} onChange={(e) => setExercise((x) => ({ ...x, minutes: Number(e.target.value) }))} /></label>
            </div>
          </div>
          <div className="burn-result"><Icon name="fire" size={22} /><div><strong>{activityCalories(exercise.category, exercise.minutes, profile.weight).toLocaleString()} kcal</strong><span>for {exercise.minutes || 0} min of {exercise.category.toLowerCase()} at {profile.weight} kg</span></div></div>
        </div>
      </div>

      <div className="panel">
        <PanelHeading eyebrow="MAKE THEM YOURS" title="Daily goals"><button className="primary-button small-button" onClick={saveGoals}><Icon name="check" size={15} /> Save goals</button></PanelHeading>
        <div className="goals-form">
          <label>Calories (kcal)<input type="number" min={800} max={8000} value={goals.calories || ""} onChange={(e) => setGoals((g) => ({ ...g, calories: Number(e.target.value) }))} /></label>
          <label>Protein (g)<input type="number" min={0} max={500} value={goals.protein || ""} onChange={(e) => setGoals((g) => ({ ...g, protein: Number(e.target.value) }))} /></label>
          <label>Carbs (g)<input type="number" min={0} max={1000} value={goals.carbs || ""} onChange={(e) => setGoals((g) => ({ ...g, carbs: Number(e.target.value) }))} /></label>
          <label>Fat (g)<input type="number" min={0} max={400} value={goals.fat || ""} onChange={(e) => setGoals((g) => ({ ...g, fat: Number(e.target.value) }))} /></label>
          <label>Steps<input type="number" min={1000} max={50000} step={500} value={goals.steps || ""} onChange={(e) => setGoals((g) => ({ ...g, steps: Number(e.target.value) }))} /></label>
          <label>Water (glasses)<input type="number" min={1} max={20} value={goals.water || ""} onChange={(e) => setGoals((g) => ({ ...g, water: Number(e.target.value) }))} /></label>
          <label>Active minutes<input type="number" min={5} max={300} value={goals.activeMinutes || ""} onChange={(e) => setGoals((g) => ({ ...g, activeMinutes: Number(e.target.value) }))} /></label>
          <label>Sleep (hours)<input type="number" min={4} max={12} step={0.5} value={goals.sleep || ""} onChange={(e) => setGoals((g) => ({ ...g, sleep: Number(e.target.value) }))} /></label>
        </div>
      </div>

      <div className="panel data-panel">
        <div><strong>Your data</strong><p>Everything is stored privately in this browser. Download a backup to move it to another device.</p></div>
        <div className="data-actions">
          <button className="secondary-button" onClick={exportData}><Icon name="download" size={15} /> Export backup</button>
          <button className="secondary-button" onClick={() => fileInput.current?.click()}><Icon name="upload" size={15} /> Import backup</button>
          <button className="danger-button" onClick={resetAll}><Icon name="trash" size={15} /> Reset all</button>
          <input ref={fileInput} type="file" accept="application/json" hidden onChange={(e) => { const file = e.target.files?.[0]; if (file) importData(file); e.target.value = ""; }} />
        </div>
      </div>
    </section>
  );
}
