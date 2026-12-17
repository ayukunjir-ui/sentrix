import { API_BASE_URL } from "../api";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useLocation, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import Logo from "../components/logo";
import RiskMeter from "../components/RiskMeter";
import LearningCentre from "../components/LearningCentre";
import SentrixAI from "../components/SentrixAI";
import SentrixGlobal from "../components/SentrixGlobal";
import SecurityCentreFeature from "../components/SecurityCentre";
import ThreatMonitorFeature from "../components/ThreatMonitor";
import ThemeToggle from "../components/ThemeToggle";

/* -------------------------------------------------------
   SENTRIX BUSINESS DASHBOARD
   Organisation-focused dashboard using the Personal
   Dashboard's visual language and animation system.
------------------------------------------------------- */

const NAV = [
  { id: "overview", label: "Overview", icon: "◈" },
  { id: "website", label: "Website Security", icon: "◎" },
  { id: "phishing", label: "Anti-Phishing", icon: "⌁" },
  { id: "threats", label: "Threat Monitor", icon: "⌁" },
  { id: "global", label: "SENTRIX GLOBAL", icon: "◎" },
  { id: "ai", label: "SENTRIX AI", icon: "✧" },
  { id: "learning", label: "Learning Centre", icon: "⌘" },
  { id: "team", label: "Team Management", icon: "♙" },
  { id: "activity", label: "Activity Logs", icon: "◷" },
  { id: "security", label: "Security Centre", icon: "✳" },
  { id: "settings", label: "Workspace Settings", icon: "⚙" },
];

const THEMES = {
  default: {
    a: "rgba(0,150,190,.18)",
    b: "rgba(43,83,160,.16)",
    c: "rgba(0,100,130,.12)",
  },
  website: {
    a: "rgba(0,145,200,.23)",
    b: "rgba(20,75,160,.20)",
    c: "rgba(0,100,150,.13)",
  },
  threats: {
    a: "rgba(150,65,105,.18)",
    b: "rgba(45,75,160,.22)",
    c: "rgba(115,55,100,.13)",
  },
  team: {
    a: "rgba(70,165,235,.20)",
    b: "rgba(40,105,190,.18)",
    c: "rgba(80,170,220,.12)",
  },
  activity: {
    a: "rgba(0,145,175,.17)",
    b: "rgba(55,95,170,.17)",
    c: "rgba(0,100,140,.12)",
  },
  security: {
    a: "rgba(30,150,135,.19)",
    b: "rgba(40,100,160,.18)",
    c: "rgba(40,130,115,.13)",
  },
  settings: {
    a: "rgba(85,105,190,.19)",
    b: "rgba(55,80,150,.19)",
    c: "rgba(75,100,170,.12)",
  },
};

const PARTICLES = Array.from({ length: 38 }, (_, i) => ({
  left: `${(i * 37 + 11) % 100}%`,
  top: `${(i * 53 + 7) % 100}%`,
  delay: `${(i % 12) * -1.8}s`,
  duration: `${14 + (i % 9) * 2}s`,
  size: `${2 + (i % 3)}px`,
}));

const RISK_COLORS = {
  low: "#43d39e",
  medium: "#f5b042",
  high: "#ff8b6b",
  critical: "#ff5c7a",
  unknown: "#71839e",
};

const DAILY_TIPS = [
  {
    category: "ORGANISATIONAL SECURITY",
    title: "Give every employee an individual account.",
    description:
      "Shared accounts make it harder to identify activity and manage access. Individual accounts improve accountability.",
    icon: "♙",
  },
  {
    category: "PHISHING AWARENESS",
    title: "Train your team to recognise suspicious links.",
    description:
      "Unexpected messages, unusual domains and urgent requests deserve extra scrutiny before anyone clicks.",
    icon: "◎",
  },
  {
    category: "ACCESS CONTROL",
    title: "Use the principle of least privilege.",
    description:
      "Give each team member only the access required for their responsibilities. Review permissions periodically.",
    icon: "◇",
  },
  {
    category: "ACCOUNT PROTECTION",
    title: "Enable multi-factor authentication.",
    description:
      "MFA adds another verification step and reduces the risk of account access through stolen passwords.",
    icon: "⌑",
  },
  {
    category: "SOFTWARE SECURITY",
    title: "Keep company software updated.",
    description:
      "Updates often fix known security weaknesses. Install them through official vendor channels.",
    icon: "↻",
  },
  {
    category: "BACKUPS",
    title: "Maintain tested backups.",
    description:
      "Backups are useful only when they can be restored. Review your backup process and test recovery periodically.",
    icon: "▤",
  },
  {
    category: "DATA PROTECTION",
    title: "Limit access to sensitive information.",
    description:
      "Store business information in approved locations and avoid sharing confidential files through public links.",
    icon: "◈",
  },
  {
    category: "INCIDENT READINESS",
    title: "Have a clear reporting process.",
    description:
      "Employees should know where to report suspicious messages, unusual account activity or potential security incidents.",
    icon: "⌁",
  },
];

function Highlight({ children }) {
  return (
    <span
      className="font-normal italic text-signal-400"
      style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
    >
      {children}
    </span>
  );
}

/* -------------------------------------------------------
   BACKGROUND
------------------------------------------------------- */

function Background({ theme }) {
  const colors = THEMES[theme] || THEMES.default;

  const gradient = `
    radial-gradient(ellipse at 15% 25%, ${colors.a} 0%, transparent 48%),
    radial-gradient(ellipse at 85% 35%, ${colors.b} 0%, transparent 48%),
    radial-gradient(ellipse at 55% 100%, ${colors.c} 0%, transparent 45%)
  `;

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="dashboard-grid absolute inset-0" />

      <AnimatePresence initial={false} mode="sync">
        <motion.div
          key={theme}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.15, ease: "easeInOut" }}
          style={{ background: gradient }}
        />
      </AnimatePresence>

      <div className="ambient-orb orb-one" />
      <div className="ambient-orb orb-two" />
      <div className="ambient-orb orb-three" />
      <div className="light-sweep" />

      {PARTICLES.map((particle, i) => (
        <span
          key={i}
          className="ambient-particle"
          style={{
            left: particle.left,
            top: particle.top,
            width: particle.size,
            height: particle.size,
            animationDelay: particle.delay,
            animationDuration: particle.duration,
          }}
        />
      ))}

      <svg
        className="network-lines"
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
      >
        <path d="M80 160 L300 260 L510 120 L760 260 L1050 130" />
        <path d="M120 620 L340 470 L590 650 L850 480 L1120 640" />
        <path d="M300 260 L340 470 L510 120 L590 650" />
        <path d="M760 260 L850 480 L1050 130 L1120 640" />
        <circle cx="300" cy="260" r="3" />
        <circle cx="510" cy="120" r="3" />
        <circle cx="760" cy="260" r="3" />
        <circle cx="340" cy="470" r="3" />
        <circle cx="850" cy="480" r="3" />
      </svg>
    </div>
  );
}

/* -------------------------------------------------------
   FIRST-VISIT PRIVACY INTRO
------------------------------------------------------- */

function CookiePrank({ onClose }) {
  const [phase, setPhase] = useState("prank");

  useEffect(() => {
    const revealTimer = window.setTimeout(() => {
      setPhase("reveal");
    }, 2300);

    const closeTimer = window.setTimeout(onClose, 7000);

    return () => {
      window.clearTimeout(revealTimer);
      window.clearTimeout(closeTimer);
    };
  }, [onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#02060d]/85 px-5 backdrop-blur-xl"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.7 }}
    >
      <motion.div
        initial={{ opacity: 0, y: 35, scale: 0.92 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -20, scale: 0.96 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-signal-400/25 bg-[#071321]/95 p-8 text-center shadow-[0_0_100px_rgba(34,211,238,0.12)] sm:p-12"
      >
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-signal-400/10 blur-[90px]" />
        <div className="pointer-events-none absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-blue-500/10 blur-[90px]" />

        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg px-3 py-2 text-xs text-mist-600 transition hover:bg-white/5 hover:text-mist-200"
          aria-label="Close privacy introduction"
        >
          ✕
        </button>

        <div className="relative">
          <AnimatePresence mode="wait">
            {phase === "prank" ? (
              <motion.div
                key="prank"
                initial={{ opacity: 0, y: 15, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -12, filter: "blur(8px)" }}
                transition={{ duration: 0.6 }}
              >
                <motion.div
                  animate={{ rotate: [0, -8, 8, -5, 0] }}
                  transition={{ duration: 1.3, repeat: Infinity }}
                  className="mb-7 text-6xl"
                >
                  🍪
                </motion.div>

                <p className="text-[10px] font-semibold tracking-[0.3em] text-signal-400">
                  A LITTLE SURPRISE
                </p>

                <h2 className="mt-5 text-4xl font-semibold tracking-tight text-mist-100 sm:text-5xl">
                  Cookies!
                </h2>

                <p className="mt-4 text-sm text-mist-400">
                  Haha haha, we got you right? ;)
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="reveal"
                initial={{ opacity: 0, y: 18, filter: "blur(12px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.9, ease: "easeOut" }}
              >
                <div className="mb-7 flex justify-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-signal-400/25 bg-signal-400/10 text-3xl text-signal-400">
                    ◈
                  </div>
                </div>

                <p className="text-[10px] font-semibold tracking-[0.3em] text-signal-400">
                  YOUR PRIVACY MATTERS
                </p>

                <h2 className="mt-5 text-3xl font-semibold text-mist-100 sm:text-4xl">
                  Well, not <Highlight>really.</Highlight>
                </h2>

                <p className="mx-auto mt-5 max-w-sm text-sm leading-7 text-mist-400">
                  SENTRIX doesn't use tracking cookies or unnecessary
                  tracking technologies.
                </p>

                <div className="mx-auto mt-7 h-px w-20 bg-gradient-to-r from-transparent via-signal-400 to-transparent" />

                <p className="mt-6 text-sm font-medium text-signal-400">
                  Welcome to your business workspace.
                </p>

                <p className="mt-2 text-[10px] tracking-widest text-mist-600">
                  KNOW BEFORE YOU CLICK.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* -------------------------------------------------------
   SHARED UI COMPONENTS
------------------------------------------------------- */

function Panel({ children, className = "" }) {
  return (
    <div
      className={`rounded-2xl border border-ink-700/80 bg-ink-900/70 p-5 backdrop-blur-xl ${className}`}
    >
      {children}
    </div>
  );
}

function SectionHeading({ eyebrow, title, description }) {
  return (
    <div className="mb-8">
      <p className="mb-3 text-[10px] font-semibold tracking-[0.28em] text-signal-400">
        {eyebrow}
      </p>
      <h1 className="text-4xl font-semibold tracking-tight text-mist-100 sm:text-5xl">
        {title}
      </h1>
      {description && (
        <p className="mt-4 max-w-2xl text-sm leading-7 text-mist-500">
          {description}
        </p>
      )}
    </div>
  );
}

function StatCard({ label, value, detail, icon, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.55 }}
      whileHover={{ y: -5, scale: 1.015 }}
      className="stat-card group relative overflow-hidden rounded-2xl border border-ink-700/80 bg-ink-900/75 p-5 backdrop-blur-xl"
    >
      <div className="absolute -right-8 -top-10 h-28 w-28 rounded-full bg-signal-400/5 blur-2xl transition duration-500 group-hover:bg-signal-400/15" />

      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-xs text-mist-500">{label}</p>
          <p className="mt-3 text-3xl font-semibold text-mist-100">{value}</p>
          <p className="mt-2 text-[11px] text-mist-500">{detail}</p>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-signal-400/15 bg-signal-400/10 text-lg text-signal-400">
          {icon}
        </div>
      </div>

      <div className="stat-line absolute bottom-0 left-0 h-px w-full bg-gradient-to-r from-transparent via-signal-400/70 to-transparent" />
    </motion.div>
  );
}

function StatusPill({ children, color = "cyan" }) {
  const styles = {
    cyan: "border-signal-400/25 bg-signal-400/10 text-signal-400",
    green: "border-good/25 bg-good/10 text-good",
    yellow: "border-warn/25 bg-warn/10 text-warn",
    red: "border-danger/25 bg-danger/10 text-danger",
    grey: "border-ink-600 bg-ink-800/60 text-mist-400",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-[10px] ${styles[color]}`}
    >
      {children}
    </span>
  );
}

function EmptyFeature({ icon = "◈", title, text, action }) {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-ink-600 bg-ink-950/40 px-6 text-center">
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-signal-400/20 bg-signal-400/10 text-2xl text-signal-400">
        {icon}
      </div>

      <h3 className="text-lg font-semibold text-mist-100">{title}</h3>

      <p className="mt-2 max-w-lg text-sm leading-6 text-mist-500">{text}</p>

      {action}
    </div>
  );
}

/* -------------------------------------------------------
   ACTIVITY GRAPH
   Displays the signed-in user's saved scans only.
   It does not claim to represent the whole organisation.
------------------------------------------------------- */

function ActivityGraph({ scans }) {
  const days = useMemo(() => {
    const now = new Date();

    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(now);
      date.setDate(now.getDate() - (6 - i));
      date.setHours(0, 0, 0, 0);

      const next = new Date(date);
      next.setDate(date.getDate() + 1);

      return {
        label: date.toLocaleDateString("en", { weekday: "short" }),
        count: scans.filter((scan) => {
          const created = new Date(scan.created_at);
          return created >= date && created < next;
        }).length,
      };
    });
  }, [scans]);

  const max = Math.max(...days.map((day) => day.count), 1);
  const hasData = scans.length > 0;

  const points = days
    .map((day, i) => `${35 + i * 55},${125 - (day.count / max) * 92}`)
    .join(" ");

  return (
    <Panel>
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-mist-100">Scan activity</h3>
          <p className="mt-1 text-xs text-mist-500">
            Your account · Last seven days
          </p>
        </div>

        <StatusPill>7 DAYS</StatusPill>
      </div>

      {hasData ? (
        <>
          <svg viewBox="0 0 400 155" className="h-44 w-full overflow-visible">
            <defs>
              <linearGradient id="businessActivityFill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#22d3ee" stopOpacity=".3" />
                <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
              </linearGradient>
            </defs>

            {[35, 65, 95, 125].map((y) => (
              <line
                key={y}
                x1="20"
                x2="385"
                y1={y}
                y2={y}
                stroke="#263750"
                strokeDasharray="4 6"
              />
            ))}

            <polygon
              points={`35,145 ${points} 365,145`}
              fill="url(#businessActivityFill)"
            />

            <polyline
              points={points}
              fill="none"
              stroke="#22d3ee"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="graph-line"
            />

            {days.map((day, i) => {
              const x = 35 + i * 55;
              const y = 125 - (day.count / max) * 92;

              return (
                <g key={day.label}>
                  <circle
                    cx={x}
                    cy={y}
                    r="5"
                    fill="#071321"
                    stroke="#22d3ee"
                    strokeWidth="2"
                  />
                  <text
                    x={x}
                    y="151"
                    fill="#71839e"
                    fontSize="10"
                    textAnchor="middle"
                  >
                    {day.label}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="flex justify-between text-xs text-mist-500">
            <span>{scans.length} saved scans loaded</span>
            <span>Daily scan count</span>
          </div>
        </>
      ) : (
        <div className="flex h-44 flex-col items-center justify-center text-center">
          <span className="text-3xl text-signal-400/50">⌁</span>
          <p className="mt-3 text-sm text-mist-300">No scan activity yet</p>
          <p className="mt-1 text-xs text-mist-500">
            Your graph will appear after your first saved scan.
          </p>
        </div>
      )}
    </Panel>
  );
}

function RiskDistribution({ scans }) {
  const levels = ["low", "medium", "high", "critical", "unknown"];

  const counts = levels.map((level) => ({
    level,
    count: scans.filter(
      (scan) => (scan.risk_level || "unknown").toLowerCase() === level
    ).length,
  }));

  const total = scans.length;

  const segments = counts.reduce(
    (acc, item) => {
      const start = acc.current;
      const end = start + (total ? (item.count / total) * 100 : 0);
      acc.parts.push(`${RISK_COLORS[item.level]} ${start}% ${end}%`);
      acc.current = end;
      return acc;
    },
    { current: 0, parts: [] }
  );

  return (
    <Panel>
      <div className="mb-5">
        <h3 className="font-semibold text-mist-100">Risk distribution</h3>
        <p className="mt-1 text-xs text-mist-500">
          Your saved scan results
        </p>
      </div>

      {total > 0 ? (
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-around">
          <div
            className="donut-chart relative flex h-40 w-40 shrink-0 items-center justify-center rounded-full"
            style={{
              background: `conic-gradient(${segments.parts.join(", ")})`,
            }}
          >
            <div className="absolute inset-[17px] flex flex-col items-center justify-center rounded-full border border-ink-700 bg-ink-900">
              <span className="text-3xl font-semibold text-mist-100">
                {total}
              </span>
              <span className="text-[10px] tracking-wider text-mist-500">
                TOTAL SCANS
              </span>
            </div>
          </div>

          <div className="w-full space-y-3">
            {counts.map(({ level, count }) => (
              <div key={level} className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ background: RISK_COLORS[level] }}
                  />
                  <span className="text-xs capitalize text-mist-300">
                    {level}
                  </span>
                </div>

                <span className="text-xs tabular-nums text-mist-500">
                  {count} · {total ? Math.round((count / total) * 100) : 0}%
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex h-44 flex-col items-center justify-center text-center">
          <span className="text-3xl text-signal-400/50">◉</span>
          <p className="mt-3 text-sm text-mist-300">Nothing to analyse yet</p>
          <p className="mt-1 text-xs text-mist-500">
            Risk distribution will appear after saved scans.
          </p>
        </div>
      )}
    </Panel>
  );
}

/* -------------------------------------------------------
   RECENT SCANS
------------------------------------------------------- */

function RecentScans({ scans, onViewAll }) {
  return (
    <Panel>
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-mist-100">Recent scan activity</h3>
          <p className="mt-1 text-xs text-mist-500">
            Saved scans from your account
          </p>
        </div>

        <button
          onClick={onViewAll}
          className="text-xs text-signal-400 transition hover:text-cyan-200"
        >
          View all →
        </button>
      </div>

      {scans.length ? (
        <div className="space-y-3">
          {scans.slice(0, 5).map((scan) => {
            const risk = (scan.risk_level || "unknown").toLowerCase();
            const riskColor = RISK_COLORS[risk] || RISK_COLORS.unknown;

            return (
              <div
                key={scan.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-ink-700/70 bg-ink-950/50 px-3 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm text-mist-200">
                    {scan.url || scan.normalized_url || "Website scan"}
                  </p>
                  <p className="mt-1 text-[10px] text-mist-500">
                    {new Date(scan.created_at).toLocaleString()}
                  </p>
                </div>

                <div className="shrink-0 text-right">
                  <span
                    className="rounded-full px-2.5 py-1 text-[10px] capitalize"
                    style={{
                      color: riskColor,
                      backgroundColor: `${riskColor}18`,
                    }}
                  >
                    {risk}
                  </span>

                  {Number.isFinite(scan.score) && (
                    <p className="mt-1 text-[10px] text-mist-500">
                      Score: {scan.score}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex min-h-36 flex-col items-center justify-center text-center">
          <p className="text-sm text-mist-300">Your activity starts here.</p>
          <p className="mt-1 text-xs text-mist-500">
            Saved scans will appear here when history is enabled.
          </p>
        </div>
      )}
    </Panel>
  );
}

/* -------------------------------------------------------
   DAILY SECURITY TIPS
------------------------------------------------------- */

function DailyTipCard() {
  const [tipIndex, setTipIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const tip = DAILY_TIPS[tipIndex];

  useEffect(() => {
    if (paused) return;

    const timer = window.setInterval(() => {
      setTipIndex((current) => (current + 1) % DAILY_TIPS.length);
    }, 7000);

    return () => window.clearInterval(timer);
  }, [paused]);

  function changeTip(direction) {
    setTipIndex(
      (current) => (current + direction + DAILY_TIPS.length) % DAILY_TIPS.length
    );
  }

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative overflow-hidden rounded-2xl border border-signal-400/20 bg-gradient-to-br from-signal-400/[0.09] via-ink-900/90 to-ink-900/80 p-5 backdrop-blur-xl sm:p-6"
    >
      <div className="absolute -right-12 -top-16 h-48 w-48 rounded-full bg-signal-400/10 blur-3xl" />

      <div className="relative">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.24em] text-signal-400">
              BUSINESS SECURITY TIP
            </p>
            <p className="mt-1 text-[10px] text-mist-500">
              Better habits. Stronger organisations.
            </p>
          </div>

          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-signal-400/20 bg-signal-400/10 text-xl text-signal-400">
            {tip.icon}
          </span>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={tipIndex}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35 }}
          >
            <p className="text-[9px] font-semibold tracking-[0.2em] text-mist-500">
              {tip.category}
            </p>

            <h3 className="mt-2 text-xl font-semibold leading-snug text-mist-100">
              {tip.title}
            </h3>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-mist-400">
              {tip.description}
            </p>
          </motion.div>
        </AnimatePresence>

        <div className="mt-6 flex items-center justify-between">
          <div className="flex gap-1.5">
            {DAILY_TIPS.map((_, i) => (
              <button
                key={i}
                onClick={() => setTipIndex(i)}
                aria-label={`Show tip ${i + 1}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === tipIndex ? "w-7 bg-signal-400" : "w-1.5 bg-ink-600"
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => changeTip(-1)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-ink-600 text-mist-400 transition hover:border-signal-400/40 hover:text-signal-400"
              aria-label="Previous tip"
            >
              ←
            </button>

            <button
              onClick={() => changeTip(1)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-ink-600 text-mist-400 transition hover:border-signal-400/40 hover:text-signal-400"
              aria-label="Next tip"
            >
              →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------
   BUSINESS WEBSITE ANALYSER
------------------------------------------------------- */

function WebsiteAnalyzer() {
  const [url, setUrl] = useState("");
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const validUrl = (() => {
  try {
    const parsed = new URL(url.trim());

    return (
      ["http:", "https:"].includes(parsed.protocol) &&
      parsed.hostname.includes(".")
    );
  } catch {
    return false;
  }
})();

  async function analyseWebsite(event) {
    event.preventDefault();
    setError("");
    setResult(null);

    if (!validUrl) {
      setError("Enter a valid website URL, including https://.");
      return;
    }

    if (!consent) {
      setError("Please confirm that you understand how website checks work.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/analyze/website`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.detail || data.message || "The website analysis could not be completed."
        );
      }

      setResult(data);
    } catch (err) {
      console.error("Business website analysis error:", err);
      setError(
        err.message?.includes("Failed to fetch")
          ? "The SENTRIX analysis service could not be reached. Check that the backend is running."
          : err.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  function clearResult() {
    setUrl("");
    setConsent(false);
    setResult(null);
    setError("");
  }

  return (
    <div className="space-y-5">
      <div className="overflow-hidden rounded-2xl border border-signal-400/20 bg-gradient-to-br from-sky-400/[0.08] via-ink-900/90 to-ink-900/80 p-5 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.25em] text-signal-400">
              WEBSITE SECURITY ANALYSIS
            </p>

            <h3 className="mt-3 text-2xl font-semibold text-mist-100">
              Check a website before you trust it.
            </h3>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-mist-400">
              Review website security signals and available threat-intelligence
              findings before relying on an unfamiliar destination.
            </p>
          </div>

          <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-signal-400/20 bg-signal-400/10 text-2xl text-signal-400 sm:flex">
            ◎
          </span>
        </div>

        <form onSubmit={analyseWebsite} className="mt-7">
          <label className="mb-2 block text-xs font-medium text-mist-300">
            Website URL
          </label>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="url"
              value={url}
              onChange={(event) => {
                setUrl(event.target.value);
                setError("");
              }}
              placeholder="https://example.com"
              maxLength={2048}
              className="min-w-0 flex-1 rounded-xl border border-ink-600 bg-ink-950/80 px-4 py-3 text-sm text-mist-100 outline-none transition placeholder:text-mist-600 focus:border-signal-400/60"
            />

            <button
              type="submit"
              disabled={loading || !validUrl || !consent}
              className="rounded-xl bg-signal-400 px-6 py-3 text-xs font-semibold text-ink-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {loading ? "Analysing..." : "Analyse website →"}
            </button>
          </div>

          <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-ink-700 bg-ink-950/50 p-3">
            <input
              type="checkbox"
              checked={consent}
              onChange={(event) => setConsent(event.target.checked)}
              className="mt-0.5 accent-cyan-400"
            />

            <span className="text-[11px] leading-5 text-mist-500">
              I understand that the submitted URL will be processed by the
              SENTRIX backend. Depending on the analysis, URL information may
              be checked against external threat-intelligence services.
            </span>
                   </label>
        </form>

        {error && (
          <div className="mt-4 rounded-xl border border-danger/30 bg-danger/5 p-3 text-xs leading-5 text-danger">
            {error}
          </div>
        )}
      </div>

      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="rounded-2xl border border-ink-700 bg-ink-900/80 p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.2em] text-signal-400">
                  ANALYSIS RESPONSE
                </p>

                <h3 className="mt-2 text-xl font-semibold text-mist-100">
                  Analysis completed
                </h3>

                <p className="mt-2 break-all text-xs text-mist-500">
                  {url}
                </p>
              </div>

              <StatusPill color="green">RESPONSE RECEIVED</StatusPill>
            </div>

            <div className="mt-5">
              <RiskMeter
                score={result.risk_score ?? result.score}
                riskLevel={result.risk_level}
                variant="detailed"
                disclaimer={result.disclaimer || "This automated assessment is not a guarantee that a website is safe."}
              />
            </div>

            <div className="mt-5 rounded-xl border border-ink-700 bg-ink-950/70 p-4">
              <p className="mb-3 text-[10px] font-semibold tracking-wider text-mist-500">
                SECURITY FINDINGS
              </p>

              {Array.isArray(result.findings) && result.findings.length > 0 ? (
                <div className="space-y-3">
                  {result.findings.map((finding, index) => (
                    <div key={finding.id || `${finding.title || finding.name || "finding"}-${index}`} className="rounded-xl border border-ink-700 bg-ink-900/70 p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-medium text-mist-100">
                          {finding.title || finding.name || finding.check || `Finding ${index + 1}`}
                        </p>
                        <StatusPill color={(finding.severity || "info").toLowerCase() === "high" ? "red" : (finding.severity || "info").toLowerCase() === "medium" ? "yellow" : "cyan"}>
                          {(finding.severity || "Informational").toString().toUpperCase()}
                        </StatusPill>
                      </div>
                      <p className="mt-2 text-xs leading-5 text-mist-400">
                        {finding.description || finding.message || finding.detail || "Review this finding in the context of the website."}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs leading-5 text-mist-500">
                  No individual findings were returned for this assessment. This does not prove that the website is safe.
                </p>
              )}
            </div>

            <p className="mt-4 text-[11px] leading-5 text-mist-500">
              Review the findings before making a security decision. A scan is an assessment, not a guarantee that a website is safe.
            </p>

            <button
              onClick={clearResult}
              className="mt-5 rounded-xl border border-ink-600 px-4 py-2.5 text-xs text-mist-400 transition hover:border-signal-400/40 hover:text-signal-400"
            >
              Clear result
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <Panel>
        <p className="text-xs font-medium text-mist-300">
          External analysis notice
        </p>

        <p className="mt-2 text-[11px] leading-5 text-mist-500">
          SENTRIX may use external threat-intelligence providers as part of
          website analysis. Review the SENTRIX privacy policy before submitting
          confidential or internal URLs.
        </p>
      </Panel>
    </div>
  );
}

/* -------------------------------------------------------
   BUSINESS INSIGHTS
------------------------------------------------------- */

function buildBusinessInsights(scans) {
  if (!scans.length) {
    return [
      {
        title: "Establish a website review routine",
        text: "Check unfamiliar websites before employees use them for business activity.",
        reason: "A useful starting point for an organisation",
      },
      {
        title: "Review access permissions",
        text: "Make sure team members only have access to the tools and information required for their work.",
        reason: "General organisational security practice",
      },
    ];
  }

  const high = scans.filter((scan) =>
    ["high", "critical"].includes((scan.risk_level || "").toLowerCase())
  );

  const medium = scans.filter(
    (scan) => (scan.risk_level || "").toLowerCase() === "medium"
  );

  const tips = [];

  if (high.length) {
    tips.push({
      title: "Review higher-risk scan results",
      text: "Some saved scans have high or critical risk labels. Review their findings and avoid relying on destinations you cannot verify.",
      reason: `${high.length} high or critical result(s) in your saved scans`,
    });
  }

  if (medium.length) {
    tips.push({
      title: "Investigate medium-risk results",
      text: "Review the findings and determine whether the website is appropriate for the intended business use.",
      reason: `${medium.length} medium-risk result(s) in your saved scans`,
    });
  }

  if (!tips.length) {
    tips.push({
      title: "Maintain consistent website checks",
      text: "Your current saved scans have no high or critical labels. Continue reviewing unfamiliar websites and new results.",
      reason: `${scans.length} saved scan(s) reviewed`,
    });
  }

  tips.push({
    title: "Strengthen team account protection",
    text: "Use individual accounts, unique passwords and multi-factor authentication wherever possible.",
    reason: "General organisational recommendation",
  });

  return tips;
}

function BusinessInsights({ scans, historyEnabled }) {
  const insights = useMemo(() => buildBusinessInsights(scans), [scans]);

  return (
    <Panel>
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.23em] text-signal-400">
            SECURITY INSIGHTS
          </p>

          <h3 className="mt-2 text-xl font-semibold text-mist-100">
            Recommendations for your workspace.
          </h3>

          <p className="mt-2 text-xs leading-5 text-mist-500">
            These recommendations use the saved scan records available to
            your signed-in account, alongside general security practices.
          </p>
        </div>

        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-signal-400/20 bg-signal-400/10 text-lg text-signal-400">
          ✳
        </span>
      </div>

      {!historyEnabled && (
        <div className="mb-4 rounded-xl border border-ink-700 bg-ink-950/60 p-3 text-xs leading-5 text-mist-500">
          Scan history is currently off. These are general recommendations,
          not organisation-wide analytics.
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-2">
        {insights.slice(0, 4).map((tip, i) => (
          <motion.div
            key={tip.title}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            className="rounded-xl border border-ink-700/80 bg-ink-950/50 p-4 transition duration-300 hover:border-signal-400/25 hover:bg-ink-800/50"
          >
            <div className="flex items-center gap-2">
              <span className="text-xs text-signal-400">0{i + 1}</span>
              <span className="h-px flex-1 bg-ink-700" />
            </div>

            <h4 className="mt-3 text-sm font-semibold text-mist-100">
              {tip.title}
            </h4>

            <p className="mt-2 text-xs leading-5 text-mist-500">
              {tip.text}
            </p>

            <p className="mt-3 text-[10px] text-signal-400/80">
              Based on: {tip.reason}
            </p>
          </motion.div>
        ))}
      </div>
    </Panel>
  );
}

/* -------------------------------------------------------
   BUSINESS WORKSPACE SETUP
------------------------------------------------------- */

function BusinessWorkspaceSetup({ onWorkspaceReady }) {
  const [mode, setMode] = useState("create");
  const [companyName, setCompanyName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");

    if (mode === "create" && !companyName.trim()) {
      setError("Enter your company name to continue.");
      return;
    }

    if (mode === "join" && !inviteCode.trim()) {
      setError("Enter the invitation code shared by your company administrator.");
      return;
    }

    setLoading(true);

    try {
      const { data, error: rpcError } = await supabase.rpc(
        mode === "create" ? "create_workspace" : "join_workspace_with_invite",
        mode === "create"
          ? { workspace_name: companyName.trim(), workspace_type: "business" }
          : { p_invite_code: inviteCode.trim() }
      );

      if (rpcError) throw rpcError;

      const newWorkspaceId =
        typeof data === "string"
          ? data
          : data?.workspace_id || data?.id || data?.[0]?.workspace_id || data?.[0]?.id;

      if (!newWorkspaceId) {
        throw new Error("The workspace action completed, but no workspace ID was returned. Check the Supabase function response.");
      }

      const { data: workspaceData, error: workspaceError } = await supabase
        .from("workspaces")
        .select("id,name,type,created_at")
        .eq("id", newWorkspaceId)
        .single();

      if (workspaceError) throw workspaceError;
      if (workspaceData.type !== "business") {
        throw new Error("That invitation does not belong to a business workspace.");
      }

      onWorkspaceReady(workspaceData, mode === "create" ? "owner" : "member");
    } catch (err) {
      console.error("Business workspace setup error:", err);
      setError(err.message || "We couldn't complete that workspace action. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mb-8 overflow-hidden rounded-3xl border border-signal-400/25 bg-gradient-to-br from-signal-400/[0.09] via-ink-900/95 to-ink-950 p-5 shadow-[0_0_55px_rgba(6,182,212,0.07)] sm:p-7">
      <p className="text-[10px] font-semibold tracking-[0.25em] text-signal-400">BUSINESS WORKSPACE</p>
      <h2 className="mt-3 text-2xl font-semibold text-mist-100">Set up your organisation.</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-mist-400">
        Create a SENTRIX workspace for your company, or join an existing one using an invitation code from its owner or administrator.
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <button type="button" onClick={() => { setMode("create"); setError(""); }} className={`rounded-xl border p-4 text-left transition ${mode === "create" ? "border-signal-400/50 bg-signal-400/10" : "border-ink-700 bg-ink-950/50 hover:border-ink-500"}`}>
          <span className="text-sm font-semibold text-mist-100">Create a company</span>
          <span className="mt-1 block text-xs text-mist-500">Start a new business workspace.</span>
        </button>
        <button type="button" onClick={() => { setMode("join"); setError(""); }} className={`rounded-xl border p-4 text-left transition ${mode === "join" ? "border-signal-400/50 bg-signal-400/10" : "border-ink-700 bg-ink-950/50 hover:border-ink-500"}`}>
          <span className="text-sm font-semibold text-mist-100">Join your company</span>
          <span className="mt-1 block text-xs text-mist-500">Use an invitation code to join.</span>
        </button>
      </div>

      <form onSubmit={submit} className="mt-5 space-y-3">
        {mode === "create" ? (
          <label className="block text-xs font-medium text-mist-300">
            Company name
            <input value={companyName} onChange={(event) => setCompanyName(event.target.value)} maxLength={100} required placeholder="e.g. Acme Technologies" className="mt-2 w-full rounded-xl border border-ink-600 bg-ink-950/80 px-4 py-3 text-sm text-mist-100 outline-none transition placeholder:text-mist-600 focus:border-signal-400/60" />
          </label>
        ) : (
          <label className="block text-xs font-medium text-mist-300">
            Company invitation code
            <input value={inviteCode} onChange={(event) => setInviteCode(event.target.value)} maxLength={100} required placeholder="Paste your invitation code" className="mt-2 w-full rounded-xl border border-ink-600 bg-ink-950/80 px-4 py-3 text-sm text-mist-100 outline-none transition placeholder:text-mist-600 focus:border-signal-400/60" />
          </label>
        )}

        {error && <p role="alert" className="rounded-xl border border-danger/30 bg-danger/5 p-3 text-xs leading-5 text-danger">{error}</p>}

        <button type="submit" disabled={loading} className="w-full rounded-xl bg-signal-400 px-5 py-3 text-xs font-semibold text-ink-950 transition hover:bg-cyan-200 disabled:cursor-wait disabled:opacity-50 sm:w-auto">
          {loading ? "Please wait..." : mode === "create" ? "Create business workspace →" : "Join business workspace →"}
        </button>
      </form>

      <p className="mt-4 text-[10px] leading-5 text-mist-600">Joining requires a valid invitation code. A company name alone does not grant access.</p>
    </div>
  );
}

/* -------------------------------------------------------
   TEAM MANAGEMENT
------------------------------------------------------- */

function TeamManagement({ workspace, role }) {
  const [members, setMembers] = useState([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [inviteCode, setInviteCode] = useState("");
  const [inviteError, setInviteError] = useState("");
  const [creatingInvite, setCreatingInvite] = useState(false);
  const canManage = ["owner", "admin"].includes((role || "").toLowerCase());

  useEffect(() => {
    let active = true;
    async function loadMembers() {
      if (!workspace?.id) return;
      setLoadingMembers(true);
      const { data, error } = await supabase.rpc("list_workspace_members", {
        p_workspace_id: workspace.id,
      });
      if (!active) return;
      if (error) {
        console.error("Team member loading error:", error);
        setInviteError("The team directory could not be loaded. Apply the SENTRIX workspace SQL setup and try again.");
      } else {
        setMembers(Array.isArray(data) ? data : []);
      }
      setLoadingMembers(false);
    }
    loadMembers();
    return () => { active = false; };
  }, [workspace?.id]);

  async function generateInvite() {
    setCreatingInvite(true);
    setInviteError("");
    setInviteCode("");
    try {
      const { data, error } = await supabase.rpc("create_workspace_invitation", {
        p_workspace_id: workspace.id,
        p_expires_in_days: 7,
        p_max_uses: 1,
      });
      if (error) throw error;
      setInviteCode(typeof data === "string" ? data : data?.invite_code || "");
      if (!data) throw new Error("No invitation code was returned.");
    } catch (err) {
      console.error("Invitation creation error:", err);
      setInviteError(err.message || "Could not create an invitation code.");
    } finally {
      setCreatingInvite(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Workspace" value="Active" detail="Current business workspace" icon="◈" />
        <StatCard label="Your role" value={role || "Unknown"} detail="Your workspace permissions" icon="♙" delay={0.08} />
        <StatCard label="Team members" value={loadingMembers ? "…" : members.length} detail="Current workspace membership" icon="⌁" delay={0.16} />
      </div>

      <Panel>
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.23em] text-signal-400">ORGANISATION</p>
            <h3 className="mt-2 text-xl font-semibold text-mist-100">{workspace?.name || "Your business workspace"}</h3>
            <p className="mt-2 text-xs text-mist-500">Manage access to your SENTRIX workspace.</p>
          </div>
          <StatusPill color={canManage ? "green" : "grey"}>{canManage ? "MANAGEMENT ROLE" : "MEMBER ACCESS"}</StatusPill>
        </div>
      </Panel>

      <Panel>
        <div className="mb-5">
          <h3 className="font-semibold text-mist-100">Invite a team member</h3>
          <p className="mt-2 text-xs leading-5 text-mist-500">Generate a one-time invitation code. Share it privately with the colleague who should join this company.</p>
        </div>
        {canManage ? (
          <div>
            <button type="button" onClick={generateInvite} disabled={creatingInvite || !workspace?.id} className="rounded-xl bg-signal-400 px-5 py-3 text-xs font-semibold text-ink-950 transition hover:bg-cyan-200 disabled:opacity-50">
              {creatingInvite ? "Generating..." : "Generate invitation code →"}
            </button>
            {inviteCode && (
              <div className="mt-4 rounded-xl border border-signal-400/25 bg-signal-400/5 p-4">
                <p className="text-[10px] font-semibold tracking-wider text-signal-400">ONE-TIME INVITATION CODE · EXPIRES IN 7 DAYS</p>
                <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                  <code className="min-w-0 flex-1 break-all rounded-lg bg-ink-950 p-3 text-sm text-mist-100">{inviteCode}</code>
                  <button type="button" onClick={() => navigator.clipboard?.writeText(inviteCode)} className="rounded-lg border border-ink-600 px-4 py-2 text-xs text-mist-300 hover:border-signal-400/40">Copy code</button>
                </div>
                <p className="mt-2 text-[10px] text-mist-500">This code can be used once. Treat it like a password and share it only with the intended colleague.</p>
              </div>
            )}
          </div>
        ) : (
          <p className="rounded-xl border border-ink-700 bg-ink-950/60 p-4 text-xs leading-5 text-mist-500">Only workspace owners and administrators can generate invitation codes.</p>
        )}
        {inviteError && <p role="alert" className="mt-3 rounded-xl border border-danger/30 bg-danger/5 p-3 text-xs leading-5 text-danger">{inviteError}</p>}
      </Panel>

      <Panel>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold text-mist-100">Company members</h3>
            <p className="mt-1 text-xs text-mist-500">Names and roles registered in this workspace.</p>
          </div>
          <StatusPill color="cyan">{members.length} MEMBERS</StatusPill>
        </div>
        {loadingMembers ? (
          <p className="text-xs text-mist-500">Loading team directory...</p>
        ) : members.length ? (
          <div className="divide-y divide-ink-700">
            {members.map((member, index) => (
              <div key={`${member.user_id || member.display_name || "member"}-${index}`} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-mist-100">{member.display_name || "Team member"}</p>
                  <p className="mt-1 text-[10px] text-mist-500">Joined {member.joined_at ? new Date(member.joined_at).toLocaleDateString() : "date unavailable"}</p>
                </div>
                <StatusPill color={member.role === "owner" || member.role === "admin" ? "green" : "grey"}>{member.role || "member"}</StatusPill>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs leading-5 text-mist-500">No member records were returned yet. Your workspace owner will appear here once the database setup is applied.</p>
        )}
      </Panel>
    </div>
  );
}

/* -------------------------------------------------------
   THREAT MONITOR
------------------------------------------------------- */

function LinkPhishingChecker() {
  const [url, setUrl] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const validUrl = (() => {
    try {
      const parsed = new URL(url.trim());
      return ["http:", "https:"].includes(parsed.protocol) && Boolean(parsed.hostname);
    } catch {
      return false;
    }
  })();

  function analyseLink(event) {
    event.preventDefault();
    setError("");
    setResult(null);

    if (!validUrl) {
      setError("Enter a complete http:// or https:// link.");
      return;
    }

    let parsed;
    try {
      parsed = new URL(url.trim());
    } catch {
      setError("That link could not be interpreted as a valid URL.");
      return;
    }

    // This is a browser-local URL heuristic. It does not visit the submitted site
    // or query threat-intelligence databases.
    const host = parsed.hostname.toLowerCase();
    const fullUrl = parsed.href;
    const findings = [];
    let score = 0;

    const addFinding = (points, title, description, severity = "warning") => {
      score += points;
      findings.push({ points, title, description, severity });
    };

    if (parsed.username || parsed.password || fullUrl.includes("@")) {
      addFinding(
        35,
        "Unexpected @ symbol or embedded credentials",
        "The URL contains user-info syntax. This can make the true destination harder to recognise."
      );
    }

    if (/^(\d{1,3}\.){3}\d{1,3}$/.test(host) || host.startsWith("[")) {
      addFinding(
        25,
        "IP-address destination",
        "The link points directly to an IP address rather than a conventional domain name."
      );
    }

    if (host.includes("xn--")) {
      addFinding(
        25,
        "Internationalised domain encoding",
        "The hostname contains punycode. Inspect the displayed domain carefully for lookalike characters."
      );
    }

    const labels = host.split(".");
    if (labels.length >= 5) {
      addFinding(
        12,
        "Unusually deep subdomain structure",
        `This hostname contains ${labels.length} labels. Long chains can make the actual registered domain less obvious.`
      );
    }

    const hyphens = (host.match(/-/g) || []).length;
    if (hyphens >= 3) {
      addFinding(
        10,
        "Multiple hyphens in hostname",
        "The hostname uses several hyphens. This is not proof of phishing, but it is worth checking the domain carefully."
      );
    }

    if (fullUrl.length > 180) {
      addFinding(
        10,
        "Unusually long URL",
        "The link is very long, which can make its destination and parameters harder to inspect."
      );
    } else if (fullUrl.length > 100) {
      addFinding(
        5,
        "Long URL",
        "The link contains a long address or many parameters. Check that every part is expected."
      );
    }

    const lureTerms = [
      "login", "log-in", "signin", "sign-in", "verify", "verification",
      "secure", "account", "password", "wallet", "payment", "billing",
      "confirm", "update", "authenticate", "recover"
    ];
    const matchedTerms = lureTerms.filter((term) =>
      `${host}${parsed.pathname}${parsed.search}`.toLowerCase().includes(term)
    );
    if (matchedTerms.length) {
      addFinding(
        Math.min(12, matchedTerms.length * 4),
        "Account or payment-related wording",
        `The URL includes wording often used in account or payment prompts: ${matchedTerms.slice(0, 4).join(", ")}. Legitimate services may use these terms too.`
      );
    }

    const brandDomains = [
      ["paypal", "paypal.com"],
      ["google", "google.com"],
      ["microsoft", "microsoft.com"],
      ["apple", "apple.com"],
      ["amazon", "amazon.com"],
      ["facebook", "facebook.com"],
      ["instagram", "instagram.com"],
      ["netflix", "netflix.com"],
    ];
    for (const [brand, officialDomain] of brandDomains) {
      if (host.includes(brand) && host !== officialDomain && !host.endsWith(`.${officialDomain}`)) {
        addFinding(
          25,
          `Possible ${brand} impersonation`,
          `The hostname contains "${brand}" but does not end with the recognised ${officialDomain} domain. Verify the registered domain independently.`
        );
        break;
      }
    }

    const shorteners = ["bit.ly", "tinyurl.com", "t.co", "is.gd", "cutt.ly", "rebrand.ly"];
    if (shorteners.some((domain) => host === domain || host.endsWith(`.${domain}`))) {
      addFinding(
        8,
        "Shortened destination",
        "This is a URL-shortening service, so the final destination is not visible from the link alone."
      );
    }

    if (parsed.protocol === "http:") {
      addFinding(
        8,
        "No HTTPS transport",
        "The link uses HTTP rather than HTTPS. This does not establish phishing, but the connection is not protected by TLS."
      );
    }

    score = Math.min(100, score);
    const riskLevel = score >= 60 ? "high" : score >= 30 ? "medium" : "low";
    const verdict = score >= 60
      ? "High suspicion"
      : score >= 30
        ? "Needs careful review"
        : "Few URL-level warning signs";

    if (!findings.length) {
      findings.push({
        points: 0,
        title: "No obvious URL-pattern warnings",
        description: "This URL did not trigger the limited checks currently available in the browser. That does not mean the destination is legitimate or safe.",
        severity: "info",
      });
    }

    setResult({
      score,
      riskLevel,
      verdict,
      findings,
      checkedUrl: parsed.href,
    });
  }

  return <div className="space-y-5">
    <div className="rounded-2xl border border-signal-400/20 bg-gradient-to-br from-sky-400/[0.08] via-ink-900/90 to-ink-900/80 p-5 sm:p-7">
      <p className="text-[10px] font-semibold tracking-[0.25em] text-signal-400">DEDICATED URL PHISHING CHECK</p>
      <h3 className="mt-3 text-2xl font-semibold text-mist-100">Spot suspicious links before opening them.</h3>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-mist-400">Inspect URL structure for common deception signals, including misleading hostnames, unusual domain patterns and account-bait wording.</p>
      <form onSubmit={analyseLink} className="mt-7">
        <label className="mb-2 block text-xs font-medium text-mist-300">Suspicious or unfamiliar link</label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="url"
            value={url}
            onChange={(event) => { setUrl(event.target.value); setError(""); setResult(null); }}
            maxLength={2048}
            placeholder="https://example.com/login"
            className="min-w-0 flex-1 rounded-xl border border-ink-600 bg-ink-950/80 px-4 py-3 text-sm text-mist-100 outline-none placeholder:text-mist-600 focus:border-signal-400/60"
          />
          <button type="submit" disabled={!validUrl} className="rounded-xl bg-signal-400 px-6 py-3 text-xs font-semibold text-ink-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-40">
            Inspect link →
          </button>
        </div>
      </form>
      {error && <p role="alert" className="mt-4 rounded-xl border border-danger/30 bg-danger/5 p-3 text-xs text-danger">{error}</p>}
    </div>

    {result && <div className="rounded-2xl border border-ink-700 bg-ink-900/80 p-5">
      <p className="text-[10px] font-semibold tracking-[0.2em] text-signal-400">URL PATTERN ASSESSMENT</p>
      <p className="mt-2 break-all text-xs text-mist-500">{result.checkedUrl}</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-[140px_1fr] sm:items-center">
        <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full border-4 border-signal-400/30 bg-ink-950">
          <span className="text-3xl font-semibold text-mist-100">{result.score}</span>
          <span className="mt-1 text-[9px] tracking-widest text-mist-500">/ 100</span>
        </div>
        <div>
          <p className="text-[10px] font-semibold tracking-[0.2em] text-mist-500">ASSESSMENT</p>
          <h4 className="mt-2 text-xl font-semibold text-mist-100">{result.verdict}</h4>
          <p className="mt-2 text-xs leading-5 text-mist-400">
            {result.riskLevel === "high"
              ? "Several URL-level warning signs were detected. Avoid entering credentials or payment information unless you independently verify the destination."
              : result.riskLevel === "medium"
                ? "Some URL-level warning signs were detected. Verify the domain through a trusted source before interacting with it."
                : "Few URL-level warning signs were detected. This limited check cannot establish that the website is safe."}
          </p>
        </div>
      </div>
      <div className="mt-5 rounded-xl border border-ink-700 bg-ink-950/70 p-4">
        <p className="mb-3 text-[10px] font-semibold tracking-wider text-mist-500">PHISHING INDICATORS</p>
        <div className="space-y-3">
          {result.findings.map((finding, index) => (
            <div key={`${finding.title}-${index}`} className="rounded-xl border border-ink-700 bg-ink-900/70 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium text-mist-100">{finding.title}</p>
                <span className="rounded-full border border-ink-600 px-2 py-1 text-[9px] text-mist-400">
                  {finding.severity === "info" ? "INFO" : `+${finding.points} SIGNALS`}
                </span>
              </div>
              <p className="mt-2 text-xs leading-5 text-mist-400">{finding.description}</p>
            </div>
          ))}
        </div>
      </div>
      <p className="mt-4 text-[10px] leading-5 text-mist-500">This is a heuristic URL-pattern assessment, not a live reputation lookup. It does not visit the URL, inspect page content or confirm whether a link is malicious.</p>
      <button type="button" onClick={() => { setUrl(""); setResult(null); setError(""); }} className="mt-4 rounded-xl border border-ink-600 px-4 py-2.5 text-xs text-mist-400 transition hover:border-signal-400/40 hover:text-signal-400">Clear result</button>
    </div>}

    <div className="rounded-xl border border-ink-700 bg-ink-950/50 p-4 text-[11px] leading-5 text-mist-500">
      <p className="font-medium text-mist-300">Privacy & detection limits</p>
      <p className="mt-2">This check runs locally in your browser. The submitted URL is not sent to the SENTRIX backend by this feature. For confirmed threat-intelligence results, a separate server-side phishing endpoint with URLhaus or VirusTotal integration is still required.</p>
    </div>
  </div>;
}

function ThreatMonitor({ scans, historyEnabled }) {
  const records = historyEnabled ? scans : [];
  const high = records.filter(s => ["high", "critical"].includes((s.risk_level || "").toLowerCase()));
  const medium = records.filter(s => (s.risk_level || "").toLowerCase() === "medium");
  const recent = [...records].sort((a,b)=>new Date(b.created_at)-new Date(a.created_at)).slice(0,8);
  return <div className="space-y-5">
    <div className="grid gap-4 md:grid-cols-3">
      <StatCard label="Available scan records" value={historyEnabled ? records.length : "—"} detail={historyEnabled ? "Signed-in account history" : "History is disabled"} icon="◷" />
      <StatCard label="High / critical results" value={historyEnabled ? high.length : "—"} detail="From available scan records" icon="△" delay={0.08} />
      <StatCard label="Medium-risk results" value={historyEnabled ? medium.length : "—"} detail="From available scan records" icon="◎" delay={0.16} />
    </div>
    <Panel><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-[10px] font-semibold tracking-[0.23em] text-signal-400">WORKSPACE THREAT VIEW</p><h3 className="mt-2 text-xl font-semibold text-mist-100">Security signals from connected scans</h3><p className="mt-2 max-w-2xl text-xs leading-6 text-mist-500">The current dashboard can access the signed-in user's saved scan history. It is not a continuous company-wide monitor and does not include every employee's activity.</p></div><StatusPill color="yellow">SCAN HISTORY ONLY</StatusPill></div></Panel>
    {!historyEnabled ? <EmptyFeature icon="◷" title="Security History is off" text="Enable Security History for the signed-in account to view available scan signals here." /> : recent.length ? <Panel><h3 className="font-semibold text-mist-100">Recent scan signals</h3><div className="mt-4 space-y-3">{recent.map((s,i)=>{const risk=(s.risk_level||"unknown").toLowerCase();const color=RISK_COLORS[risk]||RISK_COLORS.unknown;return <div key={s.id||i} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink-700 bg-ink-950/60 p-3"><div className="min-w-0"><p className="truncate text-sm text-mist-200">{s.url||s.normalized_url||"Website scan"}</p><p className="mt-1 text-[10px] text-mist-500">{s.created_at?new Date(s.created_at).toLocaleString():"Date unavailable"}</p></div><span className="rounded-full px-3 py-1 text-[10px] capitalize" style={{color,backgroundColor:`${color}18`}}>{risk}</span></div>})}</div></Panel> : <EmptyFeature icon="⌁" title="No scan signals yet" text="Saved website scan results will appear here when available." />}
    <Panel><h3 className="font-semibold text-mist-100">What is not included yet</h3><ul className="mt-3 space-y-2 text-xs leading-5 text-mist-500"><li>• Continuous endpoint or network monitoring.</li><li>• Central incident intake and alert rules.</li><li>• A workspace-wide feed covering all employees.</li></ul><p className="mt-3 text-[10px] text-mist-600">Those capabilities require additional telemetry and backend services.</p></Panel>
  </div>;
}

/* -------------------------------------------------------
   ACTIVITY LOGS
------------------------------------------------------- */

function ActivityLogs({ scans, historyEnabled }) {
  const [query, setQuery] = useState("");
  const rows = useMemo(() => (historyEnabled ? scans : []).filter(s => `${s.url||""} ${s.normalized_url||""} ${s.risk_level||""}`.toLowerCase().includes(query.toLowerCase())), [scans,historyEnabled,query]);
  function exportCsv() {
    const header = ["URL","Risk level","Score","Created at"];
    const csv = [header,...rows.map(s=>[s.url||s.normalized_url||"",s.risk_level||"unknown",s.score??"",s.created_at||""])].map(row=>row.map(v=>`"${String(v).replaceAll('"','""')}"`).join(",")).join("\n");
    const blob = new Blob([csv],{type:"text/csv;charset=utf-8;"}); const link=document.createElement("a"); const href=URL.createObjectURL(blob); link.href=href; link.download="sentrix-available-scan-history.csv"; link.click(); URL.revokeObjectURL(href);
  }
  return <div className="space-y-5">
    <Panel><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-[10px] font-semibold tracking-[0.23em] text-signal-400">AVAILABLE RECORDS</p><h3 className="mt-2 text-xl font-semibold text-mist-100">Activity logs</h3><p className="mt-2 text-xs leading-5 text-mist-500">This view contains only the signed-in user's saved website scans, not a complete employee or workspace audit trail.</p></div><StatusPill color="yellow">USER SCAN HISTORY</StatusPill></div></Panel>
    {!historyEnabled ? <EmptyFeature icon="◷" title="Scan history is switched off" text="Enable Security History in your account settings to view saved scans." /> : <Panel><div className="flex flex-col gap-3 sm:flex-row"><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Filter by URL or risk level…" className="min-w-0 flex-1 rounded-xl border border-ink-600 bg-ink-950 px-4 py-3 text-xs text-mist-100 outline-none focus:border-signal-400/50"/><button onClick={exportCsv} disabled={!rows.length} className="rounded-xl border border-signal-400/30 px-4 py-3 text-xs text-signal-300 hover:bg-signal-400/10 disabled:opacity-40">Export visible rows ↓</button></div><p className="mt-3 text-[10px] text-mist-500">{rows.length} matching record(s) · CSV is generated in this browser.</p>{rows.length ? <div className="mt-4 space-y-2">{rows.map((s,i)=>{const risk=(s.risk_level||"unknown").toLowerCase();const color=RISK_COLORS[risk]||RISK_COLORS.unknown;return <div key={s.id||i} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink-700 bg-ink-950/60 p-3"><div className="min-w-0"><p className="truncate text-sm text-mist-200">{s.url||s.normalized_url||"Website scan"}</p><p className="mt-1 text-[10px] text-mist-500">{s.created_at?new Date(s.created_at).toLocaleString():"Date unavailable"} · Score: {s.score??"—"}</p></div><span className="rounded-full px-3 py-1 text-[10px] capitalize" style={{color,backgroundColor:`${color}18`}}>{risk}</span></div>})}</div> : <p className="mt-6 text-center text-xs text-mist-500">No records match this filter.</p>}</Panel>}
    <Panel><h3 className="font-semibold text-mist-100">Workspace audit trail</h3><p className="mt-2 text-xs leading-6 text-mist-500">A true company-wide audit log needs workspace-scoped backend events, actor identities and role-based access. This frontend does not fabricate those events.</p><div className="mt-4"><StatusPill color="yellow">BACKEND AUDIT EVENTS NOT CONNECTED</StatusPill></div></Panel>
  </div>;
}

/* -------------------------------------------------------
   SECURITY CENTRE
------------------------------------------------------- */

function SecurityCentre({ scans, historyEnabled }) {
  return (
    <div className="space-y-5">
      <DailyTipCard />
      <BusinessInsights scans={scans} historyEnabled={historyEnabled} />

      <Panel>
        <p className="text-[10px] font-semibold tracking-[0.23em] text-signal-400">
          ORGANISATIONAL CHECKLIST
        </p>

        <h3 className="mt-2 text-xl font-semibold text-mist-100">
          Build a stronger security routine.
        </h3>

        <div className="mt-5 space-y-3">
          {[
            "Use individual accounts for every team member.",
            "Enable multi-factor authentication.",
            "Review access permissions periodically.",
            "Keep business software updated.",
            "Maintain tested backups.",
            "Create a clear incident-reporting process.",
          ].map((item, index) => (
            <div
              key={item}
              className="flex items-center gap-3 rounded-xl border border-ink-700 bg-ink-950/50 p-3"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-signal-400/20 bg-signal-400/10 text-xs text-signal-400">
                0{index + 1}
              </span>

              <p className="text-xs leading-5 text-mist-300">{item}</p>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}

/* -------------------------------------------------------
   SETTINGS
------------------------------------------------------- */

function BusinessLocalPreferences() {
  const [securityAlerts,setSecurityAlerts]=useState(true);
  const [weeklyDigest,setWeeklyDigest]=useState(false);
  const [memberNotices,setMemberNotices]=useState(true);
  useEffect(()=>{try{const v=JSON.parse(localStorage.getItem("sentrix_business_preferences")||"{}");if(typeof v.securityAlerts==="boolean")setSecurityAlerts(v.securityAlerts);if(typeof v.weeklyDigest==="boolean")setWeeklyDigest(v.weeklyDigest);if(typeof v.memberNotices==="boolean")setMemberNotices(v.memberNotices);}catch{}},[]);
  function update(key,value){const next={securityAlerts,weeklyDigest,memberNotices,[key]:value};try{localStorage.setItem("sentrix_business_preferences",JSON.stringify(next));}catch{}if(key==="securityAlerts")setSecurityAlerts(value);if(key==="weeklyDigest")setWeeklyDigest(value);if(key==="memberNotices")setMemberNotices(value);}
  const options=[["securityAlerts","Security alert preference",securityAlerts,"Local preference only; alert delivery is not connected."],["weeklyDigest","Weekly workspace summary",weeklyDigest,"Email scheduling is not connected."],["memberNotices","Team activity reminders",memberNotices,"Does not create or retrieve employee activity logs."]];
  return <Panel><p className="text-[10px] font-semibold tracking-[0.23em] text-signal-400">WORKSPACE PREFERENCES</p><h3 className="mt-2 text-xl font-semibold text-mist-100">Notifications & preferences</h3><p className="mt-2 text-xs leading-5 text-mist-500">These settings are stored in this browser only. They do not change server-side workspace policy or send notifications yet.</p><div className="mt-4 space-y-3">{options.map(([key,label,value,desc])=><label key={key} className="flex items-center justify-between gap-4 rounded-xl border border-ink-700 bg-ink-950/60 p-4"><span><span className="block text-sm text-mist-200">{label}</span><span className="mt-1 block text-[10px] leading-5 text-mist-500">{desc}</span></span><input type="checkbox" checked={value} onChange={e=>update(key,e.target.checked)} className="h-4 w-4 accent-cyan-400"/></label>)}</div></Panel>;
}

function WorkspaceSettings({ workspace, role, user }) {
  const displayName =
    user?.user_metadata?.full_name?.trim() || "Workspace user";

  return (
    <div className="space-y-5">
      <Panel>
        <p className="text-[10px] font-semibold tracking-[0.23em] text-signal-400">
          ORGANISATION DETAILS
        </p>

        <h3 className="mt-2 text-xl font-semibold text-mist-100">
          Workspace information
        </h3>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-ink-700 bg-ink-950/60 p-4">
            <p className="text-[10px] tracking-wider text-mist-500">
              WORKSPACE NAME
            </p>

            <p className="mt-2 text-sm text-mist-100">
              {workspace?.name || "Not available"}
            </p>
          </div>

          <div className="rounded-xl border border-ink-700 bg-ink-950/60 p-4">
            <p className="text-[10px] tracking-wider text-mist-500">
              WORKSPACE TYPE
            </p>

            <p className="mt-2 text-sm capitalize text-mist-100">
              {workspace?.type || "Business"}
            </p>
          </div>

          <div className="rounded-xl border border-ink-700 bg-ink-950/60 p-4">
            <p className="text-[10px] tracking-wider text-mist-500">
              YOUR ROLE
            </p>

            <p className="mt-2 text-sm capitalize text-mist-100">
              {role || "Not available"}
            </p>
          </div>

          <div className="rounded-xl border border-ink-700 bg-ink-950/60 p-4">
            <p className="text-[10px] tracking-wider text-mist-500">
              CREATED
            </p>

            <p className="mt-2 text-sm text-mist-100">
              {workspace?.created_at
                ? new Date(workspace.created_at).toLocaleDateString()
                : "Not available"}
            </p>
          </div>
        </div>
      </Panel>

      <Panel>
        <p className="text-[10px] font-semibold tracking-[0.23em] text-signal-400">
          ACCOUNT
        </p>

        <h3 className="mt-2 text-xl font-semibold text-mist-100">
          Your account
        </h3>

        <div className="mt-5 space-y-3">
          <div className="rounded-xl border border-ink-700 bg-ink-950/60 p-4">
            <p className="text-[10px] tracking-wider text-mist-500">
              DISPLAY NAME
            </p>

            <p className="mt-2 text-sm text-mist-100">{displayName}</p>
          </div>

          <div className="rounded-xl border border-ink-700 bg-ink-950/60 p-4">
            <p className="text-[10px] tracking-wider text-mist-500">
              EMAIL
            </p>

            <p className="mt-2 break-all text-sm text-mist-100">
              {user?.email || "Not available"}
            </p>
          </div>
        </div>
      </Panel>

      <Panel>
        <p className="text-[10px] font-semibold tracking-[0.23em] text-signal-400">
          APPEARANCE
        </p>

        <h3 className="mt-2 text-xl font-semibold text-mist-100">
          Dashboard appearance
        </h3>

        <p className="mt-2 text-xs leading-6 text-mist-500">
          SENTRIX currently uses its default dark navy and cyan theme.
          Appearance customisation is not connected yet.
        </p>

        <div className="mt-4 flex items-center gap-3 rounded-xl border border-ink-700 bg-ink-950/60 p-4">
          <div className="h-8 w-8 rounded-lg border border-signal-400/30 bg-signal-400/20" />
          <div>
            <p className="text-xs text-mist-200">SENTRIX Dark</p>
            <p className="mt-1 text-[10px] text-mist-500">
              Default workspace theme
            </p>
          </div>

          <span className="ml-auto">
            <StatusPill color="green">ACTIVE</StatusPill>
          </span>
        </div>
      </Panel>

      <BusinessLocalPreferences />
    </div>
  );
}

/* -------------------------------------------------------
   BUG REPORT PANEL
------------------------------------------------------- */

function BugReportPanel({ onClose }) {
  const [description, setDescription] = useState("");

  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 12, scale: 0.98 }}
      className="absolute bottom-16 right-0 z-50 w-[min(360px,calc(100vw-32px))] overflow-hidden rounded-2xl border border-signal-400/20 bg-[#081321]/95 p-5 shadow-[0_20px_80px_rgba(0,0,0,.5)] backdrop-blur-2xl"
    >
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.2em] text-signal-400">
            SENTRIX FEEDBACK
          </p>

          <h3 className="mt-1 text-lg font-semibold text-mist-100">
            Report a bug
          </h3>
        </div>

        <button
          onClick={onClose}
          className="rounded-lg px-2 py-1 text-mist-500 transition hover:bg-ink-700 hover:text-mist-100"
        >
          ✕
        </button>
      </div>

      <p className="mb-4 text-xs leading-5 text-mist-500">
        Tell us what went wrong. Screenshot capture and report submission will
        be connected when the reporting backend is ready.
      </p>

      <label className="mb-2 block text-xs text-mist-300">
        Describe the problem
      </label>

      <textarea
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        rows={4}
        maxLength={2000}
        placeholder="What happened? What did you expect to happen?"
        className="w-full resize-none rounded-xl border border-ink-600 bg-ink-950/80 p-3 text-sm text-mist-100 outline-none transition placeholder:text-mist-600 focus:border-signal-400/50"
      />

      <div className="mt-3 rounded-xl border border-ink-700 bg-ink-950/60 p-3">
        <div className="flex items-center gap-2 text-xs text-mist-300">
          <span className="text-signal-400">▧</span>
          Screenshot attachment
        </div>

        <p className="mt-1 text-[10px] leading-5 text-mist-500">
          Screenshot preview and capture will be added with the reporting service.
        </p>
      </div>

      <button
        disabled={!description.trim()}
        onClick={() =>
          window.alert(
            "The report interface is ready. Sending reports will be enabled when the backend is connected."
          )
        }
        className="mt-4 w-full rounded-xl bg-signal-400 px-4 py-3 text-xs font-semibold text-ink-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Prepare report
      </button>
    </motion.div>
  );
}

/* -------------------------------------------------------
   PROFILE MENU
------------------------------------------------------- */

function ProfileMenu({ user, onClose, onNavigate, onSignOut }) {
  const name =
    user?.user_metadata?.full_name?.trim() || "Workspace user";

  const options = [
    {
      label: "Profile",
      icon: "♙",
      action: () => onNavigate("settings"),
    },
    {
      label: "Workspace settings",
      icon: "⚙",
      action: () => onNavigate("settings"),
    },
    {
      label: "Security Centre",
      icon: "✳",
      action: () => onNavigate("security"),
    },
    {
      label: "Switch workspace",
      icon: "⇄",
      action: () => window.location.assign("/"),
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 9, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 7, scale: 0.98 }}
      transition={{ duration: 0.18 }}
      className="absolute right-0 top-12 z-50 w-60 overflow-hidden rounded-2xl border border-ink-600/80 bg-[#081321]/95 p-2 shadow-[0_20px_70px_rgba(0,0,0,.5)] backdrop-blur-2xl"
    >
      <div className="mb-2 flex items-center gap-3 rounded-xl bg-white/[0.035] p-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-full border border-signal-400/30 bg-signal-400/10 text-signal-400">
          {name.charAt(0).toUpperCase()}
        </div>

        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-mist-100">{name}</p>
          <p className="text-[10px] text-mist-500">Business workspace</p>
        </div>
      </div>

      {options.map((option) => (
        <button
          key={option.label}
          onClick={() => {
            option.action();
            onClose();
          }}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs text-mist-400 transition hover:bg-white/[0.06] hover:text-mist-100"
        >
          <span className="w-5 text-center">{option.icon}</span>
          {option.label}
        </button>
      ))}

      <div className="my-2 h-px bg-ink-700" />

      <button
        onClick={onSignOut}
        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs text-danger transition hover:bg-danger/10"
      >
        <span className="w-5 text-center">↪</span>
        Log out
      </button>
    </motion.div>
  );
}

/* -------------------------------------------------------
   FEATURE PANEL
------------------------------------------------------- */

function FeaturePanel({
  selected,
  scans,
  historyEnabled,
  workspace,
  role,
  user,
  workspaceId,
  onBack,
  onNavigate,
}) {
  const content = {
    global: { eyebrow: "GLOBAL INTELLIGENCE", title: <>SENTRIX <Highlight>GLOBAL.</Highlight></>, description: "Explore global intelligence and privacy-safe organisation telemetry." },
    ai: { eyebrow: "CYBERSECURITY ASSISTANT", title: <>SENTRIX <Highlight>AI.</Highlight></>, description: "Ask questions and understand security findings with available workspace context." },
    learning: { eyebrow: "CYBERSECURITY ACADEMY", title: <>Learning <Highlight>Centre.</Highlight></>, description: "Build team awareness through structured cybersecurity lessons." },
    website: {
      eyebrow: "WEBSITE PROTECTION",
      title: <>Website <Highlight>Security.</Highlight></>,
      description:
        "Review website security signals and available threat-intelligence findings.",
    },
    phishing: {
      eyebrow: "LINK PROTECTION",
      title: <>Anti-<Highlight>Phishing.</Highlight></>,
      description: "Check unfamiliar website links using the existing SENTRIX analysis engine.",
    },
    threats: {
      eyebrow: "THREAT INTELLIGENCE",
      title: <>Threat <Highlight>Monitor.</Highlight></>,
      description:
        "A central view for relevant threats, security alerts and incident information.",
    },
    team: {
      eyebrow: "PEOPLE & ACCESS",
      title: <>Team <Highlight>Management.</Highlight></>,
      description:
        "Manage organisation access and build a stronger security culture across your team.",
    },
    activity: {
      eyebrow: "ORGANISATION RECORDS",
      title: <>Activity <Highlight>Logs.</Highlight></>,
      description:
        "Review available scan records and understand your workspace activity.",
    },
    security: {
      eyebrow: "SECURITY IMPROVEMENT",
      title: <>Security <Highlight>Centre.</Highlight></>,
      description:
        "Practical recommendations to improve your organisation's security practices.",
    },
    settings: {
      eyebrow: "PREFERENCES",
      title: <>Workspace <Highlight>Settings.</Highlight></>,
      description:
        "Review your business workspace and account information.",
    },
  };

  const item = content[selected];

  if (!item) return null;

  return (
    <motion.section
      key={selected}
      initial={{ opacity: 0, y: 22, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -14, scale: 0.985 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="relative min-h-[570px] overflow-hidden rounded-3xl border border-signal-400/20 bg-ink-900/85 p-6 shadow-[0_0_70px_rgba(6,182,212,0.08)] backdrop-blur-2xl sm:p-9"
    >
      <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-signal-400/10 blur-[90px]" />

      <div className="relative">
        <button
          onClick={onBack}
          className="mb-10 flex items-center gap-2 text-xs text-mist-400 transition hover:text-signal-400"
        >
          ← Back to overview
        </button>

        <p className="mb-3 text-[10px] font-semibold tracking-[0.28em] text-signal-400">
          {item.eyebrow}
        </p>

        <h2 className="text-4xl font-semibold tracking-tight text-mist-100 sm:text-5xl">
          {item.title}
        </h2>

        <p className="mt-4 max-w-2xl text-sm leading-7 text-mist-400">
          {item.description}
        </p>

        <div className="mt-12">
          {selected === "global" && <SentrixGlobal mode="business" />}
          {selected === "ai" && <SentrixAI mode="business" scans={scans} />}
          {selected === "learning" && <LearningCentre mode="business" />}
          {selected === "website" && <WebsiteAnalyzer />}

          {selected === "phishing" && <LinkPhishingChecker />}

          {selected === "threats" && <ThreatMonitorFeature mode="business" workspaceId={workspaceId} />}

          {selected === "team" && (
            <TeamManagement workspace={workspace} role={role} />
          )}

          {selected === "activity" && (
            <ActivityLogs
              scans={scans}
              historyEnabled={historyEnabled}
            />
          )}

          {selected === "security" && (
            <SecurityCentreFeature
              mode="business"
              onOpenAI={() => onNavigate("ai")}
              onOpenLearning={() => onNavigate("learning")}
            />
          )}

          {selected === "settings" && (
            <WorkspaceSettings
              workspace={workspace}
              role={role}
              user={user}
            />
          )}
        </div>
      </div>
    </motion.section>
  );
}

/* -------------------------------------------------------
   MAIN BUSINESS DASHBOARD
------------------------------------------------------- */

export default function BusinessDashboard() {
  const navigate = useNavigate();
  const location = useLocation();

  const workspaceId = location.state?.workspaceId || null;
  const initialWorkspaceName = location.state?.workspaceName || "";
  const initialRole = location.state?.role || "";

  const [selected, setSelected] = useState("overview");
  const [hoverTheme, setHoverTheme] = useState("default");

  const [user, setUser] = useState(null);
  const [workspace, setWorkspace] = useState(
    initialWorkspaceName
      ? {
          id: workspaceId,
          name: initialWorkspaceName,
          type: "business",
        }
      : null
  );

  const [role, setRole] = useState(initialRole);
  const [scans, setScans] = useState([]);
  const [historyEnabled, setHistoryEnabled] = useState(false);

  const [loading, setLoading] = useState(true);
  const [dataError, setDataError] = useState("");

  const [profileOpen, setProfileOpen] = useState(false);
  const [bugOpen, setBugOpen] = useState(false);
  const [showCookiePrank, setShowCookiePrank] = useState(false);

  const closeCookiePrank = useCallback(() => {
    setShowCookiePrank(false);
  }, []);

  /* First-visit privacy introduction */
  useEffect(() => {
    try {
      const alreadySeen = localStorage.getItem(
        "sentrix_privacy_intro_seen"
      );

      if (!alreadySeen) {
        localStorage.setItem("sentrix_privacy_intro_seen", "true");
        setShowCookiePrank(true);
      }
    } catch (error) {
      console.warn("Could not access browser storage:", error);
      setShowCookiePrank(true);
    }
  }, []);

  /* Load authenticated user, workspace and personal scan history. */
  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      setLoading(true);
      setDataError("");

      try {
        const {
          data: { user: currentUser },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError) throw authError;
        if (!active) return;

        if (!currentUser) {
          navigate("/access", {
            replace: true,
            state: { workspace: "business" },
          });
          return;
        }

        setUser(currentUser);

        let resolvedWorkspaceId = workspaceId;

        if (!resolvedWorkspaceId) {
          const { data: memberships, error: membershipError } = await supabase
            .from("workspace_members")
            .select("workspace_id,role,joined_at,workspaces!inner(id,type)")
            .eq("user_id", currentUser.id)
            .eq("workspaces.type", "business")
            .order("joined_at", { ascending: false })
            .limit(10);

          if (membershipError) throw membershipError;

          const businessMembership = (memberships || [])[0];

          if (businessMembership) {
            resolvedWorkspaceId = businessMembership.workspace_id;
            if (active) setRole(businessMembership.role || "");
          }
        }

        if (resolvedWorkspaceId) {
          const { data: workspaceData, error: workspaceError } = await supabase
            .from("workspaces")
            .select("id,name,type,created_at")
            .eq("id", resolvedWorkspaceId)
            .maybeSingle();

          if (workspaceError) throw workspaceError;

          if (workspaceData && workspaceData.type === "business" && active) {
            setWorkspace(workspaceData);
          } else if (active) {
            setWorkspace(null);
          }

          const { data: membershipData, error: membershipError } =
            await supabase
              .from("workspace_members")
              .select("workspace_id,role,joined_at")
              .eq("workspace_id", resolvedWorkspaceId)
              .eq("user_id", currentUser.id)
              .maybeSingle();

          if (membershipError) throw membershipError;

          if (active && membershipData) {
            setRole(membershipData.role || "");
          }
        }

        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("history_enabled")
          .eq("id", currentUser.id)
          .maybeSingle();

        if (profileError) throw profileError;

        const enabled = profile?.history_enabled === true;

        if (!active) return;

        setHistoryEnabled(enabled);

        if (enabled) {
          const { data: history, error: historyError } = await supabase
            .from("scan_history")
            .select("id,url,normalized_url,risk_level,score,created_at")
            .eq("user_id", currentUser.id)
            .order("created_at", { ascending: false })
            .limit(200);

          if (historyError) throw historyError;
          if (!active) return;

          setScans(history || []);
        } else {
          setScans([]);
        }
      } catch (error) {
        console.error("Business dashboard loading error:", error);

        if (active) {
          setDataError(
            "We couldn't load all your workspace data. Please refresh and try again."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, [navigate, workspaceId]);

  const averageScore = useMemo(() => {
    const scored = scans.filter((scan) => Number.isFinite(scan.score));

    if (!scored.length) return "—";

    return Math.round(
      scored.reduce((sum, scan) => sum + scan.score, 0) / scored.length
    );
  }, [scans]);

  const highRiskCount = useMemo(
    () =>
      scans.filter((scan) =>
        ["high", "critical"].includes((scan.risk_level || "").toLowerCase())
      ).length,
    [scans]
  );

  const greetingName =
    user?.user_metadata?.full_name?.trim()?.split(" ")[0] || "there";

  const workspaceName =
    workspace?.name || initialWorkspaceName || "Business workspace";

  function goTo(id) {
    setSelected(id);
    setProfileOpen(false);
    setHoverTheme(id === "overview" ? "default" : id);
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Sign-out error:", error);
      setDataError("We couldn't sign you out. Please try again.");
      return;
    }

    navigate("/");
  }

  return (
    <div
      className="relative min-h-screen overflow-hidden bg-ink-950 text-mist-100"
      onMouseLeave={() =>
        setHoverTheme(selected === "overview" ? "default" : selected)
      }
    >
      <style>{`
        .dashboard-grid {
          background-image:
            linear-gradient(rgba(83,132,174,.055) 1px, transparent 1px),
            linear-gradient(90deg, rgba(83,132,174,.055) 1px, transparent 1px);
          background-size: 58px 58px;
          animation: grid-drift 28s linear infinite;
          mask-image: linear-gradient(to bottom, black, transparent 95%);
        }

        .ambient-orb {
          position: absolute;
          width: 440px;
          height: 440px;
          border-radius: 9999px;
          filter: blur(110px);
          opacity: .65;
          background: rgba(0,150,190,.12);
          transition: background 1.2s ease;
          will-change: transform;
        }

        .orb-one {
          left: -150px;
          top: 7%;
          animation: orb-one 19s ease-in-out infinite alternate;
        }

        .orb-two {
          right: -180px;
          top: 20%;
          width: 510px;
          height: 510px;
          animation: orb-two 22s ease-in-out infinite alternate;
        }

        .orb-three {
          left: 38%;
          bottom: -240px;
          width: 370px;
          height: 370px;
          animation: orb-three 20s ease-in-out infinite alternate;
        }

        .ambient-particle {
          position: absolute;
          border-radius: 9999px;
          background: #67e8f9;
          opacity: .42;
          box-shadow: 0 0 12px rgba(34,211,238,.65);
          animation: particle-rise linear infinite;
        }

        .network-lines {
          position: absolute;
          inset: 0;
          height: 100%;
          width: 100%;
          opacity: .24;
        }

        .network-lines path {
          fill: none;
          stroke: #22d3ee;
          stroke-width: 1;
          stroke-dasharray: 5 12;
          animation: network-flow 18s linear infinite;
        }

        .network-lines circle {
          fill: #67e8f9;
          filter: drop-shadow(0 0 5px #22d3ee);
          animation: node-pulse 3s ease-in-out infinite alternate;
        }

        .light-sweep {
          position: absolute;
          top: 0;
          bottom: 0;
          left: -30%;
          width: 24%;
          transform: skewX(-22deg);
          background: linear-gradient(90deg, transparent, rgba(34,211,238,.045), transparent);
          animation: light-sweep 14s ease-in-out infinite;
        }

        .stat-card {
          box-shadow: 0 12px 45px rgba(0,0,0,.12);
          transition: border-color .35s ease, box-shadow .35s ease;
        }

        .stat-card:hover {
          border-color: rgba(34,211,238,.38);
          box-shadow: 0 14px 50px rgba(6,182,212,.09);
        }

        .stat-line {
          animation: line-glow 4s ease-in-out infinite;
        }

        .graph-line {
          stroke-dasharray: 600;
          stroke-dashoffset: 600;
          animation: draw-graph 1.8s ease forwards .2s;
        }

        .donut-chart {
          animation: donut-appear .9s cubic-bezier(.2,.8,.2,1) both;
          box-shadow: 0 0 35px rgba(34,211,238,.08);
        }

        .feature-card {
          transition:
            background-color .5s ease,
            border-color .5s ease,
            box-shadow .5s ease;
        }

        .feature-card:hover {
          box-shadow: 0 12px 45px rgba(6,182,212,.08);
        }

        @keyframes grid-drift {
          to { background-position: 58px 58px; }
        }

        @keyframes orb-one {
          to { transform: translate3d(160px,90px,0) scale(1.16); }
        }

        @keyframes orb-two {
          to { transform: translate3d(-150px,100px,0) scale(1.13); }
        }

        @keyframes orb-three {
          to { transform: translate3d(100px,-100px,0); }
        }

        @keyframes particle-rise {
          0% { transform: translate3d(0,30px,0); opacity: 0; }
          15% { opacity: .48; }
          80% { opacity: .32; }
          100% { transform: translate3d(35px,-120px,0); opacity: 0; }
        }

        @keyframes network-flow {
          to { stroke-dashoffset: -180; }
        }

        @keyframes node-pulse {
          from { opacity: .3; }
          to { opacity: 1; }
        }

        @keyframes light-sweep {
          0%, 20% { left: -30%; opacity: 0; }
          35% { opacity: 1; }
          70% { opacity: .5; }
          100% { left: 120%; opacity: 0; }
        }

        @keyframes line-glow {
          0%, 100% { opacity: .25; }
          50% { opacity: 1; }
        }

        @keyframes draw-graph {
          to { stroke-dashoffset: 0; }
        }

        @keyframes donut-appear {
          from { opacity: 0; transform: scale(.82) rotate(-35deg); }
          to { opacity: 1; transform: scale(1) rotate(0); }
        }

        @media (prefers-reduced-motion: reduce) {
          .dashboard-grid, .ambient-orb, .ambient-particle,
          .light-sweep, .network-lines path, .network-lines circle,
          .stat-line, .graph-line, .donut-chart {
            animation: none !important;
          }
        }
      `}</style>

      <Background theme={hoverTheme} />

      <div className="relative z-10 flex min-h-screen">
        {/* DESKTOP SIDEBAR */}
        <aside className="hidden w-[248px] shrink-0 border-r border-ink-700/70 bg-ink-950/65 px-5 py-7 backdrop-blur-2xl lg:flex lg:flex-col">
          <button
            onClick={() => goTo("overview")}
            className="mb-12 flex items-center gap-3 text-left transition hover:opacity-80"
            title="Return to dashboard"
          >
            <Logo />
          </button>

          <p className="mb-4 px-3 text-[9px] font-semibold tracking-[0.25em] text-mist-500">
            BUSINESS WORKSPACE
          </p>

          <nav className="space-y-1">
            {NAV.map((item) => (
              <button
                key={item.id}
                onClick={() => goTo(item.id)}
                onMouseEnter={() =>
                  setHoverTheme(item.id === "overview" ? "default" : item.id)
                }
                onMouseLeave={() =>
                  setHoverTheme(selected === "overview" ? "default" : selected)
                }
                className={`group relative flex w-full items-center gap-3 overflow-hidden rounded-xl border px-3 py-3 text-left text-sm transition-all duration-300 ${
                  selected === item.id
                    ? "border-signal-400/20 bg-signal-400/10 text-signal-400 shadow-[0_0_24px_rgba(34,211,238,.07)]"
                    : "border-transparent text-mist-500 hover:bg-ink-800/70 hover:text-mist-100"
                }`}
              >
                {selected === item.id && (
                  <motion.span
                    layoutId="business-active-nav-indicator"
                    className="absolute bottom-2 left-0 top-2 w-[2px] rounded-full bg-signal-400"
                  />
                )}

                <span className="w-5 text-center text-base">{item.icon}</span>
                <span>{item.label}</span>

                {selected === item.id && (
                  <span className="ml-auto h-1.5 w-1.5 rounded-full bg-signal-400 shadow-[0_0_9px_#22d3ee]" />
                )}
              </button>
            ))}
          </nav>

          <div className="mt-auto rounded-2xl border border-ink-700 bg-ink-900/70 p-4">
            <div className="mb-3 flex items-center gap-2">
              <span className="h-2 w-2 animate-pulse rounded-full bg-good" />
              <span className="text-[10px] font-semibold tracking-widest text-mist-400">
                WORKSPACE STATUS
              </span>
            </div>

            <p className="truncate text-xs font-medium text-mist-200">
              {workspaceName}
            </p>

            <p className="mt-2 text-xs leading-5 text-mist-500">
              Your business security workspace is ready.
            </p>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="min-w-0 flex-1 px-4 py-5 sm:px-7 sm:py-7 xl:px-10">
          <header className="mb-8 flex items-center justify-between gap-4 border-b border-ink-700/60 pb-5">
            <button
              onClick={() => goTo("overview")}
              className="flex items-center gap-3 transition hover:opacity-80 lg:hidden"
              title="Return to dashboard"
            >
              <Logo />
            </button>

            <div className="hidden min-w-0 lg:block">
              <p className="text-[10px] font-semibold tracking-[0.25em] text-mist-500">
                SENTRIX / BUSINESS
              </p>

              <p className="mt-1 truncate text-xs text-mist-400">
                {workspaceName} · Organisation security overview
              </p>
            </div>

            <div className="relative flex items-center gap-3">
              <div className="hidden min-w-0 text-right sm:block">
                <p className="text-xs font-medium text-mist-200">
                  {greetingName}
                </p>

                <p className="mt-1 max-w-40 truncate text-[10px] text-mist-500">
                  {workspaceName}
                </p>
              </div>

              <ThemeToggle />
              <button
                onClick={() => setProfileOpen((value) => !value)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-signal-400/30 bg-signal-400/10 text-sm text-signal-400 transition hover:border-signal-400/60 hover:bg-signal-400/20"
                aria-label="Open profile menu"
              >
                {greetingName.charAt(0).toUpperCase()}
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <ProfileMenu
                    user={user}
                    onClose={() => setProfileOpen(false)}
                    onNavigate={goTo}
                    onSignOut={signOut}
                  />
                )}
              </AnimatePresence>
            </div>
          </header>

          {/* MOBILE NAVIGATION */}
          <div className="mb-6 flex gap-2 overflow-x-auto pb-2 lg:hidden">
            {NAV.map((item) => (
              <button
                key={item.id}
                onClick={() => goTo(item.id)}
                onMouseEnter={() =>
                  setHoverTheme(item.id === "overview" ? "default" : item.id)
                }
                onMouseLeave={() =>
                  setHoverTheme(selected === "overview" ? "default" : selected)
                }
                className={`shrink-0 rounded-full border px-3 py-2 text-xs transition ${
                  selected === item.id
                    ? "border-signal-400/40 bg-signal-400/10 text-signal-400"
                    : "border-ink-700 bg-ink-900/70 text-mist-500"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {dataError && (
            <div className="mb-6 rounded-xl border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger">
              {dataError}
            </div>
          )}

          {loading ? (
            <div className="flex min-h-[60vh] flex-col items-center justify-center">
              <div className="h-10 w-10 animate-spin rounded-full border-2 border-ink-600 border-t-signal-400" />

              <p className="mt-5 text-xs tracking-widest text-mist-500">
                INITIALISING YOUR BUSINESS WORKSPACE
              </p>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              {selected === "overview" ? (
                <motion.div
                  key="business-overview"
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.35 }}
                >
                  {!workspace && (
                    <BusinessWorkspaceSetup
                      onWorkspaceReady={(newWorkspace, newRole) => {
                        setWorkspace(newWorkspace);
                        setRole(newRole);
                        setSelected("overview");
                      }}
                    />
                  )}

                  {/* HERO */}
                  <div className="mb-9">
                    <p className="mb-3 text-[10px] font-semibold tracking-[0.3em] text-signal-400">
                      BUSINESS SECURITY OVERVIEW
                    </p>

                    <h1 className="text-4xl font-semibold leading-tight tracking-tight text-mist-100 sm:text-5xl">
                      Protect your organisation.{" "}
                      <Highlight>Stay ahead.</Highlight>
                    </h1>

                    <p className="mt-4 max-w-2xl text-sm leading-7 text-mist-500">
                      Welcome {greetingName}. Here's an overview of your
                      business workspace and the security activity currently
                      available to your account.
                    </p>
                  </div>

                  {/* WORKSPACE SUMMARY */}
                  <div className="mb-7 flex flex-col justify-between gap-4 rounded-2xl border border-signal-400/20 bg-signal-400/5 p-5 sm:flex-row sm:items-center">
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold tracking-[0.22em] text-signal-400">
                        CURRENT ORGANISATION
                      </p>

                      <h2 className="mt-2 truncate text-xl font-semibold text-mist-100">
                        {workspaceName}
                      </h2>

                      <p className="mt-1 text-xs text-mist-500">
                        Business workspace · Your role: {role || "Member"}
                      </p>
                    </div>

                    <button
                      onClick={() => goTo("settings")}
                      className="shrink-0 rounded-xl border border-signal-400/30 px-4 py-2.5 text-xs text-signal-400 transition hover:bg-signal-400/10"
                    >
                      Workspace settings →
                    </button>
                  </div>

                  {/* METRICS */}
                  <div className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard
                      label="Your saved scans"
                      value={historyEnabled ? scans.length : "—"}
                      detail={
                        historyEnabled
                          ? "Saved under your account"
                          : "History not enabled"
                      }
                      icon="◎"
                      delay={0.05}
                    />

                    <StatCard
                      label="Your average score"
                      value={historyEnabled ? averageScore : "—"}
                      detail="Across your saved scans"
                      icon="⌁"
                      delay={0.12}
                    />

                    <StatCard
                      label="Your high / critical risks"
                      value={historyEnabled ? highRiskCount : "—"}
                      detail="In your saved scan history"
                      icon="△"
                      delay={0.19}
                    />

                    <StatCard
                      label="Workspace role"
                      value={role || "—"}
                      detail="Your current access level"
                      icon="♙"
                      delay={0.26}
                    />
                  </div>

                  {/* DATA SCOPE NOTICE */}
                  <div className="mb-7 rounded-2xl border border-ink-700 bg-ink-900/60 p-4">
                    <p className="text-xs font-medium text-mist-200">
                      A note about your business analytics
                    </p>

                    <p className="mt-2 text-xs leading-6 text-mist-500">
                      The scan statistics below currently reflect records
                      belonging to your signed-in account. Organisation-wide
                      employee analytics, shared scan records and audit logs
                      require additional workspace-level database support.
                    </p>
                  </div>

                  {!historyEnabled && (
                    <div className="mb-7 rounded-2xl border border-ink-700 bg-ink-900/60 p-4 text-xs leading-6 text-mist-400">
                      Your account's scan history is currently off. Your
                      dashboard won't display saved scan statistics until
                      history is enabled in your account settings.
                    </div>
                  )}

                  {/* GRAPHS */}
                  <div className="mb-7 grid gap-5 xl:grid-cols-[1.35fr_1fr]">
                    <ActivityGraph scans={historyEnabled ? scans : []} />
                    <RiskDistribution scans={historyEnabled ? scans : []} />
                  </div>

                  {historyEnabled && scans[0] && (
                    <div className="mb-7">
                      <RiskMeter
                        score={scans[0].score}
                        riskLevel={scans[0].risk_level}
                        variant="compact"
                        disclaimer="This is your latest saved scan, not an organisation-wide risk rating. A low score does not guarantee that a website is safe."
                      />
                    </div>
                  )}

                  {/* DAILY TIP */}
                  <div className="mb-7">
                    <DailyTipCard />
                  </div>

                  {/* FEATURES */}
                  <div className="mb-8">
                    <div className="mb-5">
                      <p className="mb-2 text-[10px] font-semibold tracking-[0.25em] text-signal-400">
                        YOUR BUSINESS TOOLS
                      </p>

                      <h2 className="text-2xl font-semibold text-mist-100">
                        Organisation security
                      </h2>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                      {NAV.filter((item) =>
                        !["overview", "settings"].includes(item.id)
                      ).map((item, index) => (
                        <motion.button
                          key={item.id}
                          onClick={() => goTo(item.id)}
                          onMouseEnter={() => setHoverTheme(item.id)}
                          onMouseLeave={() => setHoverTheme("default")}
                          initial={{ opacity: 0, y: 18 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.07 }}
                          whileHover={{ y: -5, scale: 1.012 }}
                          whileTap={{ scale: 0.985 }}
                          className="feature-card group relative overflow-hidden rounded-2xl border border-ink-700 bg-ink-900/70 p-5 text-left backdrop-blur-xl hover:border-signal-400/35"
                        >
                          <div className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-signal-400/0 blur-3xl transition duration-700 group-hover:bg-signal-400/15" />

                          <div className="relative flex items-start justify-between">
                            <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-signal-400/20 bg-signal-400/10 text-xl text-signal-400">
                              {item.icon}
                            </span>

                            <span className="text-mist-600 transition group-hover:translate-x-1 group-hover:text-signal-400">
                              ↗
                            </span>
                          </div>

                          <h3 className="relative mt-6 font-semibold text-mist-100">
                            {item.label}
                          </h3>

                          <p className="relative mt-2 text-xs leading-5 text-mist-500">
                            {item.id === "website"
                              ? "Review website safety signals and threat findings."
                              : item.id === "threats"
                                ? "Understand relevant threats and security alerts."
                                : item.id === "team"
                                  ? "Manage organisation access and team security."
                                  : item.id === "activity"
                                    ? "Review available scan and workspace activity."
                                    : "Build stronger organisational security habits."}
                          </p>
                        </motion.button>
                      ))}
                    </div>
                  </div>

                  {/* INSIGHTS */}
                  {historyEnabled && (
                    <div className="mb-7">
                      <BusinessInsights
                        scans={scans}
                        historyEnabled={historyEnabled}
                      />
                    </div>
                  )}

                  {/* RECENT SCANS */}
                  {historyEnabled && (
                    <RecentScans
                      scans={scans}
                      onViewAll={() => goTo("activity")}
                    />
                  )}
                </motion.div>
              ) : (
                <FeaturePanel
                  key={selected}
                  selected={selected}
                  onBack={() => goTo("overview")}
                  scans={scans}
                  historyEnabled={historyEnabled}
                  workspace={workspace}
                  role={role}
                  user={user}
                  workspaceId={workspace?.id || null}
                  onNavigate={goTo}
                />
              )}
            </AnimatePresence>
          )}

          <footer className="mt-12 border-t border-ink-700/60 py-5 text-center text-[10px] tracking-wider text-mist-600">
            SENTRIX · KNOW BEFORE YOU CLICK
          </footer>
        </main>
      </div>

      {/* FIRST-VISIT COOKIE INTRO */}
      <AnimatePresence>
        {showCookiePrank && (
          <CookiePrank onClose={closeCookiePrank} />
        )}
      </AnimatePresence>

      {/* BUG REPORT BUTTON */}
      <div className="fixed bottom-6 right-6 z-40">
        <AnimatePresence>
          {bugOpen && (
            <BugReportPanel onClose={() => setBugOpen(false)} />
          )}
        </AnimatePresence>

        <motion.button
          onClick={() => setBugOpen((value) => !value)}
          whileHover={{ scale: 1.08, rotate: -5 }}
          whileTap={{ scale: 0.94 }}
          className="flex h-12 w-12 items-center justify-center rounded-full border border-signal-400/30 bg-[#0a1b2a]/90 text-xl text-signal-400 shadow-[0_0_28px_rgba(34,211,238,.16)] backdrop-blur-xl transition hover:border-signal-400/60 hover:bg-signal-400/10"
          title="Report a bug"
          aria-label="Report a bug"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M8 8h8a3 3 0 0 1 3 3v4a5 5 0 0 1-10 0v-4a3 3 0 0 1 3-3Z" />
            <path d="M9 8 7 5M15 8l2-3M5 11H3M21 11h-2M5 16H3M21 16h-2M9 4l3 3 3-3" />
            <path d="M12 11v5M10 13h4" />
          </svg>
        </motion.button>
      </div>
    </div>
  );
}













