import { useEffect, useMemo, useState } from "react";
import { activityCalories, estimate1RM, exerciseVolume, workoutVolume } from "../calc";
import { EXERCISES } from "../data";
import { clockTime, dayLabel, emptyDay, lastNDays, uid } from "../storage";
import { useStore } from "../store";
import type { ActiveWorkout, AppState, Template, Workout, WorkoutExercise, WorkoutSet } from "../types";
import { EmptyState, Icon, Modal, PanelHeading, StatCard } from "../ui";

const REST_SECONDS = 90;

function formatDuration(totalSeconds: number) {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}` : `${m}:${String(s).padStart(2, "0")}`;
}

function newSet(reps = 10, weight = 0): WorkoutSet {
  return { id: uid(), reps, weight, done: false };
}

function fromTemplate(template: Template): ActiveWorkout {
  return {
    name: template.name,
    startedAt: Date.now(),
    notes: "",
    exercises: template.exercises.map((ex) => ({ id: uid(), name: ex.name, sets: Array.from({ length: ex.sets }, () => newSet(ex.reps, ex.weight)) })),
  };
}

function toTemplate(name: string, exercises: WorkoutExercise[]): Template {
  return {
    id: uid(),
    name,
    exercises: exercises.map((ex) => {
      const last = ex.sets[ex.sets.length - 1];
      return { name: ex.name, sets: Math.max(1, ex.sets.length), reps: last?.reps ?? 10, weight: last?.weight ?? 0 };
    }),
  };
}

function lastPerformance(workouts: Workout[], name: string) {
  for (const workout of workouts) {
    const match = workout.exercises.find((ex) => ex.name === name);
    if (match) return match.sets.filter((set) => set.done);
  }
  return [];
}

function personalRecords(workouts: Workout[]) {
  const records = new Map<string, { weight: number; reps: number; e1rm: number; date: string }>();
  for (const workout of workouts) {
    for (const exercise of workout.exercises) {
      for (const set of exercise.sets) {
        if (!set.done || set.weight <= 0) continue;
        const e1rm = estimate1RM(set.weight, set.reps);
        const current = records.get(exercise.name);
        if (!current || e1rm > current.e1rm) records.set(exercise.name, { weight: set.weight, reps: set.reps, e1rm, date: workout.date });
      }
    }
  }
  return [...records.entries()].sort((a, b) => b[1].e1rm - a[1].e1rm);
}

export function GymView() {
  const { state } = useStore();
  return state.activeWorkout ? <ActiveWorkoutView workout={state.activeWorkout} /> : <GymHome />;
}

function GymHome() {
  const { state, update, notify, openActivity } = useStore();
  const [expanded, setExpanded] = useState<string | null>(null);
  const week = lastNDays(7);
  const weekWorkouts = state.workouts.filter((w) => week.includes(w.date));
  const weekVolume = weekWorkouts.reduce((sum, w) => sum + workoutVolume(w.exercises), 0);
  const records = useMemo(() => personalRecords(state.workouts), [state.workouts]);
  const trainedDays = new Set(state.workouts.map((w) => w.date));
  let streakWeeks = 0;
  for (let i = 0; i < 52; i += 1) {
    const days = lastNDays(7, lastNDays(1 + i * 7)[0]);
    if (days.some((d) => trainedDays.has(d))) streakWeeks += 1;
    else break;
  }

  function start(active: ActiveWorkout) {
    update((s) => ({ ...s, activeWorkout: active }));
    notify("Workout started. Let's go!");
  }

  function deleteTemplate(id: string) {
    if (!window.confirm("Delete this routine?")) return;
    update((s) => ({ ...s, templates: s.templates.filter((t) => t.id !== id) }));
  }

  function deleteWorkout(workout: Workout) {
    if (!window.confirm(`Delete "${workout.name}" from ${dayLabel(workout.date, "long")}?`)) return;
    update((s) => {
      const day = s.days[workout.date];
      const days = day ? { ...s.days, [workout.date]: { ...day, activities: day.activities.filter((a) => a.workoutId !== workout.id) } } : s.days;
      return { ...s, days, workouts: s.workouts.filter((w) => w.id !== workout.id) };
    });
    notify("Workout deleted.");
  }

  function saveAsTemplate(workout: Workout) {
    const name = window.prompt("Name this routine", workout.name);
    if (!name?.trim()) return;
    update((s) => ({ ...s, templates: [...s.templates, toTemplate(name.trim(), workout.exercises)] }));
    notify("Routine saved.");
  }

  return (
    <section className="view-section">
      <div className="stats-grid compact-stats">
        <StatCard icon="dumbbell" label="Workouts this week" value={weekWorkouts.length} unit="sessions" foot="Last 7 days" tone="green" />
        <StatCard icon="zap" label="Weekly volume" value={Math.round(weekVolume).toLocaleString()} unit="kg" foot="Weight × reps lifted" tone="purple" />
        <StatCard icon="repeat" label="Training streak" value={streakWeeks} unit={streakWeeks === 1 ? "week" : "weeks"} foot="Weeks with a workout" tone="blue" />
        <StatCard icon="trophy" label="Total workouts" value={state.workouts.length} unit="saved" foot={`${records.length} exercise records`} tone="orange" />
      </div>

      <div className="panel">
        <PanelHeading eyebrow="START TRAINING" title="Choose a routine">
          <div className="row-actions tight">
            <button className="secondary-button" onClick={openActivity}><Icon name="activity" size={15} /> Log cardio</button>
            <button className="primary-button small-button" onClick={() => start({ name: "My workout", startedAt: Date.now(), exercises: [], notes: "" })}><Icon name="play" size={14} /> Empty workout</button>
          </div>
        </PanelHeading>
        <div className="template-grid">
          {state.templates.map((template) => (
            <div className="template-card" key={template.id}>
              <div className="template-top"><strong>{template.name}</strong><button className="delete-button" onClick={() => deleteTemplate(template.id)} aria-label={`Delete ${template.name}`}><Icon name="trash" size={14} /></button></div>
              <p>{template.exercises.map((ex) => ex.name).join(" · ")}</p>
              <div className="template-foot"><span>{template.exercises.length} exercises</span><button className="text-link" onClick={() => start(fromTemplate(template))}>Start <Icon name="arrow" size={14} /></button></div>
            </div>
          ))}
          {!state.templates.length && <p className="muted-text">No routines yet. Finish a workout and save it as a routine.</p>}
        </div>
      </div>

      <div className="two-col wide-left">
        <div className="panel">
          <PanelHeading eyebrow="YOUR TRAINING LOG" title="Workout history" />
          {state.workouts.length ? (
            <div className="workout-history">
              {state.workouts.slice(0, 30).map((workout) => {
                const open = expanded === workout.id;
                const sets = workout.exercises.reduce((n, ex) => n + ex.sets.filter((s) => s.done).length, 0);
                return (
                  <div className={`history-item ${open ? "open" : ""}`} key={workout.id}>
                    <button className="history-head" onClick={() => setExpanded(open ? null : workout.id)}>
                      <span className="activity-type-icon"><Icon name="dumbbell" size={18} /></span>
                      <span className="activity-details"><strong>{workout.name}</strong><small>{dayLabel(workout.date, "long")} · {workout.duration} min · {sets} sets</small></span>
                      <span className="activity-data"><strong>{Math.round(workoutVolume(workout.exercises)).toLocaleString()} <small>kg</small></strong><span>{workout.calories} kcal</span></span>
                      <span className="row-chevron"><Icon name="chevron" size={17} /></span>
                    </button>
                    {open && (
                      <div className="history-body">
                        {workout.exercises.map((ex) => (
                          <div className="history-exercise" key={ex.id}>
                            <strong>{ex.name}</strong>
                            <span>{ex.sets.filter((s) => s.done).map((s) => (s.weight ? `${s.weight}kg×${s.reps}` : `${s.reps} reps`)).join(", ")}</span>
                          </div>
                        ))}
                        {workout.notes && <p className="history-notes">“{workout.notes}”</p>}
                        <div className="row-actions">
                          <button className="secondary-button" onClick={() => start({ name: workout.name, startedAt: Date.now(), notes: "", exercises: workout.exercises.map((ex) => ({ id: uid(), name: ex.name, sets: ex.sets.map((s) => ({ ...s, id: uid(), done: false })) })) })}><Icon name="repeat" size={14} /> Repeat</button>
                          <button className="secondary-button" onClick={() => saveAsTemplate(workout)}><Icon name="copy" size={14} /> Save as routine</button>
                          <button className="danger-button" onClick={() => deleteWorkout(workout)}><Icon name="trash" size={14} /> Delete</button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : <EmptyState icon="dumbbell" title="No workouts saved yet" text="Start a routine above — every set you finish is saved here." />}
        </div>
        <div className="panel">
          <PanelHeading eyebrow="PERSONAL BESTS" title="Strength records"><span className="goal-icon"><Icon name="trophy" size={17} /></span></PanelHeading>
          {records.length ? (
            <ul className="pr-list">
              {records.slice(0, 10).map(([name, record]) => (
                <li key={name}><div><strong>{name}</strong><small>{record.weight} kg × {record.reps} · {dayLabel(record.date, "long")}</small></div><span>{Math.round(record.e1rm)}<small> kg 1RM</small></span></li>
              ))}
            </ul>
          ) : <EmptyState icon="trophy" title="Records appear here" text="Complete weighted sets to track your estimated one-rep max." />}
        </div>
      </div>
    </section>
  );
}

function ActiveWorkoutView({ workout }: { workout: ActiveWorkout }) {
  const { state, update, notify, todayKey } = useStore();
  const [now, setNow] = useState(Date.now());
  const [restEndsAt, setRestEndsAt] = useState<number | null>(null);
  const [picker, setPicker] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (restEndsAt && now >= restEndsAt) {
      setRestEndsAt(null);
      if ("vibrate" in navigator) navigator.vibrate?.(300);
      notify("Rest over — next set!");
    }
  }, [now, restEndsAt, notify]);

  const elapsed = Math.max(0, Math.floor((now - workout.startedAt) / 1000));
  const doneSets = workout.exercises.reduce((n, ex) => n + ex.sets.filter((s) => s.done).length, 0);
  const totalSets = workout.exercises.reduce((n, ex) => n + ex.sets.length, 0);

  function edit(fn: (w: ActiveWorkout) => ActiveWorkout) {
    update((s) => (s.activeWorkout ? { ...s, activeWorkout: fn(s.activeWorkout) } : s));
  }

  function editExercise(id: string, fn: (ex: WorkoutExercise) => WorkoutExercise) {
    edit((w) => ({ ...w, exercises: w.exercises.map((ex) => (ex.id === id ? fn(ex) : ex)) }));
  }

  function editSet(exerciseId: string, setId: string, patch: Partial<WorkoutSet>) {
    editExercise(exerciseId, (ex) => ({ ...ex, sets: ex.sets.map((s) => (s.id === setId ? { ...s, ...patch } : s)) }));
  }

  function toggleSet(exerciseId: string, set: WorkoutSet) {
    editSet(exerciseId, set.id, { done: !set.done });
    if (!set.done) setRestEndsAt(Date.now() + REST_SECONDS * 1000);
  }

  function addExercise(name: string) {
    const previous = lastPerformance(state.workouts, name);
    const sets = previous.length ? previous.map((s) => newSet(s.reps, s.weight)) : [newSet(), newSet(), newSet()];
    edit((w) => ({ ...w, exercises: [...w.exercises, { id: uid(), name, sets }] }));
    setPicker(false);
  }

  function finish() {
    const exercises = workout.exercises.map((ex) => ({ ...ex, sets: ex.sets.filter((s) => s.done) })).filter((ex) => ex.sets.length);
    if (!exercises.length) {
      if (window.confirm("No sets are ticked as done. Discard this workout?")) update((s) => ({ ...s, activeWorkout: null }));
      return;
    }
    const duration = Math.max(1, Math.round((Date.now() - workout.startedAt) / 60000));
    const calories = activityCalories("Strength", duration, state.profile.weight);
    const saved: Workout = { id: uid(), name: workout.name.trim() || "Workout", date: todayKey, startedAt: workout.startedAt, duration, exercises, notes: workout.notes.trim(), calories };
    update((s: AppState) => {
      const day = s.days[todayKey] ?? emptyDay();
      const activity = { id: uid(), name: saved.name, category: "Strength", duration, calories, time: clockTime(new Date(workout.startedAt)), workoutId: saved.id };
      return { ...s, activeWorkout: null, workouts: [saved, ...s.workouts], days: { ...s.days, [todayKey]: { ...day, activities: [activity, ...day.activities] } } };
    });
    notify(`Workout saved — ${Math.round(workoutVolume(exercises)).toLocaleString()} kg lifted!`);
  }

  function cancel() {
    if (window.confirm("Discard this workout? Your sets won't be saved.")) update((s) => ({ ...s, activeWorkout: null }));
  }

  function saveRoutine() {
    const name = window.prompt("Name this routine", workout.name);
    if (!name?.trim()) return;
    update((s) => ({ ...s, templates: [...s.templates, toTemplate(name.trim(), workout.exercises)] }));
    notify("Routine saved for next time.");
  }

  return (
    <section className="view-section">
      <div className="panel workout-bar">
        <div className="workout-title">
          <span className="live-dot" />
          <input value={workout.name} maxLength={40} onChange={(e) => edit((w) => ({ ...w, name: e.target.value }))} aria-label="Workout name" />
        </div>
        <div className="workout-meta">
          <div><span>Time</span><strong>{formatDuration(elapsed)}</strong></div>
          <div><span>Sets</span><strong>{doneSets}/{totalSets}</strong></div>
          <div><span>Volume</span><strong>{Math.round(workoutVolume(workout.exercises)).toLocaleString()} kg</strong></div>
        </div>
        <div className="row-actions tight">
          <button className="danger-button" onClick={cancel}>Discard</button>
          <button className="primary-button small-button" onClick={finish}><Icon name="check" size={15} /> Finish</button>
        </div>
      </div>

      {restEndsAt && (
        <div className="rest-timer">
          <Icon name="clock" size={18} />
          <span>Rest</span>
          <strong>{formatDuration(Math.max(0, Math.ceil((restEndsAt - now) / 1000)))}</strong>
          <button onClick={() => setRestEndsAt((t) => (t ? t + 30000 : t))}>+30s</button>
          <button onClick={() => setRestEndsAt(null)}>Skip</button>
        </div>
      )}

      {workout.exercises.map((exercise) => {
        const previous = lastPerformance(state.workouts, exercise.name);
        return (
          <div className="panel exercise-card" key={exercise.id}>
            <div className="exercise-head">
              <div><strong>{exercise.name}</strong><small>{Math.round(exerciseVolume(exercise)).toLocaleString()} kg volume</small></div>
              <button className="delete-button" onClick={() => edit((w) => ({ ...w, exercises: w.exercises.filter((ex) => ex.id !== exercise.id) }))} aria-label={`Remove ${exercise.name}`}><Icon name="trash" size={15} /></button>
            </div>
            <div className="set-table">
              <div className="set-row set-header"><span>Set</span><span>Previous</span><span>kg</span><span>Reps</span><span /><span /></div>
              {exercise.sets.map((set, index) => (
                <div className={`set-row ${set.done ? "done" : ""}`} key={set.id}>
                  <span className="set-number">{index + 1}</span>
                  <span className="set-prev">{previous[index] ? `${previous[index].weight}kg × ${previous[index].reps}` : "—"}</span>
                  <input type="number" inputMode="decimal" min={0} max={1000} step={0.5} value={set.weight || ""} placeholder="0" onChange={(e) => editSet(exercise.id, set.id, { weight: Math.max(0, Number(e.target.value)) })} aria-label={`Set ${index + 1} weight`} />
                  <input type="number" inputMode="numeric" min={0} max={500} value={set.reps || ""} placeholder="0" onChange={(e) => editSet(exercise.id, set.id, { reps: Math.max(0, Math.round(Number(e.target.value))) })} aria-label={`Set ${index + 1} reps`} />
                  <button className={`set-check ${set.done ? "checked" : ""}`} onClick={() => toggleSet(exercise.id, set)} aria-label={set.done ? "Mark set not done" : "Mark set done"}><Icon name="check" size={16} /></button>
                  <button className="delete-button" onClick={() => editExercise(exercise.id, (ex) => ({ ...ex, sets: ex.sets.filter((s) => s.id !== set.id) }))} aria-label="Remove set"><Icon name="x" size={13} /></button>
                </div>
              ))}
            </div>
            <button className="water-button" onClick={() => editExercise(exercise.id, (ex) => { const last = ex.sets[ex.sets.length - 1]; return { ...ex, sets: [...ex.sets, newSet(last?.reps ?? 10, last?.weight ?? 0)] }; })}><Icon name="plus" size={15} /> Add set</button>
          </div>
        );
      })}

      {!workout.exercises.length && <div className="panel"><EmptyState icon="dumbbell" title="Add your first exercise" text="Pick from the library or type your own." action="Add exercise" onAction={() => setPicker(true)} /></div>}

      <div className="workout-footer">
        <button className="primary-button" onClick={() => setPicker(true)}><Icon name="plus" size={16} /> Add exercise</button>
        <button className="secondary-button" onClick={saveRoutine}><Icon name="copy" size={14} /> Save as routine</button>
      </div>

      <div className="panel notes-panel">
        <label>Workout notes<textarea value={workout.notes} maxLength={500} placeholder="How did it feel? Any pain, PRs or reminders for next time…" onChange={(e) => edit((w) => ({ ...w, notes: e.target.value }))} /></label>
      </div>

      {picker && <ExercisePicker onPick={addExercise} onClose={() => setPicker(false)} />}
    </section>
  );
}

function ExercisePicker({ onPick, onClose }: { onPick: (name: string) => void; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const groups = Object.entries(EXERCISES)
    .map(([group, names]) => [group, names.filter((name) => name.toLowerCase().includes(q))] as const)
    .filter(([, names]) => names.length);
  return (
    <Modal eyebrow="EXERCISE LIBRARY" title="Add an exercise" onClose={onClose} wide>
      <div className="search-box"><Icon name="search" size={17} /><input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search or type a new exercise" /></div>
      {q && <button className="custom-exercise" onClick={() => onPick(query.trim())}><Icon name="plus" size={15} /> Add “{query.trim()}” as a custom exercise</button>}
      <div className="exercise-groups">
        {groups.map(([group, names]) => (
          <div key={group}>
            <div className="eyebrow">{group.toUpperCase()}</div>
            <div className="chip-list">{names.map((name) => <button key={name} className="chip" onClick={() => onPick(name)}>{name}</button>)}</div>
          </div>
        ))}
      </div>
    </Modal>
  );
}
