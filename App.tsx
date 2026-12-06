import { useEffect, useMemo, useState } from "react";

type Activity = {
  id: number;
  name: string;
  category: string;
  duration: number;
  calories: number;
  time: string;
};

type DailyActivity = {
  date: string;
  minutes: number;
};

type TrackerData = {
  date: string;
  activityHistory: DailyActivity[];
  water: number;
  sleep: number;
  weight: number;
  steps: number;
  activities: Activity[];
};

type View = "Overview" | "Activity" | "Health" | "Goals";

const STORAGE_KEY = "pulse-tracker-v1";

function localDateKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

const initialData: TrackerData = {
  date: localDateKey(),
  activityHistory: [{ date: localDateKey(), minutes: 56 }],
  water: 5,
  sleep: 7.5,
  weight: 68.4,
  steps: 6842,
  activities: [
    { id: 1, name: "Morning run", category: "Running", duration: 32, calories: 286, time: "8:15 AM" },
    { id: 2, name: "Full body flow", category: "Strength", duration: 24, calories: 164, time: "12:40 PM" },
  ],
};

function readData(): TrackerData {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const restored = { ...initialData, ...JSON.parse(saved) as Partial<TrackerData> };
      if (restored.date !== localDateKey()) {
        return { ...restored, date: localDateKey(), water: 0, steps: 0, activities: [] };
      }
      return restored;
    }
  } catch {
    // Keep the app usable if browser storage is unavailable or malformed.
  }
  return initialData;
}

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true as const };
  const paths: Record<string, React.ReactNode> = {
    grid: <><rect x="3.5" y="3.5" width="7" height="7" rx="2" /><rect x="13.5" y="3.5" width="7" height="7" rx="2" /><rect x="3.5" y="13.5" width="7" height="7" rx="2" /><rect x="13.5" y="13.5" width="7" height="7" rx="2" /></>,
    activity: <><path d="M3 12h4l3-8 4 16 3-8h4" /></>,
    heart: <><path d="M20.8 8.7c0 5.2-8.8 10-8.8 10s-8.8-4.8-8.8-10a4.7 4.7 0 0 1 8.8-2.2 4.7 4.7 0 0 1 8.8 2.2Z" /></>,
    target: <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="1" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    fire: <><path d="M12 22c4.2 0 7-2.9 7-6.7 0-2.5-1.3-4.8-4-7.3.2 2.1-.6 3.2-1.4 3.7C14 7.5 11 4.8 8.2 3 8.8 7.7 5 9.5 5 15.1 5 19 7.7 22 12 22Z" /><path d="M10 17.4c0-1.4.8-2.6 2.4-3.8 0 1.3 1.6 1.8 1.6 3.8a2 2 0 0 1-4 0Z" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    drop: <><path d="M12 3S5.5 10 5.5 14.5a6.5 6.5 0 0 0 13 0C18.5 10 12 3 12 3Z" /><path d="M9 15.5a3 3 0 0 0 3 3" /></>,
    moon: <><path d="M20.5 15.2A8.8 8.8 0 0 1 8.8 3.5 8.9 8.9 0 1 0 20.5 15.2Z" /></>,
    steps: <><path d="M7.5 13.5c1.7 0 3-1.5 3-3.5S9.2 6.5 7.5 6.5 4.5 8 4.5 10s1.3 3.5 3 3.5ZM16.5 20c1.7 0 3-1.5 3-3.5s-1.3-3.5-3-3.5-3 1.5-3 3.5 1.3 3.5 3 3.5Z" /></>,
    chevron: <><path d="m9 18 6-6-6-6" /></>,
    check: <><path d="m5 12 4 4L19 6" /></>,
  };
  return <svg {...common}>{paths[name] ?? paths.grid}</svg>;
}

function App() {
  const [data, setData] = useState<TrackerData>(readData);
  const [view, setView] = useState<View>("Overview");
  const [modalOpen, setModalOpen] = useState(false);
  const [activityName, setActivityName] = useState("");
  const [duration, setDuration] = useState("30");
  const [category, setCategory] = useState("Running");
  const [toast, setToast] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      setToast("Could not save your changes in this browser.");
    }
  }, [data]);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const calories = useMemo(() => data.activities.reduce((sum, item) => sum + item.calories, 0), [data.activities]);
  const activeMinutes = useMemo(() => data.activities.reduce((sum, item) => sum + item.duration, 0), [data.activities]);
  const dateLabel = new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(new Date());

  function addWater() {
    setData((current) => ({ ...current, water: Math.min(current.water + 1, 12) }));
    setToast("Water logged. Nice work!");
  }

  function addActivity(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const minutes = Number(duration);
    if (!activityName.trim() || !Number.isFinite(minutes) || minutes < 1 || minutes > 600) {
      setToast("Add an activity and a duration between 1 and 600 minutes.");
      return;
    }
    const newActivity: Activity = {
      id: Date.now(),
      name: activityName.trim(),
      category,
      duration: minutes,
      calories: Math.round(minutes * (category === "Running" ? 9 : category === "Cycling" ? 7 : 5)),
      time: new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" }).format(new Date()),
    };
    setData((current) => {
      const date = localDateKey();
      const history = current.activityHistory.filter((item) => item.date !== date);
      const todayMinutes = current.activityHistory.find((item) => item.date === date)?.minutes ?? 0;
      return {
        ...current,
        activities: [newActivity, ...current.activities],
        activityHistory: [{ date, minutes: todayMinutes + minutes }, ...history].slice(0, 30),
      };
    });
    setActivityName("");
    setDuration("30");
    setModalOpen(false);
    setToast("Activity added to your day.");
  }

  function updateWeight() {
    const nextWeight = window.prompt("Enter your current weight in kg", String(data.weight));
    if (nextWeight === null) return;
    const value = Number(nextWeight);
    if (!Number.isFinite(value) || value < 20 || value > 400) {
      setToast("Enter a weight between 20 and 400 kg.");
      return;
    }
    setData((current) => ({ ...current, weight: value }));
    setToast("Weight updated.");
  }

  function updateSteps() {
    const nextSteps = window.prompt("Enter your step count for today", String(data.steps));
    if (nextSteps === null) return;
    const value = Number(nextSteps);
    if (!Number.isInteger(value) || value < 0 || value > 100000) {
      setToast("Enter a whole number between 0 and 100,000 steps.");
      return;
    }
    setData((current) => ({ ...current, steps: value }));
    setToast("Step count updated.");
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={() => setView("Overview")} aria-label="Pulse home">
          <span className="brand-mark"><span /></span><span>pulse<span className="brand-period">.</span></span>
        </a>
        <div className="nav-caption">MENU</div>
        <nav className="main-nav" aria-label="Main navigation">
          {(["Overview", "Activity", "Health", "Goals"] as View[]).map((item) => (
            <button key={item} className={`nav-item ${view === item ? "active" : ""}`} onClick={() => setView(item)}>
              <Icon name={{ Overview: "grid", Activity: "activity", Health: "heart", Goals: "target" }[item]} />
              <span>{item}</span>
              {item === "Activity" && <span className="nav-count">{data.activities.length}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <div className="tip-icon"><Icon name="heart" size={18} /></div>
            <strong>Small steps add up.</strong>
            <p>Consistency beats perfection. Keep showing up for yourself.</p>
            <div className="tip-dots"><i /><i /><i /></div>
          </div>
          <button className="profile-button" onClick={() => setToast("Your tracker is private to this browser.")}>
            <div className="avatar">J</div>
            <span className="profile-copy"><strong>Jamie Parker</strong><small>Personal space</small></span>
            <span className="profile-more">···</span>
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><Icon name="chevron" size={15} /><strong>{view}</strong></div>
          <div className="topbar-actions"><span className="today-date"><span className="date-dot" />{dateLabel}</span><button className="avatar top-avatar" aria-label="Jamie Parker profile">J</button></div>
        </header>

        <div className="page-content">
          <section className="welcome-row">
            <div>
              <div className="eyebrow"><span className="sun-icon">✳</span> YOUR DAILY CHECK-IN</div>
              <h1>{view === "Overview" ? <>Find your <span>rhythm.</span></> : view === "Activity" ? <>Keep your <span>momentum.</span></> : view === "Health" ? <>Care for your <span>whole self.</span></> : <>Progress, at your <span>pace.</span></>}</h1>
              <p className="page-subtitle">{view === "Overview" ? "A little progress each day adds up to big results." : view === "Activity" ? "Every move counts. See what you’ve been up to." : view === "Health" ? "The everyday habits that help you feel your best." : "Build goals that fit your life, not the other way around."}</p>
            </div>
            <button className="primary-button" onClick={() => setModalOpen(true)}><Icon name="plus" size={18} /> Log activity</button>
          </section>

          {view === "Overview" && <Overview data={data} calories={calories} activeMinutes={activeMinutes} onWater={addWater} onWeight={updateWeight} onLog={() => setModalOpen(true)} />}
          {view === "Activity" && <ActivityView activities={data.activities} calories={calories} activeMinutes={activeMinutes} onLog={() => setModalOpen(true)} />}
          {view === "Health" && <HealthView data={data} onWater={addWater} onWeight={updateWeight} onSteps={updateSteps} onSleepChange={(sleep) => setData((current) => ({ ...current, sleep }))} />}
          {view === "Goals" && <GoalsView data={data} calories={calories} activeMinutes={activeMinutes} />}
          <footer className="footer-note"><span>♥</span> Built for your wellbeing, one day at a time <span className="footer-separator">·</span> Pulse is not medical advice.</footer>
        </div>
      </main>

      {modalOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setModalOpen(false); }}>
        <form className="activity-modal" onSubmit={addActivity}>
          <div className="modal-heading"><div><div className="eyebrow">MAKE IT COUNT</div><h2>Log an activity</h2></div><button type="button" className="modal-close" onClick={() => setModalOpen(false)} aria-label="Close">×</button></div>
          <label>Activity name<input autoFocus value={activityName} onChange={(event) => setActivityName(event.target.value)} placeholder="e.g. Evening walk" maxLength={50} /></label>
          <div className="form-grid">
            <label>Type<select value={category} onChange={(event) => setCategory(event.target.value)}><option>Running</option><option>Strength</option><option>Walking</option><option>Cycling</option><option>Yoga</option><option>Other</option></select></label>
            <label>Duration (min)<input type="number" min="1" max="600" value={duration} onChange={(event) => setDuration(event.target.value)} /></label>
          </div>
          <p className="form-hint">Estimated calories are a simple guide, not a measurement.</p>
          <button className="primary-button modal-submit" type="submit"><Icon name="plus" size={17} /> Save activity</button>
        </form>
      </div>}
      {toast && <div className="toast" role="status"><span>✓</span>{toast}</div>}
    </div>
  );
}

function Overview({ data, calories, activeMinutes, onWater, onWeight, onLog }: { data: TrackerData; calories: number; activeMinutes: number; onWater: () => void; onWeight: () => void; onLog: () => void }) {
  const waterPercent = Math.min(100, Math.round((data.water / 8) * 100));
  const today = new Date();
  const chartDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    const dateKey = localDateKey(date);
    const minutes = data.activityHistory.find((item) => item.date === dateKey)?.minutes ?? 0;
    return { day: new Intl.DateTimeFormat("en", { weekday: "short" }).format(date), minutes, value: Math.min(100, Math.round(minutes / 120 * 100)), today: index === 6 };
  });
  const weekMinutes = chartDays.reduce((sum, item) => sum + item.minutes, 0);
  return <>
    <section className="stats-grid" aria-label="Today's stats">
      <StatCard icon="fire" label="Active calories" value={calories.toLocaleString()} unit="kcal" trend="Today's burn" tone="orange" chart="calorie" />
      <StatCard icon="clock" label="Active time" value={activeMinutes} unit="min" trend="You're moving well" tone="purple" chart="time" />
      <StatCard icon="steps" label="Steps" value={data.steps.toLocaleString()} unit="steps" trend={`${Math.min(100, Math.round(data.steps / 100))}% of daily goal`} tone="blue" chart="steps" />
      <StatCard icon="heart" label="Move goal" value={`${Math.min(100, Math.round(activeMinutes / 45 * 100))}%`} unit="complete" trend="45 min daily target" tone="green" chart="goal" />
    </section>

    <section className="middle-grid">
      <div className="panel activity-panel">
        <div className="panel-heading"><div><div className="eyebrow">YOUR MOVEMENT</div><h2>Activity this week</h2></div><button className="select-button">This week <span>⌄</span></button></div>
        <div className="chart-summary"><strong>{weekMinutes.toLocaleString()} <small>min</small></strong><span className="summary-caption">in the last 7 days</span></div>
        <div className="bar-chart" role="img" aria-label="Weekly activity minutes chart">
          <div className="chart-y-labels"><span>120</span><span>90</span><span>60</span><span>30</span><span>0</span></div>
          <div className="chart-bars">{chartDays.map((item) => <div className="bar-column" key={item.day}><div className="bar-track"><div className={`bar-fill ${item.today ? "bar-today" : ""}`} style={{ height: `${item.value}%` }} /></div><span className={item.today ? "bar-day today-day" : "bar-day"}>{item.day}</span></div>)}</div>
        </div>
      </div>
      <div className="panel wellness-panel">
        <div className="panel-heading"><div><div className="eyebrow">HOW YOU’RE DOING</div><h2>Daily wellness</h2></div><button className="icon-button" aria-label="More wellness options">···</button></div>
        <WellnessMetric icon="drop" name="Water" value={`${data.water} / 8 glasses`} percent={waterPercent} color="teal" />
        <WellnessMetric icon="moon" name="Sleep" value={`${data.sleep} hrs`} percent={Math.min(100, Math.round(data.sleep / 8 * 100))} color="violet" />
        <div className="weight-row"><span className="metric-icon weight-icon"><span>↕</span></span><div className="metric-text"><strong>Weight</strong><small>Last check-in</small></div><div className="metric-right"><strong>{data.weight.toFixed(1)} <small>kg</small></strong><button className="inline-edit" onClick={onWeight}>Update</button></div></div>
        <button className="water-button" onClick={onWater}><Icon name="plus" size={16} /> Log a glass of water</button>
      </div>
    </section>

    <section className="bottom-grid">
      <div className="panel recent-panel">
        <div className="panel-heading"><div><div className="eyebrow">SHOWING UP</div><h2>Today's activity</h2></div><button className="text-link" onClick={onLog}>Add new <Icon name="arrow" size={15} /></button></div>
        {data.activities.length ? <div className="activity-list">{data.activities.slice(0, 3).map((activity, index) => <ActivityRow key={activity.id} activity={activity} index={index} />)}</div> : <EmptyState onLog={onLog} />}
        {data.activities.length > 3 && <div className="list-footnote">And {data.activities.length - 3} more activities today</div>}
      </div>
      <div className="panel goal-panel">
        <div className="panel-heading"><div><div className="eyebrow">ONE DAY AT A TIME</div><h2>Daily movement</h2></div><span className="goal-icon"><Icon name="target" size={17} /></span></div>
        <div className="goal-numbers"><strong>{activeMinutes}<small> min</small></strong><span>of 45 min goal</span></div>
        <div className="goal-progress"><div style={{ width: `${Math.min(100, activeMinutes / 45 * 100)}%` }} /></div>
        <div className="goal-bottom"><span>{activeMinutes >= 45 ? "Goal reached — amazing!" : `${Math.max(0, 45 - activeMinutes)} min to go`}</span><span>{Math.min(100, Math.round(activeMinutes / 45 * 100))}%</span></div>
        <div className="goal-encouragement"><span>✦</span> Every minute counts. Keep it up!</div>
      </div>
    </section>
  </>;
}

function StatCard({ icon, label, value, unit, trend, tone, chart }: { icon: string; label: string; value: string | number; unit: string; trend: string; tone: string; chart: string }) {
  return <article className={`stat-card ${tone}`}><div className="stat-top"><span className="stat-icon"><Icon name={icon} size={19} /></span><span className="stat-trend-dot">↗</span></div><div className="stat-label">{label}</div><div className="stat-value">{value}<small>{unit}</small></div><div className="stat-footer"><span>{trend}</span><span className={`sparkline ${chart}`}><i /><i /><i /><i /><i /><i /><i /></span></div></article>;
}

function WellnessMetric({ icon, name, value, percent, color }: { icon: string; name: string; value: string; percent: number; color: string }) {
  return <div className="wellness-metric"><span className={`metric-icon ${color}`}><Icon name={icon} size={18} /></span><div className="metric-text"><strong>{name}</strong><small>{value}</small></div><div className="mini-progress"><div className={color} style={{ width: `${percent}%` }} /></div><span className="metric-percent">{percent}%</span></div>;
}

function ActivityRow({ activity, index }: { activity: Activity; index: number }) {
  const icon = activity.category === "Running" ? "activity" : activity.category === "Cycling" ? "steps" : activity.category === "Yoga" ? "heart" : "fire";
  return <div className="activity-row"><span className={`activity-type-icon type-${index % 3}`}><Icon name={icon} size={18} /></span><div className="activity-details"><strong>{activity.name}</strong><small>{activity.category} <span>·</span> {activity.time}</small></div><div className="activity-data"><strong>{activity.duration} <small>min</small></strong><span>{activity.calories} kcal</span></div><span className="row-chevron"><Icon name="chevron" size={17} /></span></div>;
}

function EmptyState({ onLog }: { onLog: () => void }) {
  return <div className="empty-state"><span className="empty-icon"><Icon name="activity" size={21} /></span><strong>Your story starts here</strong><span>Log a movement session to see it here.</span><button className="text-link" onClick={onLog}>Log your first activity <Icon name="arrow" size={15} /></button></div>;
}

function ActivityView({ activities, calories, activeMinutes, onLog }: { activities: Activity[]; calories: number; activeMinutes: number; onLog: () => void }) {
  return <section className="view-section">
    <div className="stats-grid compact-stats"><StatCard icon="activity" label="Sessions today" value={activities.length} unit="sessions" trend="Keep your streak going" tone="green" chart="goal" /><StatCard icon="clock" label="Active time" value={activeMinutes} unit="min" trend="Daily goal: 45 min" tone="purple" chart="time" /><StatCard icon="fire" label="Estimated burn" value={calories} unit="kcal" trend="Based on activity type" tone="orange" chart="calorie" /><StatCard icon="target" label="Weekly streak" value="4" unit="days" trend="You're building a habit" tone="blue" chart="steps" /></div>
    <div className="panel full-list-panel"><div className="panel-heading"><div><div className="eyebrow">YOUR MOVEMENT JOURNAL</div><h2>Today's sessions</h2></div><button className="primary-button small-button" onClick={onLog}><Icon name="plus" size={16} /> Add activity</button></div>{activities.length ? <div className="activity-list">{activities.map((activity, index) => <ActivityRow key={activity.id} activity={activity} index={index} />)}</div> : <EmptyState onLog={onLog} />}</div>
    <div className="panel movement-note"><span className="note-icon"><Icon name="heart" size={20} /></span><div><strong>Move in a way that feels good.</strong><p>Rest is part of progress too. Listen to your body and choose the pace that works for you.</p></div></div>
  </section>;
}

function HealthView({ data, onWater, onWeight, onSteps, onSleepChange }: { data: TrackerData; onWater: () => void; onWeight: () => void; onSteps: () => void; onSleepChange: (sleep: number) => void }) {
  return <section className="view-section health-view">
    <div className="health-intro panel"><div className="health-orb"><Icon name="heart" size={28} /></div><div><div className="eyebrow">YOUR WELLBEING, YOUR WAY</div><h2>Healthy habits, made visible.</h2><p>Gentle check-ins help you notice patterns. There’s no perfect score — just a little more awareness.</p></div></div>
    <div className="health-cards">
      <div className="panel health-card"><span className="health-card-icon teal"><Icon name="drop" size={20} /></span><div className="eyebrow">HYDRATION</div><h2>{data.water}<small> / 8 glasses</small></h2><p>Aim for steady sips throughout your day.</p><div className="health-progress"><div className="teal" style={{ width: `${Math.min(100, data.water / 8 * 100)}%` }} /></div><button className="secondary-button" onClick={onWater}><Icon name="plus" size={16} /> Log a glass</button></div>
      <div className="panel health-card"><span className="health-card-icon violet"><Icon name="moon" size={20} /></span><div className="eyebrow">SLEEP</div><h2>{data.sleep}<small> hours</small></h2><p>A restful night can make tomorrow feel lighter.</p><label className="range-label">Last night's sleep <span>{data.sleep}h</span></label><input className="sleep-range" type="range" min="0" max="12" step=".5" value={data.sleep} onChange={(event) => onSleepChange(Number(event.target.value))} /></div>
      <div className="panel health-card"><span className="health-card-icon peach"><span>↕</span></span><div className="eyebrow">WEIGHT</div><h2>{data.weight.toFixed(1)}<small> kg</small></h2><p>Trends matter more than a single number.</p><div className="weight-trend"><span>Last check-in</span><span className="neutral-pill">Just for you</span></div><button className="secondary-button" onClick={onWeight}>Update check-in <Icon name="arrow" size={15} /></button></div>
      <div className="panel health-card"><span className="health-card-icon blue"><Icon name="steps" size={20} /></span><div className="eyebrow">DAILY STEPS</div><h2>{data.steps.toLocaleString()}<small> steps</small></h2><p>Every walk, stretch, and little detour counts.</p><div className="health-progress"><div className="blue" style={{ width: `${Math.min(100, data.steps / 10000 * 100)}%` }} /></div><div className="health-card-foot">Goal: 10,000 steps <button className="inline-edit" onClick={onSteps}>Update</button></div></div>
    </div>
    <div className="privacy-note"><Icon name="check" size={16} /><span>Your wellness details stay in this browser. You’re in control of your data.</span></div>
  </section>;
}

function GoalsView({ data, calories, activeMinutes }: { data: TrackerData; calories: number; activeMinutes: number }) {
  const goals = [
    { icon: "activity", label: "Daily movement", current: activeMinutes, target: 45, unit: "min", color: "green" },
    { icon: "drop", label: "Water", current: data.water, target: 8, unit: "glasses", color: "teal" },
    { icon: "steps", label: "Steps", current: data.steps, target: 10000, unit: "steps", color: "blue" },
    { icon: "fire", label: "Active calories", current: calories, target: 500, unit: "kcal", color: "orange" },
  ];
  return <section className="view-section goals-view"><div className="goals-banner panel"><div><div className="eyebrow">AIM FOR PROGRESS, NOT PERFECTION</div><h2>Goals that move with you.</h2><p>These gentle daily targets are a starting point. Make them yours as you learn what feels right.</p></div><span className="goals-banner-mark"><Icon name="target" size={39} /></span></div><div className="goal-cards">{goals.map((goal) => { const percent = Math.min(100, Math.round(goal.current / goal.target * 100)); return <div className="panel goal-card" key={goal.label}><div className="goal-card-top"><span className={`health-card-icon ${goal.color}`}><Icon name={goal.icon} size={19} /></span><span className={`goal-status ${percent >= 100 ? "complete" : ""}`}>{percent >= 100 ? "Complete" : "In progress"}</span></div><h3>{goal.label}</h3><div className="goal-card-value">{goal.current.toLocaleString()} <small>/ {goal.target.toLocaleString()} {goal.unit}</small></div><div className="health-progress"><div className={goal.color} style={{ width: `${percent}%` }} /></div><div className="goal-card-foot"><span>{percent >= 100 ? "You did it today!" : `${Math.max(0, goal.target - goal.current).toLocaleString()} ${goal.unit} to go`}</span><strong>{percent}%</strong></div></div>; })}</div><div className="privacy-note"><span className="encouragement-star">✦</span><span>Targets are friendly guides, not rules. Adjust your goals to fit your needs.</span></div></section>;
}

export default App;
