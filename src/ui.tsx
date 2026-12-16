import type { ReactNode } from "react";

const ICONS: Record<string, ReactNode> = {
  grid: <><rect x="3.5" y="3.5" width="7" height="7" rx="2" /><rect x="13.5" y="3.5" width="7" height="7" rx="2" /><rect x="3.5" y="13.5" width="7" height="7" rx="2" /><rect x="13.5" y="13.5" width="7" height="7" rx="2" /></>,
  activity: <path d="M3 12h4l3-8 4 16 3-8h4" />,
  heart: <path d="M20.8 8.7c0 5.2-8.8 10-8.8 10s-8.8-4.8-8.8-10a4.7 4.7 0 0 1 8.8-2.2 4.7 4.7 0 0 1 8.8 2.2Z" />,
  target: <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="1" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  fire: <><path d="M12 22c4.2 0 7-2.9 7-6.7 0-2.5-1.3-4.8-4-7.3.2 2.1-.6 3.2-1.4 3.7C14 7.5 11 4.8 8.2 3 8.8 7.7 5 9.5 5 15.1 5 19 7.7 22 12 22Z" /><path d="M10 17.4c0-1.4.8-2.6 2.4-3.8 0 1.3 1.6 1.8 1.6 3.8a2 2 0 0 1-4 0Z" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  drop: <><path d="M12 3S5.5 10 5.5 14.5a6.5 6.5 0 0 0 13 0C18.5 10 12 3 12 3Z" /><path d="M9 15.5a3 3 0 0 0 3 3" /></>,
  moon: <path d="M20.5 15.2A8.8 8.8 0 0 1 8.8 3.5 8.9 8.9 0 1 0 20.5 15.2Z" />,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2.5 12h2M19.5 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" /></>,
  steps: <path d="M7.5 13.5c1.7 0 3-1.5 3-3.5S9.2 6.5 7.5 6.5 4.5 8 4.5 10s1.3 3.5 3 3.5ZM16.5 20c1.7 0 3-1.5 3-3.5s-1.3-3.5-3-3.5-3 1.5-3 3.5 1.3 3.5 3 3.5Z" />,
  chevron: <path d="m9 18 6-6-6-6" />,
  check: <path d="m5 12 4 4L19 6" />,
  food: <path d="M7 3v8M4.5 3v5a2.5 2.5 0 0 0 5 0V3M7 11v10M17 21V3c-2.2 1.2-3.5 3.8-3.5 7v3H17" />,
  dumbbell: <path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11" />,
  calc: <><rect x="5" y="3" width="14" height="18" rx="2.5" /><path d="M8.5 7h7M8.5 11h.01M12 11h.01M15.5 11h.01M8.5 14.5h.01M12 14.5h.01M15.5 14.5h.01M8.5 18h.01M12 18h.01M15.5 18h.01" /></>,
  smile: <><circle cx="12" cy="12" r="9" /><path d="M8.5 14.5a4.5 4.5 0 0 0 7 0M9 9.5h.01M15 9.5h.01" /></>,
  trash: <path d="M4 7h16M10 11v6M14 11v6M5.5 7l1 12.5a2 2 0 0 0 2 1.5h7a2 2 0 0 0 2-1.5l1-12.5M9 7V4.5h6V7" />,
  play: <path d="M7 4.5v15l12-7.5-12-7.5Z" />,
  stop: <rect x="6" y="6" width="12" height="12" rx="2" />,
  x: <path d="M6 6l12 12M18 6 6 18" />,
  download: <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />,
  upload: <path d="M12 20V9M7 14l5-5 5 5M5 4h14" />,
  book: <><path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5v-15Z" /><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3" /></>,
  scale: <><rect x="3.5" y="3.5" width="17" height="17" rx="4" /><path d="M8.5 9.5a5 5 0 0 1 7 0L12 12" /></>,
  trophy: <path d="M8 4h8v5a4 4 0 0 1-8 0V4ZM8 6H5v1a3 3 0 0 0 3 3M16 6h3v1a3 3 0 0 1-3 3M12 13v4M8.5 20h7M10 17h4" />,
  copy: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" /></>,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.4-4.4" /></>,
  zap: <path d="M13 2.5 4.5 13.5H12l-1 8 8.5-11H12l1-8Z" />,
  repeat: <path d="M17 2.5 20.5 6 17 9.5M3.5 11V9.5A3.5 3.5 0 0 1 7 6h13.5M7 21.5 3.5 18 7 14.5M20.5 13v1.5A3.5 3.5 0 0 1 17 18H3.5" />,
};

export function Icon({ name, size = 20 }: { name: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name] ?? ICONS.grid}
    </svg>
  );
}

export function StatCard({ icon, label, value, unit, foot, tone, percent, onClick }: { icon: string; label: string; value: string | number; unit: string; foot: string; tone: string; percent?: number; onClick?: () => void }) {
  return (
    <article className={`stat-card ${tone} ${onClick ? "clickable" : ""}`} onClick={onClick}>
      <div className="stat-top">
        <span className="stat-icon"><Icon name={icon} size={19} /></span>
        {percent !== undefined && <span className="stat-percent">{percent}%</span>}
      </div>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}<small>{unit}</small></div>
      {percent !== undefined && <div className="mini-progress stat-progress"><div className={tone} style={{ width: `${percent}%` }} /></div>}
      <div className="stat-footer"><span>{foot}</span></div>
    </article>
  );
}

export function Ring({ percent, size = 150, stroke = 12, color = "var(--accent)", track = "var(--track-bg)", children }: { percent: number; size?: number; stroke?: number; color?: string; track?: string; children?: ReactNode }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={radius} stroke={track} strokeWidth={stroke} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={radius} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={circumference * (1 - clamped / 100)} transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: "stroke-dashoffset .4s ease" }} />
      </svg>
      <div className="ring-center">{children}</div>
    </div>
  );
}

export function BarChart({ values, labels, goal, color = "green", formatter = (v) => v.toLocaleString() }: { values: number[]; labels: string[]; goal?: number; color?: string; formatter?: (value: number) => string }) {
  const max = Math.max(goal ?? 0, ...values, 1) * 1.1;
  return (
    <div className="bar-chart" role="img" aria-label="Chart">
      <div className="chart-y-labels"><span>{formatter(Math.round(max))}</span><span>{formatter(Math.round(max / 2))}</span><span>0</span></div>
      <div className="chart-bars">
        {goal !== undefined && goal > 0 && <div className="goal-line" style={{ bottom: `calc(19px + var(--track) * ${(goal / max).toFixed(4)})` }}><span>Goal</span></div>}
        {values.map((value, index) => (
          <div className="bar-column" key={`${labels[index]}-${index}`} title={`${labels[index]}: ${formatter(value)}`}>
            <div className="bar-track"><div className={`bar-fill bar-${color} ${index === values.length - 1 ? "bar-today" : ""}`} style={{ height: `${(value / max) * 100}%` }} /></div>
            <span className={index === values.length - 1 ? "bar-day today-day" : "bar-day"}>{labels[index]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Progress({ percent, color = "green" }: { percent: number; color?: string }) {
  return <div className="health-progress"><div className={color} style={{ width: `${Math.max(0, Math.min(100, percent))}%` }} /></div>;
}

export function PanelHeading({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return <div className="panel-heading"><div><div className="eyebrow">{eyebrow}</div><h2>{title}</h2></div>{children}</div>;
}

export function EmptyState({ icon, title, text, action, onAction }: { icon: string; title: string; text: string; action?: string; onAction?: () => void }) {
  return (
    <div className="empty-state">
      <span className="empty-icon"><Icon name={icon} size={21} /></span>
      <strong>{title}</strong>
      <span>{text}</span>
      {action && onAction && <button className="text-link" onClick={onAction}>{action} <Icon name="arrow" size={15} /></button>}
    </div>
  );
}

export function Modal({ eyebrow, title, onClose, children, wide }: { eyebrow: string; title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className={`activity-modal ${wide ? "wide-modal" : ""}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-heading">
          <div><div className="eyebrow">{eyebrow}</div><h2>{title}</h2></div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close">×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Counter({ value, onChange, min = 0, max = 99, step = 1, unit }: { value: number; onChange: (value: number) => void; min?: number; max?: number; step?: number; unit?: string }) {
  return (
    <div className="counter">
      <button type="button" onClick={() => onChange(Math.max(min, +(value - step).toFixed(2)))} aria-label="Decrease"><Icon name="minus" size={16} /></button>
      <strong>{value}{unit && <small> {unit}</small>}</strong>
      <button type="button" onClick={() => onChange(Math.min(max, +(value + step).toFixed(2)))} aria-label="Increase"><Icon name="plus" size={16} /></button>
    </div>
  );
}
