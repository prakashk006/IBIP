import { useState, useRef, useEffect } from "react";
import "./App.css";

/* ── CONSTANTS ── */
const PRIORITIES = ["low", "medium", "high"];
const P_COLOR  = { low: "#00e5ff", medium: "#bf6aff", high: "#ff4d6d" };
const P_BG     = { low: "#00e5ff12", medium: "#bf6aff12", high: "#ff4d6d12" };
const P_BORDER = { low: "#00e5ff30", medium: "#bf6aff30", high: "#ff4d6d30" };
const P_GLOW   = { low: "#00e5ff40", medium: "#bf6aff40", high: "#ff4d6d40" };

let idSeq = 0;

/* ── HELPERS ── */
const todayISO = () => new Date().toISOString().split("T")[0];

function fmtDate(d) {
  if (!d) return null;
  return new Date(d + "T00:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function daysLeft(due) {
  if (!due) return null;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.round((new Date(due + "T00:00:00") - now) / 86400000);
}

/* ── SMALL COMPONENTS ── */
function DaysChip({ dl }) {
  if (dl === null) return null;
  const [label, color, bg] =
    dl < 0  ? [`${Math.abs(dl)}d overdue`, "#ff4d6d", "#ff4d6d18"] :
    dl === 0 ? ["Due today",               "#ff9f1c", "#ff9f1c18"] :
    dl === 1 ? ["Due tomorrow",            "#bf6aff", "#bf6aff18"] :
               [`${dl}d left`,             "#00e5ff", "#00e5ff18"];
  return (
    <span
      style={{
        fontSize: 10,
        fontWeight: 700,
        color,
        background: bg,
        borderRadius: 20,
        padding: "2px 10px",
        letterSpacing: 0.6,
        whiteSpace: "nowrap",
        border: `1px solid ${color}30`,
      }}
    >
      {label}
    </span>
  );
}

const CalIcon = () => (
  <svg width="13" height="13" viewBox="0 0 20 20" fill="none">
    <rect x="3" y="5" width="14" height="12" rx="2" stroke="currentColor" strokeWidth="1.6" />
    <path d="M7 3v4M13 3v4M3 9h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

const ClockIcon = () => (
  <svg width="12" height="12" viewBox="0 0 20 20" fill="none">
    <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.6" />
    <path d="M10 6v4l2.5 2.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

const CheckIcon = ({ color }) => (
  <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
    <path d="M2 6l3 3 5-5" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const TrashIcon = () => (
  <svg width="14" height="14" viewBox="0 0 20 20" fill="none">
    <path d="M5 7h10l-1 9H6L5 7z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M8 7V5h4v2M3 7h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

/* ── MAIN APP ── */
export default function App() {
  const [tasks,    setTasks]    = useState([]);
  const [input,    setInput]    = useState("");
  const [dueDate,  setDueDate]  = useState("");
  const [priority, setPriority] = useState("medium");
  const [filter,   setFilter]   = useState("all");
  const [flash,    setFlash]    = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  /* actions */
  const addTask = () => {
    const txt = input.trim();
    if (!txt) { inputRef.current?.focus(); return; }
    setTasks(prev => [
      { id: ++idSeq, text: txt, priority, addedDate: todayISO(), dueDate, done: false },
      ...prev,
    ]);
    setInput("");
    setDueDate("");
    setPriority("medium");
    setFlash(true);
    setTimeout(() => setFlash(false), 900);
    inputRef.current?.focus();
  };

  const toggle    = (id) => setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  const remove    = (id) => setTasks(prev => prev.filter(t => t.id !== id));
  const clearDone = ()   => setTasks(prev => prev.filter(t => !t.done));

  /* derived */
  const filtered    = tasks.filter(t =>
    filter === "active" ? !t.done :
    filter === "done"   ?  t.done : true
  );
  const activeCount = tasks.filter(t => !t.done).length;
  const doneCount   = tasks.filter(t =>  t.done).length;

  return (
    <div className="st-root">

      {/* ── NAV BAR ── */}
      <nav className="st-nav">
        <div className="st-nav-brand">
          <span className="st-nav-logo">SmartTodo</span>
          <span className="st-nav-badge">Pro</span>
        </div>
        <div className="st-nav-stats">
          <div className="st-nav-stat">
            <div className="st-nav-stat-num" style={{ color: "#bf6aff" }}>{activeCount}</div>
            <div className="st-nav-stat-lbl">Active</div>
          </div>
          <div className="st-nav-stat">
            <div className="st-nav-stat-num" style={{ color: "#00e5ff" }}>{doneCount}</div>
            <div className="st-nav-stat-lbl">Done</div>
          </div>
          <div className="st-nav-stat">
            <div className="st-nav-stat-num" style={{ color: "#4a4a80" }}>{tasks.length}</div>
            <div className="st-nav-stat-lbl">Total</div>
          </div>
        </div>
      </nav>

      {/* ── BODY ── */}
      <div className="st-body">

        {/* ── SIDEBAR ── */}
        <aside className="st-sidebar">
          <Sidebar tasks={tasks} />
        </aside>

        {/* ── MAIN ── */}
        <main className="st-main">

          {/* INPUT — centered */}
          <div className="st-input-center">
            <div className="st-input-card">

              <div className="st-input-row">
                <input
                  ref={inputRef}
                  className="st-input"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && addTask()}
                  placeholder="What needs to be done? Hit Enter ↵"
                />
                <button
                  className={`st-add-btn${flash ? " flashed" : ""}`}
                  onClick={addTask}
                >
                  {flash ? "✓ Added!" : "+ Add Task"}
                </button>
              </div>

              <div className="st-meta-row">
                <span className="st-date-label">
                  <ClockIcon /> Added: <span className="st-date-val">{fmtDate(todayISO())}</span>
                </span>
                <span className="st-date-label">
                  <CalIcon /> Due:
                  <input
                    type="date"
                    className="st-date-input"
                    value={dueDate}
                    min={todayISO()}
                    onChange={e => setDueDate(e.target.value)}
                    style={dueDate ? { borderColor: "#bf6aff44", color: "#bf6aff" } : {}}
                  />
                </span>
                <div className="st-pri-btns">
                  {PRIORITIES.map(p => (
                    <button
                      key={p}
                      className="st-pri-btn"
                      onClick={() => setPriority(p)}
                      style={{
                        background: priority === p ? P_BG[p]    : "transparent",
                        color:      priority === p ? P_COLOR[p] : "#22224a",
                        border:     `1.5px solid ${priority === p ? P_BORDER[p] : "#14142a"}`,
                        boxShadow:  priority === p ? `0 0 10px ${P_GLOW[p]}` : "none",
                      }}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

            </div>
          </div>
          {/* END INPUT */}

          {/* FILTERS */}
          <div className="st-filters">
            {["all", "active", "done"].map(f => (
              <button
                key={f}
                className={`st-filter-btn${filter === f ? " active" : ""}`}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
            <span className="st-filter-count">
              {filtered.length} task{filtered.length !== 1 ? "s" : ""}
            </span>
          </div>

          {/* TASK LIST */}
          <div className="st-task-list">

            {filtered.length === 0 && (
              <div className="st-empty-state">
                <div className="st-empty-icon">
                  {filter === "done" ? "✅" : filter === "active" ? "⚡" : "✨"}
                </div>
                <div className="st-empty-title">
                  {filter === "done"   ? "Nothing completed yet"  :
                   filter === "active" ? "No active tasks"        :
                                         "Your board is empty"}
                </div>
                <div className="st-empty-sub">
                  {filter === "all"    ? "Add your first task above to get started" :
                   filter === "active" ? "All tasks are completed — great work!"    :
                                         "Complete a task to see it here"}
                </div>
              </div>
            )}

            {filtered.map(t => {
              const dl = daysLeft(t.dueDate);
              const pc = P_COLOR[t.priority];
              return (
                <div
                  key={t.id}
                  className={`st-task${t.done ? " done" : ""}`}
                  style={{
                    borderLeft: `3px solid ${t.done ? "#14142a" : pc}`,
                    boxShadow:  t.done ? "none" : `0 0 20px ${P_GLOW[t.priority]}`,
                  }}
                >
                  {/* Checkbox */}
                  <div
                    className="st-checkbox"
                    onClick={() => toggle(t.id)}
                    style={{
                      borderColor: t.done ? pc + "88" : "#20203a",
                      background:  t.done ? pc + "22" : "transparent",
                      boxShadow:   t.done ? `0 0 8px ${pc}40` : "none",
                    }}
                  >
                    {t.done && <CheckIcon color={pc} />}
                  </div>

                  {/* Content */}
                  <div className="st-task-body">
                    <div className="st-task-text">{t.text}</div>
                    <div className="st-task-meta">
                      <span className="st-meta-item">
                        <ClockIcon />{fmtDate(t.addedDate)}
                      </span>
                      {t.dueDate && (
                        <span className="st-meta-item">
                          <CalIcon />{fmtDate(t.dueDate)}
                        </span>
                      )}
                      {!t.done && <DaysChip dl={dl} />}
                      <span className="st-meta-item" style={{ color: pc }}>
                        <span
                          style={{
                            width: 6, height: 6,
                            borderRadius: "50%",
                            background: pc,
                            display: "inline-block",
                            boxShadow: `0 0 6px ${pc}`,
                          }}
                        />
                        {t.priority}
                      </span>
                    </div>
                  </div>

                  {/* Delete */}
                  <button
                    className="st-del-btn"
                    onClick={() => remove(t.id)}
                    title="Delete task"
                  >
                    <TrashIcon />
                  </button>
                </div>
              );
            })}
          </div>
          {/* END TASK LIST */}

          {doneCount > 0 && (
            <div className="st-clear-wrap">
              <button className="st-clear-btn" onClick={clearDone}>
                Clear {doneCount} completed task{doneCount !== 1 ? "s" : ""}
              </button>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}

/* ── SIDEBAR COMPONENT ── */
function Sidebar({ tasks }) {
  const activeCount = tasks.filter(t => !t.done).length;
  const doneCount   = tasks.filter(t =>  t.done).length;
  const total       = tasks.length;

  const byPri    = { high: 0, medium: 0, low: 0 };
  tasks.filter(t => !t.done).forEach(t => byPri[t.priority]++);
  const activeTot = activeCount || 1;

  const upcoming = tasks
    .filter(t => !t.done && t.dueDate)
    .map(t => ({ ...t, dl: daysLeft(t.dueDate) }))
    .filter(t => t.dl !== null && t.dl >= 0 && t.dl <= 7)
    .sort((a, b) => a.dl - b.dl)
    .slice(0, 6);

  const pct = total ? Math.round((doneCount / total) * 100) : 0;

  return (
    <>
      {/* OVERVIEW */}
      <div className="st-widget">
        <div className="st-widget-title">Overview</div>
        <div className="st-stat-cards">
          <div className="st-stat-card" style={{ background: "#bf6aff10", border: "1px solid #bf6aff20" }}>
            <div>
              <div className="st-stat-card-label" style={{ color: "#bf6aff" }}>Active Tasks</div>
              <div style={{ fontSize: 11, color: "#40406a", marginTop: 2 }}>In progress</div>
            </div>
            <div className="st-stat-card-num" style={{ color: "#bf6aff" }}>{activeCount}</div>
          </div>
          <div className="st-stat-card" style={{ background: "#00e5ff10", border: "1px solid #00e5ff20" }}>
            <div>
              <div className="st-stat-card-label" style={{ color: "#00e5ff" }}>Completed</div>
              <div style={{ fontSize: 11, color: "#40406a", marginTop: 2 }}>Well done!</div>
            </div>
            <div className="st-stat-card-num" style={{ color: "#00e5ff" }}>{doneCount}</div>
          </div>
          <div className="st-stat-card" style={{ background: "#ff4d6d10", border: "1px solid #ff4d6d20" }}>
            <div>
              <div className="st-stat-card-label" style={{ color: "#ff4d6d" }}>High Priority</div>
              <div style={{ fontSize: 11, color: "#40406a", marginTop: 2 }}>Needs focus</div>
            </div>
            <div className="st-stat-card-num" style={{ color: "#ff4d6d" }}>{byPri.high}</div>
          </div>
        </div>
      </div>

      {/* PROGRESS */}
      <div className="st-widget">
        <div className="st-widget-title">Progress</div>
        <div className="st-progress-row">
          <span style={{ color: "#40406a", fontSize: 12, fontWeight: 500 }}>
            {doneCount} of {total} done
          </span>
          <span
            className="st-progress-pct"
            style={{
              background: "linear-gradient(135deg, #bf6aff, #00e5ff)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            {pct}%
          </span>
        </div>
        <div className="st-bar-track" style={{ height: 8, background: "#0d0d22" }}>
          <div
            className="st-bar-fill"
            style={{
              width: `${pct}%`,
              background: "linear-gradient(90deg, #bf6aff, #00e5ff)",
              boxShadow: "0 0 10px #bf6aff50",
            }}
          />
        </div>
        {total === 0 && (
          <div style={{ fontSize: 11, color: "#1e1e3a", textAlign: "center", marginTop: 10 }}>
            Add tasks to track progress
          </div>
        )}
      </div>

      {/* PRIORITY BREAKDOWN */}
      <div className="st-widget">
        <div className="st-widget-title">Priority Breakdown</div>
        {[
          { key: "high",   label: "High",   color: "#ff4d6d", glow: "#ff4d6d50" },
          { key: "medium", label: "Medium", color: "#bf6aff", glow: "#bf6aff50" },
          { key: "low",    label: "Low",    color: "#00e5ff", glow: "#00e5ff50" },
        ].map(({ key, label, color, glow }) => (
          <div key={key} className="st-bar-row">
            <div className="st-bar-label">
              <span style={{ color, fontSize: 11, fontWeight: 700, letterSpacing: 0.5 }}>{label}</span>
              <span style={{ color: "#28284a", fontSize: 11, fontWeight: 600 }}>{byPri[key]}</span>
            </div>
            <div className="st-bar-track">
              <div
                className="st-bar-fill"
                style={{
                  width: `${(byPri[key] / activeTot) * 100}%`,
                  background: color,
                  boxShadow: byPri[key] > 0 ? `0 0 8px ${glow}` : "none",
                }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* DUE SOON */}
      <div className="st-widget">
        <div className="st-widget-title">Due Soon</div>
        {upcoming.length === 0 ? (
          <div style={{ fontSize: 12, color: "#1c1c38", textAlign: "center", padding: "12px 0" }}>
            No upcoming deadlines
          </div>
        ) : (
          upcoming.map(t => (
            <div key={t.id} className="st-upcoming-item">
              <div
                className="st-upcoming-dot"
                style={{
                  background: P_COLOR[t.priority],
                  boxShadow: `0 0 6px ${P_COLOR[t.priority]}`,
                }}
              />
              <span className="st-upcoming-text">{t.text}</span>
              <span
                className="st-upcoming-dl"
                style={{
                  color: t.dl === 0 ? "#ff9f1c" : t.dl === 1 ? "#bf6aff" : "#28284a",
                }}
              >
                {t.dl === 0 ? "Today" : t.dl === 1 ? "Tomorrow" : `${t.dl}d`}
              </span>
            </div>
          ))
        )}
      </div>
    </>
  );
}