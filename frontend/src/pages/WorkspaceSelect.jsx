
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigate } from "react-router-dom";
import Logo from "../components/logo";

const WORKSPACES = [
  {
    id: "personal",
    title: "Personal",
    description: "Security tools for your digital life.",
    icon: "◈",
    features: [
      "Website safety",
      "Email security",
      "Threat monitoring",
      "Security guidance",
    ],
    heading: "Your digital life. Better protected.",
    details:
      "Take control of your online security. SENTRIX Personal brings together tools to help you identify suspicious websites, analyse potentially dangerous emails, monitor threats and make smarter security decisions.",
    audience:
      "Designed for individuals, students, freelancers and everyday internet users who want to stay safer online.",
    label: "PERSONAL SECURITY",
  },
  {
    id: "business",
    title: "Business",
    description: "Security insights for your organisation.",
    icon: "⌘",
    features: [
      "Domain assessment",
      "Security overview",
      "Threat intelligence",
      "Business insights",
    ],
    heading: "Stronger security for your business.",
    details:
      "Understand your organisation's digital security posture. SENTRIX Business helps assess domain security, identify potential risks and provide actionable security insights.",
    audience:
      "Designed for startups, small businesses, organisations and teams looking to improve their cybersecurity.",
    label: "BUSINESS SECURITY",
  },
];

export default function WorkspaceSelect() {
  const navigate = useNavigate();

  const [activeWorkspace, setActiveWorkspace] = useState(null);
  const [revealedWorkspace, setRevealedWorkspace] = useState(null);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  const workspaceSectionRef = useRef(null);
  const hoverTimerRef = useRef(null);
  const leaveTimerRef = useRef(null);
  const revealTimerRef = useRef(null);
  const scrollFrameRef = useRef(null);

  useEffect(() => {
    const media = window.matchMedia("(hover: none)");

    const updateDevice = () => setIsTouchDevice(media.matches);

    updateDevice();
    media.addEventListener("change", updateDevice);

    return () => media.removeEventListener("change", updateDevice);
  }, []);

  const enterWorkspace = (id) => {
    clearTimeout(hoverTimerRef.current);
    clearTimeout(leaveTimerRef.current);
    clearTimeout(revealTimerRef.current);

    navigate("/access", {
      state: { workspace: id },
    });
  };

  const activateWorkspace = (id) => {
    clearTimeout(hoverTimerRef.current);
    clearTimeout(leaveTimerRef.current);

    hoverTimerRef.current = setTimeout(() => {
      clearTimeout(revealTimerRef.current);
      setRevealedWorkspace(null);
      setActiveWorkspace(id);
    }, 320);
  };

  const deactivateWorkspace = () => {
    clearTimeout(hoverTimerRef.current);
    clearTimeout(leaveTimerRef.current);

    leaveTimerRef.current = setTimeout(() => {
      clearTimeout(revealTimerRef.current);
      setActiveWorkspace(null);
      setRevealedWorkspace(null);
    }, 300);
  };

  useEffect(() => {
    if (!activeWorkspace) return;

    revealTimerRef.current = setTimeout(() => {
      setRevealedWorkspace(activeWorkspace);
    }, 420);

    return () => clearTimeout(revealTimerRef.current);
  }, [activeWorkspace]);

  useEffect(() => {
    return () => {
      clearTimeout(hoverTimerRef.current);
      clearTimeout(leaveTimerRef.current);
      clearTimeout(revealTimerRef.current);

      if (scrollFrameRef.current) {
        cancelAnimationFrame(scrollFrameRef.current);
      }
    };
  }, []);

  const syncPageScroll = () => {
    if (scrollFrameRef.current) return;

    scrollFrameRef.current = requestAnimationFrame(() => {
      scrollFrameRef.current = null;

      const section = workspaceSectionRef.current;
      if (!section) return;

      const rect = section.getBoundingClientRect();
      const overflow = rect.bottom - (window.innerHeight - 55);

      if (overflow > 0.5) {
        window.scrollTo(
          0,
          window.scrollY + Math.min(overflow * 0.12, 8)
        );
      }
    });
  };

  const spring = {
    type: "spring",
    stiffness: 85,
    damping: 25,
    mass: 1.2,
  };

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-ink-950 text-mist-100 flex items-center justify-center px-6 py-16 max-sm:px-4 max-sm:py-7">

      {/* BACKGROUND */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          animate={{
            x: [0, 70, -40, 0],
            y: [0, 50, -30, 0],
            scale: [1, 1.15, 0.95, 1],
          }}
          transition={{
            duration: 18,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -top-64 left-1/4 h-[650px] w-[650px] rounded-full bg-cyan-500/[0.09] blur-[150px]"
        />

        <motion.div
          animate={{
            x: [0, -80, 30, 0],
            y: [0, -40, 60, 0],
            scale: [1, 0.9, 1.15, 1],
          }}
          transition={{
            duration: 22,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -bottom-72 right-[-100px] h-[600px] w-[600px] rounded-full bg-blue-500/[0.08] blur-[150px]"
        />

        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
            backgroundSize: "55px 55px",
          }}
        />

        <div className="absolute inset-0 hidden sm:block">
          {[...Array(12)].map((_, i) => (
            <motion.div
              key={i}
              animate={{
                y: [0, -35, 0],
                opacity: [0.15, 0.55, 0.15],
              }}
              transition={{
                duration: 4 + (i % 4) * 2,
                repeat: Infinity,
                delay: i * 0.4,
                ease: "easeInOut",
              }}
              className="absolute h-1 w-1 rounded-full bg-cyan-300"
              style={{
                left: `${8 + (i * 17) % 85}%`,
                top: `${12 + (i * 23) % 75}%`,
              }}
            />
          ))}
        </div>
      </div>

      {/* MOBILE WORKSPACE SELECTOR */}
      <section className="relative z-10 w-full max-w-sm sm:hidden">

        <div className="flex justify-center">
          <Logo />
        </div>

        <div className="mt-9 text-center">
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-signal-400">
            WELCOME TO SENTRIX
          </p>

          <h1 className="mt-4 text-3xl font-semibold leading-tight tracking-tight">
            Security begins with{" "}
            <span className="font-serif italic font-normal text-signal-400">
              awareness.
            </span>
          </h1>

          <p className="mx-auto mt-3 max-w-xs text-xs leading-6 text-mist-500">
            Choose how you want to use SENTRIX.
          </p>
        </div>

        <div className="mt-8 space-y-3">

          {WORKSPACES.map((workspace) => (
            <button
              key={workspace.id}
              type="button"
              onClick={() => enterWorkspace(workspace.id)}
              className="group flex w-full items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.035] p-5 text-left transition-all duration-200 active:scale-[0.98] active:border-signal-400/60 hover:border-signal-400/40 hover:bg-white/[0.055]"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-signal-400/20 bg-signal-400/[0.08] text-2xl text-signal-400">
                {workspace.icon}
              </div>

              <div className="min-w-0 flex-1">
                <h2 className="text-lg font-semibold text-mist-100">
                  {workspace.title}
                </h2>

                <p className="mt-1 text-xs leading-5 text-mist-500">
                  {workspace.description}
                </p>
              </div>

              <span className="text-xl text-signal-400 transition-transform group-hover:translate-x-1">
                →
              </span>
            </button>
          ))}

        </div>

        <p className="mt-7 text-center text-[10px] tracking-wide text-mist-500">
          Secure access. Smarter decisions.
        </p>

      </section>

      {/* DESKTOP WORKSPACE SELECTOR */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="relative z-10 hidden w-full max-w-4xl sm:block"
      >

        <div className="flex justify-center">
          <Logo />
        </div>

        <div className="mt-16 text-center">
          <p className="text-xs font-medium uppercase tracking-[0.3em] text-signal-400">
            WELCOME TO SENTRIX
          </p>

          <h1 className="mt-6 text-4xl font-semibold leading-tight tracking-tight text-mist-100 sm:text-6xl">
            Security begins with{" "}
            <span className="font-serif italic font-normal text-signal-400">
              awareness.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-lg text-sm leading-7 text-mist-500 sm:text-base">
            Understand your digital risks, identify potential threats,
            and make more informed security decisions.
          </p>
        </div>

        <div
          ref={workspaceSectionRef}
          className="relative mt-14"
          onMouseLeave={deactivateWorkspace}
        >
          <div className="relative flex items-start gap-5">

            {WORKSPACES.map((workspace, index) => {
              const isActive = activeWorkspace === workspace.id;
              const isOther =
                activeWorkspace !== null && !isActive;
              const isExpanded = activeWorkspace !== null;
              const isRevealed =
                revealedWorkspace === workspace.id;

              return (
                <motion.div
                  key={workspace.id}
                  onMouseEnter={() => activateWorkspace(workspace.id)}
                  onUpdate={syncPageScroll}
                  animate={{
                    flex: isActive ? 1 : isOther ? 0 : 1,
                    height: isExpanded
                      ? isActive ? 390 : 112
                      : 190,
                    x: isOther ? (index === 0 ? 100 : -100) : 0,
                    opacity: isOther ? 0 : 1,
                    scale: isOther ? 0.94 : 1,
                  }}
                  transition={{
                    flex: spring,
                    height: { ...spring, stiffness: 75 },
                    x: {
                      type: "spring",
                      stiffness: 100,
                      damping: 25,
                      mass: 0.9,
                    },
                    opacity: {
                      duration: 0.55,
                      ease: "easeInOut",
                    },
                    scale: spring,
                  }}
                  style={{
                    minWidth: 0,
                    alignSelf: "stretch",
                    zIndex: isActive ? 20 : isOther ? 1 : 5,
                    pointerEvents: isOther ? "none" : "auto",
                  }}
                  className={`relative w-full flex-1 overflow-hidden rounded-2xl border ${
                    isActive
                      ? "border-signal-400/50 bg-white/[0.045] shadow-[0_0_55px_rgba(6,182,212,0.10)]"
                      : "border-white/10 bg-white/[0.025] hover:border-signal-400/40"
                  }`}
                >

                  {!isActive && (
                    <motion.button
                      type="button"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.35 }}
                      onClick={() => enterWorkspace(workspace.id)}
                      className="absolute inset-0 flex w-full flex-col justify-between p-7 text-left"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-3xl text-signal-400">
                          {workspace.icon}
                        </span>
                        <span className="text-xl text-mist-500">→</span>
                      </div>

                      <div>
                        <h2 className="text-2xl font-medium">
                          {workspace.title}
                        </h2>

                        <p className="mt-2 text-sm leading-6 text-mist-500">
                          {workspace.description}
                        </p>

                        <div className="mt-5 flex flex-wrap gap-2">
                          {workspace.features.slice(0, 2).map((feature) => (
                            <span
                              key={feature}
                              className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-mist-500"
                            >
                              {feature}
                            </span>
                          ))}
                        </div>
                      </div>
                    </motion.button>
                  )}

                  <AnimatePresence>
                    {isActive && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.35 }}
                        className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-2xl bg-ink-900/70 p-8 backdrop-blur-xl"
                      >

                        <motion.div
                          animate={{ opacity: isRevealed ? 0 : 1 }}
                          transition={{ duration: 0.55 }}
                          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.045] via-ink-900/50 to-signal-400/[0.06]"
                        />

                        <div className="relative">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-signal-400">
                            {workspace.label}
                          </p>

                          <div className="mt-5 flex items-center gap-5">
                            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border border-signal-400/30 bg-signal-400/[0.06] shadow-[0_0_45px_rgba(6,182,212,0.12)]">
                              <span className="text-6xl text-signal-400">
                                {workspace.icon}
                              </span>
                            </div>

                            <h2 className="text-3xl font-semibold leading-tight">
                              {workspace.heading}
                            </h2>
                          </div>
                        </div>

                        <AnimatePresence>
                          {isRevealed && (
                            <motion.div
                              initial={{ opacity: 0, y: 10, filter: "blur(5px)" }}
                              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                              exit={{ opacity: 0, y: 6, filter: "blur(4px)" }}
                              transition={{
                                duration: 0.55,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                              className="relative flex flex-1 flex-col justify-between"
                            >
                              <div>
                                <p className="mt-5 text-sm leading-6 text-mist-500">
                                  {workspace.details}
                                </p>

                                <div className="mt-5">
                                  <p className="text-xs font-semibold uppercase tracking-wider text-mist-300">
                                    MADE FOR
                                  </p>
                                  <p className="mt-2 text-xs leading-5 text-mist-500">
                                    {workspace.audience}
                                  </p>
                                </div>
                              </div>

                              <div>
                                <div className="mb-5 flex flex-wrap gap-2">
                                  {workspace.features.map((feature) => (
                                    <span
                                      key={feature}
                                      className="rounded-full border border-white/10 bg-white/[0.025] px-3 py-1.5 text-[10px] text-mist-300"
                                    >
                                      {feature}
                                    </span>
                                  ))}
                                </div>

                                <button
                                  type="button"
                                  onClick={() => enterWorkspace(workspace.id)}
                                  className="flex items-center gap-3 rounded-lg bg-signal-400 px-5 py-3 text-sm font-semibold text-ink-950 transition-all hover:bg-cyan-300 hover:shadow-[0_0_25px_rgba(34,211,238,0.2)]"
                                >
                                  Enter {workspace.title} Workspace
                                  <span>→</span>
                                </button>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}

          </div>
        </div>

        <p className="mt-10 text-center text-xs tracking-wide text-mist-500">
          Choose your workspace to continue
        </p>

      </motion.section>
    </main>
  );
}
