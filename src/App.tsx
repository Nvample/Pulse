import { useCallback, useEffect, useMemo, useState } from "react";
import { MET, activityCalories } from "./calc";
import { clockTime, emptyDay, getDay, localDateKey, loadState, saveState, uid } from "./storage";
import { StoreContext, type Store } from "./store";
import type { Activity, AppState, DayLog, View } from "./types";
import { Icon, Modal } from "./ui";
import { useStepCounter } from "./useStepCounter";
import { CaloriesView } from "./views/CaloriesView";
import { FoodView } from "./views/FoodView";
import { GymView } from "./views/GymView";
import { LifeView } from "./views/LifeView";
import { StepsView } from "./views/StepsView";
import { TodayView } from "./views/TodayView";

const NAV: { view: View; icon: string; label: string }[] = [
  { view: "Today", icon: "grid", label: "Today" },
  { view: "Food", icon: "food", label: "Food" },
  { view: "Gym", icon: "dumbbell", label: "Gym" },
  { view: "Steps", icon: "steps", label: "Steps" },
  { view: "Life", icon: "smile", label: "Life" },
  { view: "Calories", icon: "calc", label: "Calories" },
];

const HEADERS: Record<View, { title: [string, string]; subtitle: string }> = {
  Today: { title: ["Find your", "rhythm."], subtitle: "Your calories, steps, training and wellbeing — all in one place." },
  Food: { title: ["Fuel your", "day."], subtitle: "Log meals and watch your calorie budget and macros update live." },
  Gym: { title: ["Lift, log,", "progress."], subtitle: "Start a routine, tick off your sets and every workout is saved." },
  Steps: { title: ["Every step", "counts."], subtitle: "Count steps live with your phone or add them from your watch." },
  Life: { title: ["Care for your", "whole self."], subtitle: "Mood, sleep, water, weight, habits and a daily journal." },
  Calories: { title: ["Know your", "numbers."], subtitle: "Calculate exactly how many calories you need for your goal." },
};

const THEME_KEY = "pulse-theme";
type Theme = "dark" | "light";

function loadTheme(): Theme {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // Ignore storage errors
  }
  return "dark";
}

function greeting() {
  const hour = new Date().getHours();
  return hour < 12 ? "GOOD MORNING" : hour < 18 ? "GOOD AFTERNOON" : "GOOD EVENING";
}

function App() {
  const [state, setState] = useState<AppState>(loadState);
  const [theme, setTheme] = useState<Theme>(loadTheme);
  const [view, setView] = useState<View>(() => (state.activeWorkout ? "Gym" : "Today"));
  const [todayKey, setTodayKey] = useState(localDateKey);
  const [toast, setToast] = useState("");
  const [activityOpen, setActivityOpen] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage errors
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#070b12" : "#f4f7fb");
  }, [theme]);

  useEffect(() => {
    try {
      saveState(state);
    } catch {
      setToast("Could not save your changes in this browser.");
    }
  }, [state]);

  useEffect(() => {
    const timer = window.setInterval(() => setTodayKey(localDateKey()), 60000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [view]);

  const update = useCallback((fn: (s: AppState) => AppState) => setState(fn), []);
  const notify = useCallback((message: string) => setToast(message), []);
  const updateDay = useCallback((fn: (day: DayLog) => DayLog, key?: string) => {
    setState((s) => {
      const dateKey = key ?? localDateKey();
      return { ...s, days: { ...s.days, [dateKey]: fn(s.days[dateKey] ?? emptyDay()) } };
    });
  }, []);

  const handleSteps = useCallback((steps: number) => {
    updateDay((day) => ({ ...day, steps: day.steps + steps }));
  }, [updateDay]);
  const stepCounter = useStepCounter(handleSteps);

  const store: Store = useMemo(() => ({
    state,
    todayKey,
    today: getDay(state, todayKey),
    update,
    updateDay,
    notify,
    go: setView,
    openActivity: () => setActivityOpen(true),
    stepCounter,
  }), [state, todayKey, update, updateDay, notify, stepCounter]);

  const dateLabel = new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(new Date());
  const initial = (state.profile.name.trim()[0] ?? "P").toUpperCase();
  const header = HEADERS[view];

  function saveActivity(activity: Activity) {
    updateDay((day) => ({ ...day, activities: [activity, ...day.activities] }));
    setActivityOpen(false);
    setToast(`${activity.name} logged — ${activity.calories} kcal burned.`);
  }

  return (
    <StoreContext.Provider value={store}>
      <div className="app-shell">
        <aside className="sidebar">
          <button className="brand" onClick={() => setView("Today")} aria-label="Pulse home">
            <span className="brand-mark"><span /></span><span>pulse<span className="brand-period">.</span></span>
          </button>
          <div className="nav-caption">MENU</div>
          <nav className="main-nav" aria-label="Main navigation">
            {NAV.map((item) => (
              <button key={item.view} className={`nav-item ${view === item.view ? "active" : ""}`} onClick={() => setView(item.view)} aria-current={view === item.view ? "page" : undefined}>
                <Icon name={item.icon} />
                <span>{item.label}</span>
                {item.view === "Gym" && state.activeWorkout && <i className="nav-live" aria-label="Workout in progress" />}
                {item.view === "Steps" && stepCounter.active && <i className="nav-live blue" aria-label="Counting steps" />}
              </button>
            ))}
          </nav>
          <div className="sidebar-bottom">
            <div className="sidebar-tip">
              <div className="tip-icon"><Icon name="heart" size={18} /></div>
              <strong>Small steps add up.</strong>
              <p>Consistency beats perfection. Keep showing up for yourself.</p>
            </div>
            <button className="profile-button" onClick={() => setView("Calories")}>
              <div className="avatar">{initial}</div>
              <span className="profile-copy"><strong>{state.profile.name || "Set up your profile"}</strong><small>{state.goals.calories.toLocaleString()} kcal daily goal</small></span>
              <span className="profile-more"><Icon name="chevron" size={16} /></span>
            </button>
          </div>
        </aside>

        <main className="main-content">
          <header className="topbar">
            <div className="breadcrumb"><span>Pulse</span><Icon name="chevron" size={15} /><strong>{view}</strong></div>
            <div className="topbar-actions">
              <span className="today-date"><span className="date-dot" />{dateLabel}</span>
              <button className="theme-toggle" onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))} aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"} title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}>
                <Icon name={theme === "dark" ? "sun" : "moon"} size={16} />
                <span>{theme === "dark" ? "Light" : "Dark"}</span>
              </button>
              <button className="avatar top-avatar" onClick={() => setView("Calories")} aria-label="Profile">{initial}</button>
            </div>
          </header>

          <div className="page-content">
            <section className="welcome-row">
              <div>
                <div className="eyebrow"><span className="sun-icon">✳</span> {greeting()}{state.profile.name ? `, ${state.profile.name.toUpperCase()}` : ""}</div>
                <h1>{header.title[0]} <span>{header.title[1]}</span></h1>
                <p className="page-subtitle">{header.subtitle}</p>
              </div>
              {view !== "Gym" && view !== "Calories" && <button className="primary-button" onClick={() => setActivityOpen(true)}><Icon name="plus" size={18} /> Log activity</button>}
            </section>

            {view === "Today" && <TodayView />}
            {view === "Food" && <FoodView />}
            {view === "Gym" && <GymView />}
            {view === "Steps" && <StepsView />}
            {view === "Life" && <LifeView />}
            {view === "Calories" && <CaloriesView />}
            <footer className="footer-note"><span>♥</span> Built for your wellbeing, one day at a time <span className="footer-separator">·</span> Pulse is not medical advice.</footer>
          </div>
        </main>

        {activityOpen && <ActivityModal weight={state.profile.weight} onClose={() => setActivityOpen(false)} onSave={saveActivity} onInvalid={setToast} />}
        {toast && <div className="toast" role="status"><span>✓</span>{toast}</div>}
      </div>
    </StoreContext.Provider>
  );
}

function ActivityModal({ onClose, onSave, onInvalid, weight }: { onClose: () => void; onSave: (activity: Activity) => void; onInvalid: (message: string) => void; weight: number }) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Walking");
  const [duration, setDuration] = useState("30");
  const minutes = Number(duration);
  const estimate = Number.isFinite(minutes) && minutes > 0 ? activityCalories(category, minutes, weight) : 0;

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!Number.isFinite(minutes) || minutes < 1 || minutes > 600) {
      onInvalid("Enter a duration between 1 and 600 minutes.");
      return;
    }
    onSave({ id: uid(), name: name.trim() || category, category, duration: Math.round(minutes), calories: estimate, time: clockTime() });
  }

  return (
    <Modal eyebrow="MAKE IT COUNT" title="Log an activity" onClose={onClose}>
      <form onSubmit={submit}>
        <label>Activity name<input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder={`e.g. Evening ${category.toLowerCase()}`} maxLength={50} /></label>
        <div className="form-grid">
          <label>Type<select value={category} onChange={(e) => setCategory(e.target.value)}>{Object.keys(MET).map((key) => <option key={key}>{key}</option>)}</select></label>
          <label>Duration (min)<input type="number" min="1" max="600" value={duration} onChange={(e) => setDuration(e.target.value)} /></label>
        </div>
        <div className="burn-result"><Icon name="fire" size={20} /><div><strong>≈ {estimate.toLocaleString()} kcal</strong><span>Estimated for your weight ({weight} kg)</span></div></div>
        <button className="primary-button modal-submit" type="submit"><Icon name="plus" size={17} /> Save activity</button>
      </form>
    </Modal>
  );
}

export default App;
