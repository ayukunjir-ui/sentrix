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
import SecurityCentre from "../components/SecurityCentre";
import ThreatMonitor from "../components/ThreatMonitor";
import ThemeToggle from "../components/ThemeToggle";

const NAV = [
  { id: "overview", label: "Overview", icon: "◈" },
  { id: "website", label: "Website Analyzer", icon: "◎" },
  { id: "phishing", label: "Anti-Phishing", icon: "⌁" },
  { id: "email", label: "Email Analyzer", icon: "✉" },
  { id: "threats", label: "Threat Monitor", icon: "⌁" },
  { id: "global", label: "SENTRIX GLOBAL", icon: "◎" },
  { id: "ai", label: "SENTRIX AI", icon: "✧" },
  { id: "learning", label: "Learning Centre", icon: "⌘" },
  { id: "activity", label: "Recent Activity", icon: "◷" },
  { id: "tips", label: "Security Centre", icon: "✳" },
  { id: "settings", label: "Settings", icon: "⚙" },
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
  email: {
    a: "rgba(70,165,235,.22)",
    b: "rgba(40,105,190,.18)",
    c: "rgba(80,170,220,.12)",
  },
  threats: {
    a: "rgba(150,65,105,.18)",
    b: "rgba(45,75,160,.22)",
    c: "rgba(115,55,100,.13)",
  },
  tips: {
    a: "rgba(30,150,135,.19)",
    b: "rgba(40,100,160,.18)",
    c: "rgba(40,130,115,.13)",
  },
  settings: {
    a: "rgba(85,105,190,.19)",
    b: "rgba(55,80,150,.19)",
    c: "rgba(75,100,170,.12)",
  },
  activity: {
    a: "rgba(0,145,175,.17)",
    b: "rgba(55,95,170,.17)",
    c: "rgba(0,100,140,.12)",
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
    category: "PASSWORD SECURITY",
    title: "Give every account its own password.",
    description:
      "Reusing passwords means one compromised account could put other accounts at risk. Use unique passwords for important services.",
    icon: "⌑",
  },
  {
    category: "PHISHING AWARENESS",
    title: "Pause before opening unexpected links.",
    description:
      "Check the sender and destination domain carefully. A familiar-looking name does not guarantee that a message is genuine.",
    icon: "◎",
  },
  {
    category: "ACCOUNT PROTECTION",
    title: "Enable multi-factor authentication.",
    description:
      "MFA adds another verification step, making it harder for someone to access an account using only a password.",
    icon: "◇",
  },
  {
    category: "SOFTWARE SECURITY",
    title: "Keep your software up to date.",
    description:
      "Updates often include fixes for known security weaknesses. Install updates from official sources.",
    icon: "↻",
  },
  {
    category: "PUBLIC WI-FI",
    title: "Be careful with sensitive activity on public networks.",
    description:
      "Avoid entering sensitive information on unfamiliar networks unless you can verify the connection is secure.",
    icon: "⌁",
  },
  {
    category: "PRIVACY",
    title: "Review app permissions occasionally.",
    description:
      "Check which apps can access your camera, microphone, location and contacts. Remove permissions that are not needed.",
    icon: "◈",
  },
  {
    category: "BACKUPS",
    title: "Keep a separate backup of important files.",
    description:
      "A backup can help you recover important documents if your device is lost, damaged or affected by malware.",
    icon: "▤",
  },
  {
    category: "EMAIL SECURITY",
    title: "Do not share verification codes.",
    description:
      "Legitimate support staff should not need your one-time login codes. Treat unexpected requests for them as suspicious.",
    icon: "✉",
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

/* First-visit privacy Easter egg */
function CookiePrank({ onClose }) {
  const [phase, setPhase] = useState("prank");

  useEffect(() => {
    const revealTimer = window.setTimeout(() => {
      setPhase("reveal");
    }, 2300);

    const closeTimer = window.setTimeout(() => {
      onClose();
    }, 7000);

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
        transition={{
          duration: 0.8,
          ease: [0.22, 1, 0.36, 1],
        }}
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
                initial={{
                  opacity: 0,
                  y: 15,
                  filter: "blur(8px)",
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                  filter: "blur(0px)",
                }}
                exit={{
                  opacity: 0,
                  y: -12,
                  filter: "blur(8px)",
                }}
                transition={{ duration: 0.6 }}
              >
                <motion.div
                  animate={{ rotate: [0, -8, 8, -5, 0] }}
                  transition={{
                    duration: 1.3,
                    repeat: Infinity,
                  }}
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
                initial={{
                  opacity: 0,
                  y: 18,
                  filter: "blur(12px)",
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                  filter: "blur(0px)",
                }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: 0.9,
                  ease: "easeOut",
                }}
              >
                <div className="mb-7 flex justify-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-signal-400/25 bg-signal-400/10 text-3xl text-signal-400 shadow-[0_0_35px_rgba(34,211,238,0.12)]">
                    ◈
                  </div>
                </div>

                <p className="text-[10px] font-semibold tracking-[0.3em] text-signal-400">
                  YOUR PRIVACY MATTERS
                </p>

                <h2 className="mt-5 text-3xl font-semibold leading-tight text-mist-100 sm:text-4xl">
                  Well, not <Highlight>really.</Highlight>
                </h2>

                <p className="mx-auto mt-5 max-w-sm text-sm leading-7 text-mist-400">
                  SENTRIX doesn't use tracking cookies or unnecessary
                  tracking technologies.
                </p>

                <div className="mx-auto mt-7 h-px w-20 bg-gradient-to-r from-transparent via-signal-400 to-transparent" />

                <p className="mt-6 text-sm font-medium text-signal-400">
                  Congratulations. You're in safe hands.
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

/* Explicit opt-in for account-level scan history. */
function HistoryConsentModal({ onEnable, onDecline, busy }) {
  return (
    <motion.div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-[#02060d]/85 px-5 backdrop-blur-xl"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.98 }}
        className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-signal-400/25 bg-[#071321]/95 p-7 shadow-[0_0_90px_rgba(34,211,238,.12)] sm:p-9"
      >
        <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-signal-400/10 blur-[85px]" />
        <div className="relative">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-signal-400/25 bg-signal-400/10 text-2xl text-signal-400">◷</div>
          <p className="mt-6 text-[10px] font-semibold tracking-[0.25em] text-signal-400">YOUR CHOICE · OPTIONAL FEATURE</p>
          <h2 className="mt-3 text-3xl font-semibold text-mist-100">Enable Security History?</h2>
          <p className="mt-4 text-sm leading-6 text-mist-400">
            SENTRIX can save your future website scan results to your account so you can review activity, see trends and receive recommendations based on previous scans.
          </p>
          <div className="mt-5 rounded-xl border border-ink-700 bg-ink-950/70 p-4">
            <p className="text-xs font-semibold text-mist-200">If you enable it:</p>
            <ul className="mt-2 space-y-2 text-xs leading-5 text-mist-400">
              <li>• Website URLs, risk levels, scores, findings and scan dates are saved.</li>
              <li>• Your history is linked to your account and protected by row-level security.</li>
              <li>• You can switch it off later in Settings. Turning it off stops future saves; it does not automatically erase existing records.</li>
            </ul>
          </div>
          <p className="mt-4 text-[10px] leading-5 text-mist-500">
            This is separate from running a scan. Submitted URLs are processed by SENTRIX and may be checked with external threat-intelligence services as explained in the analyzer.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <button onClick={onEnable} disabled={busy} className="flex-1 rounded-xl bg-signal-400 px-5 py-3 text-xs font-semibold text-ink-950 transition hover:bg-cyan-200 disabled:opacity-50">
              {busy ? "Saving preference..." : "Enable Security History"}
            </button>
            <button onClick={onDecline} disabled={busy} className="rounded-xl border border-ink-600 px-5 py-3 text-xs font-medium text-mist-300 transition hover:border-signal-400/40 hover:text-mist-100 disabled:opacity-50">
              Not now
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* Background: crossfades complete gradient layers for reliable transitions. */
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

  const max = Math.max(...days.map((d) => d.count), 1);
  const hasData = scans.length > 0;

  const points = days
    .map((day, i) => `${35 + i * 55},${125 - (day.count / max) * 92}`)
    .join(" ");

  return (
    <div className="rounded-2xl border border-ink-700/80 bg-ink-900/70 p-5 backdrop-blur-xl">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-mist-100">Scan activity</h3>
          <p className="mt-1 text-xs text-mist-500">Your last seven days</p>
        </div>
        <span className="rounded-full border border-ink-600 px-3 py-1 text-[10px] text-mist-400">
          7 DAYS
        </span>
      </div>

      {hasData ? (
        <>
          <svg viewBox="0 0 400 155" className="h-44 w-full overflow-visible">
            <defs>
              <linearGradient id="activityFill" x1="0" x2="0" y1="0" y2="1">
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
              fill="url(#activityFill)"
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
    </div>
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
    <div className="rounded-2xl border border-ink-700/80 bg-ink-900/70 p-5 backdrop-blur-xl">
      <div className="mb-5">
        <h3 className="font-semibold text-mist-100">Risk distribution</h3>
        <p className="mt-1 text-xs text-mist-500">
          Breakdown of your saved scan results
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
                  {count} · {Math.round((count / total) * 100)}%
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
            Your risk distribution will appear after saved scans.
          </p>
        </div>
      )}
    </div>
  );
}

function RecentScans({ scans, onViewAll }) {
  return (
    <div className="rounded-2xl border border-ink-700/80 bg-ink-900/70 p-5 backdrop-blur-xl">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-mist-100">Recent activity</h3>
          <p className="mt-1 text-xs text-mist-500">Your latest saved scans</p>
        </div>
        <button
          onClick={onViewAll}
          className="text-xs text-signal-400 hover:text-cyan-200"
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
    </div>
  );
}

/* Rotating daily cybersecurity tip card. */
function DailyTipCard({ compact = false }) {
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
      (current) =>
        (current + direction + DAILY_TIPS.length) % DAILY_TIPS.length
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
              DAILY CYBERSECURITY TIP
            </p>
            <p className="mt-1 text-[10px] text-mist-500">
              Small habits. Stronger security.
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

/* Recommendations are based only on the saved scan records available here. */
function buildPersonalTips(scans) {
  if (!scans.length) {
    return [
      {
        title: "Start building your security picture",
        text: "Once you have saved website scans, SENTRIX can use their results to suggest relevant improvements.",
        reason: "No saved scan history available yet",
      },
      {
        title: "Strengthen your account protection",
        text: "Use unique passwords and enable multi-factor authentication on important accounts.",
        reason: "A useful baseline security habit",
      },
    ];
  }

  const tips = [];
  const highRisk = scans.filter((scan) =>
    ["high", "critical"].includes((scan.risk_level || "").toLowerCase())
  );
  const mediumRisk = scans.filter(
    (scan) => (scan.risk_level || "").toLowerCase() === "medium"
  );
  const unknownRisk = scans.filter(
    (scan) => !RISK_COLORS[(scan.risk_level || "").toLowerCase()]
  );

  if (highRisk.length) {
    tips.push({
      title: "Review your higher-risk scan results",
      text: "Some of your saved scans have high or critical risk labels. Revisit those reports and avoid entering sensitive information on sites you cannot verify.",
      reason: `${highRisk.length} high or critical result(s) in saved history`,
    });
  }

  if (mediumRisk.length) {
    tips.push({
      title: "Take a closer look at medium-risk results",
      text: "Review the findings in these reports and check whether the website has a legitimate reason to request the information it asks for.",
      reason: `${mediumRisk.length} medium-risk result(s) in saved history`,
    });
  }

  if (unknownRisk.length) {
    tips.push({
      title: "Check reports with an unknown risk label",
      text: "An unknown label is not a safety guarantee. Review the report details and use other trusted signals before relying on a website.",
      reason: `${unknownRisk.length} result(s) with an unknown risk label`,
    });
  }

  const recentScans = scans.filter((scan) => {
    const created = new Date(scan.created_at).getTime();
    return Number.isFinite(created) && Date.now() - created < 7 * 86400000;
  });

  if (recentScans.length >= 3) {
    tips.push({
      title: "Keep reviewing unfamiliar websites",
      text: "You've saved several scans recently. Continue checking unfamiliar websites before sharing personal or account information.",
      reason: `${recentScans.length} saved scans in the last seven days`,
    });
  }

  if (!tips.length) {
    tips.push({
      title: "Keep your security habits consistent",
      text: "Your current saved scan history has no high or critical labels. Continue checking unfamiliar sites and review new reports carefully.",
      reason: `${scans.length} saved scan(s) reviewed`,
    });
  }

  tips.push({
    title: "Use account protection alongside website checks",
    text: "Website checks are only one part of digital security. Use multi-factor authentication and unique passwords to protect your accounts too.",
    reason: "General recommendation based on your scan activity",
  });

  return tips;
}

function PersonalisedTips({ scans, historyEnabled }) {
  const recommendations = useMemo(
    () => buildPersonalTips(scans),
    [scans]
  );

  return (
    <div className="rounded-2xl border border-ink-700/80 bg-ink-900/70 p-5 backdrop-blur-xl sm:p-6">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.23em] text-signal-400">
            PERSONAL SECURITY INSIGHTS
          </p>
          <h3 className="mt-2 text-xl font-semibold text-mist-100">
            Tips based on your activity.
          </h3>
          <p className="mt-2 text-xs leading-5 text-mist-500">
            Recommendations generated from your saved SENTRIX website scan
            history.
          </p>
        </div>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-signal-400/20 bg-signal-400/10 text-lg text-signal-400">
          ✳
        </span>
      </div>

      {!historyEnabled && (
        <div className="mb-4 rounded-xl border border-ink-700 bg-ink-950/60 p-3 text-xs leading-5 text-mist-500">
          Scan history is currently off. These are general recommendations;
          personalised scan-based insights will become available when history
          is enabled.
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-2">
        {recommendations.slice(0, 4).map((tip, i) => (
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
    </div>
  );
}

function EmailBreachChecker() {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  async function checkEmail(event) {
    event.preventDefault();
    setError("");
    setResult(null);

    if (!validEmail) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!consent) {
      setError("Please confirm that you understand how the email check works.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/analyze/email-breach`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.detail ||
            data.message ||
            "The email breach service could not complete the check."
        );
      }

      setResult({
        found: Boolean(data.found ?? data.breaches?.length),
        breaches: Array.isArray(data.breaches) ? data.breaches : [],
      });
    } catch (err) {
      console.error("Email breach check error:", err);
      setError(
        err.message?.includes("Failed to fetch")
          ? "The SENTRIX email breach service is not connected yet. Please try again later."
          : err.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  function resetCheck() {
    setEmail("");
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
              HAVE I BEEN PWNED · EMAIL BREACH SEARCH
            </p>
            <h3 className="mt-3 text-2xl font-semibold text-mist-100">
              Check your email exposure.
            </h3>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-mist-400">
              Check whether an email address appears in publicly known data
              breaches indexed by Have I Been Pwned.
            </p>
          </div>
          <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-signal-400/20 bg-signal-400/10 text-2xl text-signal-400 sm:flex">
            ✉
          </span>
        </div>

        <form onSubmit={checkEmail} className="mt-7">
          <label
            htmlFor="breach-email"
            className="mb-2 block text-xs font-medium text-mist-300"
          >
            Email address
          </label>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              id="breach-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
              }}
              placeholder="you@example.com"
              maxLength={254}
              className="min-w-0 flex-1 rounded-xl border border-ink-600 bg-ink-950/80 px-4 py-3 text-sm text-mist-100 outline-none transition placeholder:text-mist-600 focus:border-signal-400/60"
            />

            <button
              type="submit"
              disabled={loading || !validEmail || !consent}
              className="rounded-xl bg-signal-400 px-6 py-3 text-xs font-semibold text-ink-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {loading ? "Checking..." : "Check exposure →"}
            </button>
          </div>

          <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-ink-700 bg-ink-950/50 p-3">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 accent-cyan-400"
            />
            <span className="text-[11px] leading-5 text-mist-500">
              I understand that my email address will be sent to the SENTRIX
              backend and queried against Have I Been Pwned. I am authorised
              to check this address.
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
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.2em] text-signal-400">
                  BREACH SEARCH RESULT
                </p>
                <h3 className="mt-2 text-xl font-semibold text-mist-100">
                  {result.found
                    ? `${result.breaches.length} matching breach record(s)`
                    : "No public breach records found"}
                </h3>
                <p className="mt-2 text-xs leading-5 text-mist-500">
                  {result.found
                    ? "This address appears in the breach records returned by the service. Review the details below."
                    : "No publicly disclosable breach records were returned for this address."}
                </p>
              </div>

              <span
                className={`rounded-full border px-3 py-2 text-[10px] ${
                  result.found
                    ? "border-danger/30 bg-danger/10 text-danger"
                    : "border-good/30 bg-good/10 text-good"
                }`}
              >
                {result.found ? "EXPOSURE FOUND" : "NO MATCH FOUND"}
              </span>
            </div>

            {result.breaches.length > 0 && (
              <div className="mt-5 space-y-3">
                {result.breaches.map((breach, index) => (
                  <div
                    key={breach.Name || breach.Title || index}
                    className="rounded-xl border border-ink-700 bg-ink-950/60 p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h4 className="font-semibold text-mist-100">
                          {breach.Title || breach.Name || "Unnamed breach"}
                        </h4>
                        <p className="mt-1 text-xs text-mist-500">
                          {breach.Domain || "Domain not provided"}
                        </p>
                      </div>
                      <span className="rounded-full border border-ink-600 px-2.5 py-1 text-[9px] text-mist-400">
                        {breach.BreachDate || "Date unavailable"}
                      </span>
                    </div>

                    {Array.isArray(breach.DataClasses) &&
                      breach.DataClasses.length > 0 && (
                        <div className="mt-4">
                          <p className="mb-2 text-[10px] font-semibold tracking-wider text-mist-500">
                            DATA CATEGORIES REPORTED
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {breach.DataClasses.map((item) => (
                              <span
                                key={item}
                                className="rounded-full border border-ink-600 bg-ink-800/70 px-2.5 py-1 text-[10px] text-mist-300"
                              >
                                {item}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                    {breach.IsVerified === false && (
                      <p className="mt-3 text-[10px] text-warn">
                        This breach record is marked as unverified.
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={resetCheck}
              className="mt-5 rounded-xl border border-ink-600 px-4 py-2.5 text-xs text-mist-400 transition hover:border-signal-400/40 hover:text-signal-400"
            >
              Clear result
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="rounded-xl border border-ink-700 bg-ink-950/50 p-4">
        <p className="text-xs font-medium text-mist-300">Privacy information</p>
        <p className="mt-2 text-[11px] leading-5 text-mist-500">
          SENTRIX should not save the submitted email address or breach-search
          response in your website scan history. A breach match does not mean
          that the account is currently compromised, and no match does not
          guarantee that an account has never been exposed.
        </p>
        <p className="mt-3 text-[11px] text-mist-500">
          Breach data provided by{" "}
          <a
            href="https://haveibeenpwned.com/"
            target="_blank"
            rel="noreferrer"
            className="text-signal-400 underline underline-offset-2 hover:text-cyan-200"
          >
            Have I Been Pwned
          </a>
          .
        </p>
      </div>
    </div>
  );
}

function EmptyFeature({ title, text }) {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-ink-600 bg-ink-950/40 px-6 text-center">
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-signal-400/20 bg-signal-400/10 text-2xl text-signal-400">
        ◈
      </div>
      <h3 className="text-lg font-semibold text-mist-100">{title}</h3>
      <p className="mt-2 max-w-lg text-sm leading-6 text-mist-500">{text}</p>
    </div>
  );
}

/* -------------------------------------------------------
   PERSONAL WEBSITE ANALYSER
------------------------------------------------------- */

function PersonalWebsiteAnalyzer({ onScanSaved }) {
  const [url, setUrl] = useState("");
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const validUrl = (() => {
    try {
      const parsed = new URL(url.trim());
      return ["http:", "https:"].includes(parsed.protocol) && parsed.hostname.includes(".");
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
        throw new Error(data.detail || data.message || "The website analysis could not be completed.");
      }
      setResult(data);
      if (onScanSaved) {
        await onScanSaved(url.trim(), data);
      }
    } catch (err) {
      console.error("Personal website analysis error:", err);
      setError(err.message?.includes("Failed to fetch")
        ? "The SENTRIX analysis service could not be reached. Check that the backend is running."
        : err.message || "Something went wrong. Please try again.");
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
        <p className="text-[10px] font-semibold tracking-[0.25em] text-signal-400">WEBSITE SECURITY ANALYSIS</p>
        <h3 className="mt-3 text-2xl font-semibold text-mist-100">Check a website before you trust it.</h3>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-mist-400">Review website security signals and available threat-intelligence findings before relying on an unfamiliar destination.</p>

        <form onSubmit={analyseWebsite} className="mt-7">
          <label className="mb-2 block text-xs font-medium text-mist-300">Website URL</label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input type="url" value={url} onChange={(event) => { setUrl(event.target.value); setError(""); }} placeholder="https://example.com" maxLength={2048} className="min-w-0 flex-1 rounded-xl border border-ink-600 bg-ink-950/80 px-4 py-3 text-sm text-mist-100 outline-none transition placeholder:text-mist-600 focus:border-signal-400/60" />
            <button type="submit" disabled={loading || !validUrl || !consent} className="rounded-xl bg-signal-400 px-6 py-3 text-xs font-semibold text-ink-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-40">{loading ? "Analysing..." : "Analyse website →"}</button>
          </div>
          <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-ink-700 bg-ink-950/50 p-3">
            <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-0.5 accent-cyan-400" />
            <span className="text-[11px] leading-5 text-mist-500">I understand that the submitted URL will be processed by the SENTRIX backend. Depending on the analysis, URL information may be checked against external threat-intelligence services.</span>
          </label>
        </form>
        {error && <div role="alert" className="mt-4 rounded-xl border border-danger/30 bg-danger/5 p-3 text-xs leading-5 text-danger">{error}</div>}
      </div>

      <AnimatePresence>
        {result && (
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="rounded-2xl border border-ink-700 bg-ink-900/80 p-5">
            <p className="text-[10px] font-semibold tracking-[0.2em] text-signal-400">ANALYSIS RESPONSE</p>
            <h3 className="mt-2 text-xl font-semibold text-mist-100">Analysis completed</h3>
            <p className="mt-2 break-all text-xs text-mist-500">{url}</p>
            <div className="mt-5">
              <RiskMeter score={result.risk_score ?? result.score} riskLevel={result.risk_level} variant="detailed" disclaimer={result.disclaimer || "This automated assessment is not a guarantee that a website is safe."} />
            </div>
            <div className="mt-5 rounded-xl border border-ink-700 bg-ink-950/70 p-4">
              <p className="mb-3 text-[10px] font-semibold tracking-wider text-mist-500">SECURITY FINDINGS</p>
              {Array.isArray(result.findings) && result.findings.length ? (
                <div className="space-y-3">
                  {result.findings.map((finding, index) => (
                    <div key={finding.id || `${finding.title || finding.name || "finding"}-${index}`} className="rounded-xl border border-ink-700 bg-ink-900/70 p-3">
                      <p className="text-sm font-medium text-mist-100">{finding.title || finding.name || finding.check || `Finding ${index + 1}`}</p>
                      <p className="mt-2 text-xs leading-5 text-mist-400">{finding.description || finding.message || finding.detail || "Review this finding in the context of the website."}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs leading-5 text-mist-500">No individual findings were returned. This does not prove that the website is safe.</p>
              )}
            </div>
            <p className="mt-4 text-[11px] leading-5 text-mist-500">A scan is an assessment, not a guarantee that a website is safe.</p>
            <button onClick={clearResult} className="mt-5 rounded-xl border border-ink-600 px-4 py-2.5 text-xs text-mist-400 transition hover:border-signal-400/40 hover:text-signal-400">Clear result</button>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="rounded-2xl border border-ink-700 bg-ink-900/60 p-4">
        <p className="text-xs font-medium text-mist-300">External analysis notice</p>
        <p className="mt-2 text-[11px] leading-5 text-mist-500">Submitted URLs are processed by the SENTRIX backend and may be checked with external threat-intelligence services. Do not submit private, internal or confidential URLs.</p>
      </div>
    </div>
  );
}

function LinkPhishingChecker() {
  const [url, setUrl] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const checkUrl = async (e) => {
    e.preventDefault();

    setResult(null);
    setError("");

    const trimmedUrl = url.trim();

    if (!trimmedUrl) {
      setError("Please enter a website URL.");
      return;
    }

    let normalizedUrl = trimmedUrl;

    if (!/^https?:\/\//i.test(normalizedUrl)) {
      normalizedUrl = `https://${normalizedUrl}`;
    }

    try {
      const parsed = new URL(normalizedUrl);

      if (!parsed.hostname.includes(".")) {
        throw new Error("Please enter a valid website URL.");
      }
    } catch {
      setError("Please enter a valid website URL.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/analyze/phishing`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ url: normalizedUrl }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || data.message || "Unable to check this URL."
        );
      }

      setResult(data);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-[0.2em] text-cyan-400">
          LINK PROTECTION
        </p>
        <h2 className="mt-2 text-2xl font-semibold text-white">
          Anti-Phishing Checker
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          Check unfamiliar links against sentrix authorised external service providers for known
          phishing, malware and other online threats.
        </p>
      </div>

      <form onSubmit={checkUrl} className="space-y-4">
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://example.com"
          className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-white outline-none focus:border-cyan-400"
        />

        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-cyan-500 px-6 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Checking link..." : "Check link"}
        </button>
      </form>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {result && (
        <div className="space-y-4 rounded-2xl border border-white/10 bg-slate-900/70 p-5">
          <div>
            <p className="text-xs text-slate-400">SCAN RESULT</p>
            <h3
              className={`mt-2 text-xl font-semibold ${
                result.is_unsafe ? "text-red-400" : "text-emerald-400"
              }`}
            >
              {result.verdict ||
                (result.is_unsafe
                  ? "Known threat detected"
                  : "No known threats found")}
            </h3>
          </div>

          <p className="break-all text-sm text-slate-300">
            {result.checked_url || url}
          </p>

          {Array.isArray(result.findings) &&
            result.findings.length > 0 && (
              <div>
                <p className="mb-2 text-sm font-medium text-white">
                  Findings
                </p>
                <ul className="list-inside list-disc space-y-1 text-sm text-slate-300">
                  {result.findings.map((finding, index) => (
                    <li key={index}>{finding}</li>
                  ))}
                </ul>
              </div>
            )}

          <p className="text-xs text-slate-400">
            Source: {result.source || "Google Safe Browsing"}
          </p>

          {result.source_url && (
            <a
              href={result.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-cyan-400 hover:underline"
            >
              View source information
            </a>
          )}

          {result.disclaimer && (
            <p className="border-t border-white/10 pt-3 text-xs text-slate-400">
              {result.disclaimer}
            </p>
          )}
        </div>
      )}

      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
        <p className="text-xs leading-5 text-slate-400">
          External analysis notice: The submitted URL is sent to the
          SENTRIX backend for checking through external service providers.
          No known threats does not guarantee that a website is safe.
        </p>
      </div>
    </div>
  );
}



function PersonalLocalPreferences() {
  const [alerts, setAlerts] = useState(true);
  const [weekly, setWeekly] = useState(false);
  const [accent, setAccent] = useState("cyan");
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("sentrix_personal_preferences") || "{}");
      if (typeof saved.alerts === "boolean") setAlerts(saved.alerts);
      if (typeof saved.weekly === "boolean") setWeekly(saved.weekly);
      if (["cyan","blue","violet"].includes(saved.accent)) setAccent(saved.accent);
    } catch {}
  }, []);
  function save(next) { const value={alerts,weekly,accent,...next}; try {localStorage.setItem("sentrix_personal_preferences",JSON.stringify(value));} catch {} }
  return <div className="space-y-4">
    <div className="rounded-2xl border border-ink-700 bg-ink-950/50 p-5">
      <p className="text-[10px] font-semibold tracking-[0.2em] text-signal-400">PREFERENCES · THIS BROWSER</p>
      <h3 className="mt-2 text-lg font-semibold text-mist-100">Notifications</h3>
      <p className="mt-1 text-xs leading-5 text-mist-500">These switches save your interface preferences locally. They do not send push notifications or emails yet.</p>
      <label className="mt-4 flex items-center justify-between gap-4 rounded-xl border border-ink-700 bg-ink-900/60 p-4"><span><span className="block text-sm text-mist-200">In-app security reminders</span><span className="mt-1 block text-[10px] text-mist-500">Show reminder preferences in this browser</span></span><input type="checkbox" checked={alerts} onChange={e=>{setAlerts(e.target.checked);save({alerts:e.target.checked});}} className="h-4 w-4 accent-cyan-400" /></label>
      <label className="mt-3 flex items-center justify-between gap-4 rounded-xl border border-ink-700 bg-ink-900/60 p-4"><span><span className="block text-sm text-mist-200">Weekly security summary</span><span className="mt-1 block text-[10px] text-mist-500">Preference only; email delivery is not connected</span></span><input type="checkbox" checked={weekly} onChange={e=>{setWeekly(e.target.checked);save({weekly:e.target.checked});}} className="h-4 w-4 accent-cyan-400" /></label>
    </div>
    <div className="rounded-2xl border border-ink-700 bg-ink-950/50 p-5"><h3 className="font-semibold text-mist-100">Accent preference</h3><p className="mt-1 text-xs text-mist-500">Saved locally for future theme wiring; current dashboard styling remains dark navy.</p><div className="mt-4 flex flex-wrap gap-2">{[{id:"cyan",label:"Cyan"},{id:"blue",label:"Blue"},{id:"violet",label:"Violet"}].map(o=><button key={o.id} onClick={()=>{setAccent(o.id);save({accent:o.id});}} className={`rounded-xl border px-4 py-2 text-xs ${accent===o.id?"border-signal-400/50 bg-signal-400/10 text-signal-300":"border-ink-600 text-mist-400 hover:border-signal-400/30"}`}>{o.label}{accent===o.id?" ✓":""}</button>)}</div></div>
  </div>;
}

function FeaturePanel({ selected, scans, historyEnabled, onBack, onHistoryToggle, historyBusy, onScanSaved, onNavigate }) {
  const content = {
    website: {
      eyebrow: "PERSONAL SECURITY",
      title: <>Website <Highlight>Analyzer.</Highlight></>,
      description:
        "Check a website before you trust it. Review security signals and threat-intelligence findings.",
    },
    phishing: {
      eyebrow: "LINK PROTECTION",
      title: <>Anti-<Highlight>Phishing.</Highlight></>,
      description: "Check unfamiliar links with the existing SENTRIX website analysis engine.",
    },
    email: {
      eyebrow: "EMAIL PROTECTION",
      title: <>Email <Highlight>Analyzer.</Highlight></>,
      description:
        "Review email exposure and strengthen your protection against suspicious messages.",
    },
    threats: {
      eyebrow: "THREAT INTELLIGENCE",
      title: <>Personal Threat <Highlight>Monitor.</Highlight></>,
      description:
        "Understand relevant threats and security signals through your personal security workspace.",
    },
    global: { eyebrow: "GLOBAL INTELLIGENCE", title: <>SENTRIX <Highlight>GLOBAL.</Highlight></>, description: "Explore the global intelligence and telemetry workspace." },
    ai: { eyebrow: "CYBERSECURITY ASSISTANT", title: <>SENTRIX <Highlight>AI.</Highlight></>, description: "Ask questions, understand security concepts and review available scan context." },
    learning: { eyebrow: "CYBERSECURITY ACADEMY", title: <>Learning <Highlight>Centre.</Highlight></>, description: "Build practical cybersecurity knowledge through guided lessons." },
    activity: {
      eyebrow: "YOUR RECORDS",
      title: <>Recent <Highlight>Activity.</Highlight></>,
      description: "A record of your saved website security scans.",
    },
    tips: {
      eyebrow: "SECURITY IMPROVEMENT",
      title: <>Security <Highlight>Centre.</Highlight></>,
      description:
        "Practical daily guidance and recommendations based on your saved security activity.",
    },
    settings: {
      eyebrow: "PREFERENCES",
      title: <>Workspace <Highlight>Settings.</Highlight></>,
      description: "Manage your personal workspace preferences.",
    },
  };

  const item = content[selected];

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
          {selected === "activity" ? (
            historyEnabled ? (
              <RecentScans scans={scans} onViewAll={onBack} />
            ) : (
              <EmptyFeature
                title="Scan history is switched off"
                text="Enable scan history in your account settings to see saved activity here."
              />
            )
          ) : selected === "tips" ? (
            <div className="space-y-5">
              <SecurityCentre mode="personal" onOpenAI={() => onNavigate("ai")} onOpenLearning={() => onNavigate("learning")} />
              <DailyTipCard />
              <PersonalisedTips scans={scans} historyEnabled={historyEnabled} />
            </div>
          ) : selected === "website" ? (
            <PersonalWebsiteAnalyzer onScanSaved={onScanSaved} />
          ) : selected === "phishing" ? (
            <LinkPhishingChecker />
          ) : selected === "threats" ? (
            <ThreatMonitor mode="personal" />
          ) : selected === "global" ? (
            <SentrixGlobal mode="personal" />
          ) : selected === "ai" ? (
            <SentrixAI mode="personal" scans={scans} />
          ) : selected === "learning" ? (
            <LearningCentre mode="personal" />
          ) : selected === "email" ? (
            <EmailBreachChecker />
          ) : selected === "settings" ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-signal-400/20 bg-ink-950/60 p-5 sm:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="max-w-xl">
                    <p className="text-[10px] font-semibold tracking-[0.2em] text-signal-400">DATA & PRIVACY</p>
                    <h3 className="mt-2 text-lg font-semibold text-mist-100">Security History</h3>
                    <p className="mt-2 text-sm leading-6 text-mist-400">
                      {historyEnabled
                        ? "Enabled. Successful website scans can be saved to your account and used for activity graphs and personalised security recommendations."
                        : "Disabled. SENTRIX will not save new scan history. Enable it to build your activity timeline, statistics and history-based recommendations."}
                    </p>
                  </div>
                  <span className={`w-fit rounded-full border px-3 py-1.5 text-[10px] font-semibold ${historyEnabled ? "border-good/30 bg-good/10 text-good" : "border-ink-600 bg-ink-800 text-mist-400"}`}>
                    {historyEnabled ? "HISTORY ON" : "HISTORY OFF"}
                  </span>
                </div>
                <button
                  onClick={() => onHistoryToggle(!historyEnabled)}
                  disabled={historyBusy}
                  className={`mt-5 rounded-xl px-5 py-3 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${historyEnabled ? "border border-danger/30 bg-danger/10 text-danger hover:bg-danger/15" : "bg-signal-400 text-ink-950 hover:bg-cyan-200"}`}
                >
                  {historyBusy ? "Saving..." : historyEnabled ? "Turn off Security History" : "Enable Security History"}
                </button>
                <p className="mt-3 text-[10px] leading-5 text-mist-600">
                  Turning history off stops future saves. Existing saved records remain in your account unless you separately delete them.
                </p>
              </div>
              <PersonalLocalPreferences />
            </div>
          ) : (
            <EmptyFeature
              title={
                selected === "website"
                  ? "Website Analyzer integration is next"
                  : "Threat Monitor is being prepared"
              }
              text={
                selected === "website"
                  ? "The website analysis engine is already part of the backend. The next step is connecting it to this dashboard."
                  : "This section is part of the SENTRIX workspace plan. Its analysis workflow has not been connected yet."
              }
            />
          )}
        </div>
      </div>
    </motion.section>
  );
}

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
          className="rounded-lg px-2 py-1 text-mist-500 hover:bg-ink-700 hover:text-mist-100"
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
        onChange={(e) => setDescription(e.target.value)}
        rows={4}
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

function ProfileMenu({ user, onClose, onNavigate, onSignOut }) {
  const name = user?.user_metadata?.full_name?.trim() || "Your Profile";

  const options = [
    { label: "Profile", icon: "♙", action: () => onNavigate("settings") },
    { label: "Settings", icon: "⚙", action: () => onNavigate("settings") },
    { label: "Help", icon: "?", action: () => onNavigate("tips") },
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
          <p className="text-[10px] text-mist-500">Personal workspace</p>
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

export default function PersonalDashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const isGuest = Boolean(location.state?.guest);

  const [selected, setSelected] = useState("overview");
  const [hoverTheme, setHoverTheme] = useState("default");
  const [user, setUser] = useState(null);
  const [scans, setScans] = useState([]);
  const [historyEnabled, setHistoryEnabled] = useState(false);
  const [historyConsentOpen, setHistoryConsentOpen] = useState(false);
  const [historyBusy, setHistoryBusy] = useState(false);
  const [historyNotice, setHistoryNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [dataError, setDataError] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const [bugOpen, setBugOpen] = useState(false);
  const [showCookiePrank, setShowCookiePrank] = useState(false);

  // Stable callback prevents the cookie prank timers from restarting
  // when the dashboard re-renders.
  const closeCookiePrank = useCallback(() => {
    setShowCookiePrank(false);
  }, []);

  // Guests see the Easter egg on every dashboard entry.
  // Signed-in users see it only once per browser.
  useEffect(() => {
    if (isGuest) {
      setShowCookiePrank(true);
      return;
    }

    try {
      const alreadySeen = localStorage.getItem(
        "sentrix_privacy_intro_seen"
      );

      if (!alreadySeen) {
        localStorage.setItem(
          "sentrix_privacy_intro_seen",
          "true"
        );

        setShowCookiePrank(true);
      }
    } catch (error) {
      console.warn("Could not access browser storage:", error);
      setShowCookiePrank(true);
    }
  }, [isGuest]);

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      setLoading(true);
      setDataError("");

      try {
         if (isGuest) {
          setUser(null);
          setHistoryEnabled(false);
          setScans([]);
          setHistoryConsentOpen(false);
          return;
        }

        const {
          data: { user: currentUser },
          error: authError,
        } = await supabase.auth.getUser();

        if (!active) return;

        if (authError?.name === "AuthSessionMissingError") {
          setUser(null);
          setHistoryEnabled(false);
          setScans([]);
          setHistoryConsentOpen(false);
          return;
        }

        if (authError) throw authError;

        setUser(currentUser || null);

        if (!currentUser) {
          setHistoryEnabled(false);
          setScans([]);
          setHistoryConsentOpen(false);
          return;
        }
        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("history_enabled,history_consent_decided_at")
          .eq("id", currentUser.id)
          .maybeSingle();

if (profileError) {
  console.error(
    "PROFILES QUERY FAILED:",
    JSON.stringify(
      {
        message: profileError.message,
        code: profileError.code,
        details: profileError.details,
        hint: profileError.hint,
      },
      null,
      2
    )
  );
  throw profileError;
}

        const enabled = profile?.history_enabled === true;
        if (!active) return;

        setHistoryEnabled(enabled);
        setHistoryConsentOpen(!profile?.history_consent_decided_at);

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
        console.error("Dashboard loading error:", error);
        if (active) {
          setDataError(
            "We couldn't load your account data. Please refresh and try again."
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
  }, [isGuest]);

  async function changeHistoryPreference(enabled) {
    if (!user || isGuest) return;
    setHistoryBusy(true);
    setDataError("");
    setHistoryNotice("");

    try {
      const { error: preferenceError } = await supabase.rpc(
        "set_scan_history_preference",
        { p_enabled: enabled }
      );
      if (preferenceError) throw preferenceError;

      setHistoryEnabled(enabled);
      setHistoryConsentOpen(false);

      if (enabled) {
        const { data: history, error: historyError } = await supabase
          .from("scan_history")
          .select("id,url,normalized_url,risk_level,score,created_at,report")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(200);
        if (historyError) {
  console.error("SCAN HISTORY QUERY FAILED:", {
    message: historyError.message,
    code: historyError.code,
    details: historyError.details,
    hint: historyError.hint,
  });
  throw historyError;
}
        setScans(history || []);
        setHistoryNotice("Security History is enabled. New successful website scans will be saved.");
      } else {
        setHistoryNotice("Security History is off. No future scans will be saved; existing records have been kept.");
      }
    } catch (error) {
      console.error("Could not update Security History preference:", error);
      setDataError(error.message || "We couldn't update your Security History preference. Please try again.");
    } finally {
      setHistoryBusy(false);
    }
  }

  async function saveWebsiteScan(scanUrl, result) {
    if (!historyEnabled || !user || isGuest) return;

    try {
      const parsed = new URL(scanUrl);
      const normalizedUrl = parsed.toString();
      const rawScore = Number(result?.risk_score ?? result?.score);
      const score = Number.isFinite(rawScore)
        ? Math.max(0, Math.min(100, Math.round(rawScore)))
        : null;
      const rawRiskLevel = String(
  result?.risk_level || "unknown"
).toLowerCase().trim();

const riskLevelMap = {
  low: "low",
  medium: "medium",
  moderate: "medium",
  high: "high",
  critical: "critical",
  unknown: "unknown",
};

const riskLevel = riskLevelMap[rawRiskLevel] || "unknown";

      const { error: saveError } = await supabase.rpc("save_scan_history", {
        p_url: scanUrl.slice(0, 2048),
        p_normalized_url: normalizedUrl.slice(0, 2048),
        p_risk_level: riskLevel,
        p_score: score,
        p_report: result || {},
      });
      if (saveError) throw saveError;

      const { data: history, error: historyError } = await supabase
        .from("scan_history")
        .select("id,url,normalized_url,risk_level,score,created_at,report")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(200);
      if (historyError) throw historyError;
      setScans(history || []);
      setHistoryNotice("Scan saved to your Security History.");
    } catch (error) {
      console.error("Could not save website scan history:", error);
      setHistoryNotice("The scan completed, but SENTRIX couldn't save it to history. Check the database RPC and permissions.");
    }
  }

  const averageScore = useMemo(() => {
    const scored = scans.filter(
      (scan) => Number.isFinite(scan.score)
    );

    if (!scored.length) return "—";

    return Math.round(
      scored.reduce((sum, scan) => sum + scan.score, 0) / scored.length
    );
  }, [scans]);

  const highRiskCount = scans.filter((scan) =>
    ["high", "critical"].includes((scan.risk_level || "").toLowerCase())
  ).length;

  const greetingName =
    user?.user_metadata?.full_name?.trim()?.split(" ")[0] || "there";

  function goTo(id) {
    setSelected(id);
    setProfileOpen(false);
    setHoverTheme(id === "overview" ? "default" : id);
  }

  async function signOut() {
    await supabase.auth.signOut();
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
        <aside className="hidden w-[248px] shrink-0 border-r border-ink-700/70 bg-ink-950/65 px-5 py-7 backdrop-blur-2xl lg:flex lg:flex-col">
          <button
            onClick={() => goTo("overview")}
            className="mb-12 flex items-center gap-3 text-left transition hover:opacity-80"
            title="Return to dashboard"
          >
            <Logo />
          </button>

          <p className="mb-4 px-3 text-[9px] font-semibold tracking-[0.25em] text-mist-500">
            PERSONAL WORKSPACE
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
                    layoutId="active-nav-indicator"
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
            <p className="text-xs leading-5 text-mist-500">
              Your personal security workspace is ready.
            </p>
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-5 sm:px-7 sm:py-7 xl:px-10">
          <header className="mb-8 flex items-center justify-between gap-4 border-b border-ink-700/60 pb-5">
            <button
              onClick={() => goTo("overview")}
              className="flex items-center gap-3 transition hover:opacity-80 lg:hidden"
              title="Return to dashboard"
            >
              <Logo />
            </button>

            <div className="hidden lg:block">
              <p className="text-[10px] font-semibold tracking-[0.25em] text-mist-500">
                SENTRIX / PERSONAL
              </p>
              <p className="mt-1 text-xs text-mist-400">
                Your digital security overview
              </p>
            </div>

            <div className="relative flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-xs font-medium text-mist-200">
                  {isGuest ? "Guest session" : greetingName}
                </p>
                <p className="mt-1 text-[10px] text-mist-500">
                  Personal workspace
                </p>
              </div>

              <ThemeToggle />
              <button
                onClick={() => setProfileOpen((v) => !v)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-signal-400/30 bg-signal-400/10 text-sm text-signal-400 transition hover:border-signal-400/60 hover:bg-signal-400/20"
                aria-label="Open profile menu"
              >
                {isGuest ? "G" : greetingName.charAt(0).toUpperCase()}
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
          {historyNotice && (
            <div className="mb-6 rounded-xl border border-signal-400/20 bg-signal-400/5 px-4 py-3 text-xs leading-5 text-mist-300">
              {historyNotice}
            </div>
          )}

          {loading ? (
            <div className="flex min-h-[60vh] flex-col items-center justify-center">
              <div className="h-10 w-10 animate-spin rounded-full border-2 border-ink-600 border-t-signal-400" />
              <p className="mt-5 text-xs tracking-widest text-mist-500">
                INITIALISING YOUR WORKSPACE
              </p>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              {selected === "overview" ? (
                <motion.div
                  key="overview"
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.35 }}
                >
                  <div className="mb-9">
                    <p className="mb-3 text-[10px] font-semibold tracking-[0.3em] text-signal-400">
                      YOUR SECURITY OVERVIEW
                    </p>
                    <h1 className="text-4xl font-semibold leading-tight tracking-tight text-mist-100 sm:text-5xl">
                      Understand your risks. <Highlight>Stay aware.</Highlight>
                    </h1>
                    <p className="mt-4 max-w-2xl text-sm leading-7 text-mist-500">
                      Welcome {greetingName}. Here's an overview of your
                      personal digital security activity.
                    </p>
                  </div>

                  {isGuest && (
                    <div className="mb-6 flex flex-col justify-between gap-3 rounded-2xl border border-signal-400/20 bg-signal-400/5 p-4 sm:flex-row sm:items-center">
                      <div>
                        <p className="text-sm font-medium text-mist-100">
                          You're exploring as a guest
                        </p>
                        <p className="mt-1 text-xs text-mist-500">
                          Sign in to access your account and saved security history.
                        </p>
                      </div>
                      <button
                        onClick={() =>
                          navigate("/access", {
                            state: { workspace: "personal" },
                          })
                        }
                        className="rounded-xl bg-signal-400 px-4 py-2.5 text-xs font-semibold text-ink-950 transition hover:bg-cyan-200"
                      >
                        Sign in / Create account
                      </button>
                    </div>
                  )}

                  <div className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard
                      label="Saved scans"
                      value={historyEnabled ? scans.length : "—"}
                      detail={historyEnabled ? "In your scan history" : "History not enabled"}
                      icon="◎"
                      delay={0.05}
                    />
                    <StatCard
                      label="Average score"
                      value={historyEnabled ? averageScore : "—"}
                      detail="Across scans with a score"
                      icon="⌁"
                      delay={0.12}
                    />
                    <StatCard
                      label="High / critical risks"
                      value={historyEnabled ? highRiskCount : "—"}
                      detail="In your saved scan history"
                      icon="△"
                      delay={0.19}
                    />
                    <StatCard
                      label="History status"
                      value={isGuest ? "Guest" : historyEnabled ? "On" : "Off"}
                      detail="Your personal scan records"
                      icon="◷"
                      delay={0.26}
                    />
                  </div>

                  {!isGuest && !historyEnabled && (
                    <div className="mb-7 rounded-2xl border border-ink-700 bg-ink-900/60 p-4 text-xs leading-6 text-mist-400">
                      Scan history is currently off. Your dashboard won't
                      display saved scan statistics until history is enabled
                      in your account settings.
                    </div>
                  )}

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
                        disclaimer="This is your latest saved website scan. A low score does not guarantee that a website is safe."
                      />
                    </div>
                  )}

                  <div className="mb-7">
                    <DailyTipCard />
                  </div>

                  <div className="mb-8">
                    <div className="mb-5">
                      <p className="mb-2 text-[10px] font-semibold tracking-[0.25em] text-signal-400">
                        YOUR TOOLS
                      </p>
                      <h2 className="text-2xl font-semibold text-mist-100">
                        Security features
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
                              : item.id === "email"
                                ? "Check email exposure and breach records."
                                : item.id === "threats"
                                  ? "Keep an eye on relevant security threats."
                                  : item.id === "activity"
                                    ? "Review your saved security scans."
                                    : "Build stronger everyday security habits."}
                          </p>
                        </motion.button>
                      ))}
                    </div>
                  </div>

                  {historyEnabled && (
                    <div className="mb-7">
                      <PersonalisedTips
                        scans={scans}
                        historyEnabled={historyEnabled}
                      />
                    </div>
                  )}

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
                  onHistoryToggle={changeHistoryPreference}
                  historyBusy={historyBusy}
                  onScanSaved={saveWebsiteScan}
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

      {/* First-visit cookie prank */}
      <AnimatePresence>
        {showCookiePrank && (
          <CookiePrank onClose={closeCookiePrank} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {historyConsentOpen && !isGuest && !loading && (
          <HistoryConsentModal
            onEnable={() => changeHistoryPreference(true)}
            onDecline={() => changeHistoryPreference(false)}
            busy={historyBusy}
          />
        )}
      </AnimatePresence>

      <div className="fixed bottom-6 right-6 z-40">
        <AnimatePresence>
          {bugOpen && (
            <BugReportPanel onClose={() => setBugOpen(false)} />
          )}
        </AnimatePresence>

        <motion.button
          onClick={() => setBugOpen((v) => !v)}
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
