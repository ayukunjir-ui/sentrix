
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from "../lib/supabase";
import Logo from "../components/logo";

export default function WorkspaceAccess() {
  const navigate = useNavigate();
  const location = useLocation();

  const workspace = location.state?.workspace || "personal";

  const [mode, setMode] = useState("signin");
  const [name, setName] = useState("");
  const [workspaceName, setWorkspaceName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [needsWorkspaceName, setNeedsWorkspaceName] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Find an existing workspace or create one.
  const resolveWorkspace = async (user, suppliedName = "") => {
    const { data: memberships, error: membershipError } =
      await supabase
        .from("workspace_members")
        .select("workspace_id, role, joined_at")
        .eq("user_id", user.id)
        .order("joined_at", { ascending: false });

    if (membershipError) throw membershipError;

    const workspaceIds = (memberships || []).map(
      (membership) => membership.workspace_id
    );

    if (workspaceIds.length > 0) {
      const { data: existingWorkspace, error: workspaceError } =
        await supabase
          .from("workspaces")
          .select("id, name, type")
          .in("id", workspaceIds)
          .eq("type", workspace)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();

      if (workspaceError) throw workspaceError;

      if (existingWorkspace) {
        const membership = memberships.find(
          (item) => item.workspace_id === existingWorkspace.id
        );

        navigate(workspace === "business" ? "/business" : "/personal", {
          state: {
            workspaceId: existingWorkspace.id,
            workspaceName: existingWorkspace.name,
            role: membership?.role || "member",
          },
        });

        return true;
      }
    }

    const storedName = user.user_metadata?.workspace_name;
    const finalName = (suppliedName || storedName || "").trim();

    if (!finalName) {
      setNeedsWorkspaceName(true);
      setMessage(
        "Your account doesn't have a workspace yet. Enter a name to create one."
      );
      return false;
    }

    const { data: newWorkspaceId, error: createError } =
      await supabase.rpc("create_workspace", {
        workspace_name: finalName,
        workspace_type: workspace,
      });

    if (createError) throw createError;

    navigate(workspace === "business" ? "/business" : "/personal", {
      state: {
        workspaceId: newWorkspaceId,
        workspaceName: finalName,
        role: "owner",
      },
    });

    return true;
  };

  const handleAuth = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setMessage("");

    try {
      if (mode === "signup") {
        if (workspaceName.trim().length < 2) {
          throw new Error("Workspace name must contain at least 2 characters.");
        }

        if (workspaceName.trim().length > 80) {
          throw new Error("Workspace name cannot exceed 80 characters.");
        }

        const { data, error: signupError } =
          await supabase.auth.signUp({
            email,
            password,
            options: {
              data: {
                full_name: name.trim(),
                workspace_type: workspace,
                workspace_name: workspaceName.trim(),
              },
            },
          });

        if (signupError) throw signupError;

        if (data.session && data.user) {
          await resolveWorkspace(data.user, workspaceName);
        } else {
          setMessage(
            "Account created! Verify your email, then sign in to access your workspace."
          );
        }
      } else if (mode === "signin") {
        const { data, error: signinError } =
          await supabase.auth.signInWithPassword({
            email,
            password,
          });

        if (signinError) throw signinError;

        if (!data.user) {
          throw new Error("Could not retrieve your account.");
        }

        await resolveWorkspace(data.user, workspaceName);
      } else {
        const { error: resetError } =
          await supabase.auth.resetPasswordForEmail(email);

        if (resetError) throw resetError;

        setMessage(
          "Password reset instructions have been sent to your email."
        );
      }
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleGuest = () => {
    navigate(workspace === "business" ? "/business" : "/personal", {
      state: { guest: true },
    });
  };

  const title =
    mode === "signup"
      ? "Create your account."
      : mode === "forgot"
      ? "Reset your password."
      : "Welcome back.";

  return (
    <main className="relative min-h-screen overflow-hidden bg-ink-950 text-mist-100 flex items-center justify-center px-6 py-16">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-40 -left-40 h-[500px] w-[500px] rounded-full bg-signal-500/10 blur-[130px]" />
        <div className="absolute -bottom-40 -right-40 h-[500px] w-[500px] rounded-full bg-soft-500/10 blur-[130px]" />
        <div className="absolute inset-0 opacity-[0.035] bg-[linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)] bg-[size:55px_55px]" />
      </div>

      <motion.section
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65 }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="flex justify-center mb-10">
          <Logo />
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/[0.035] p-8 shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-10">
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-signal-400">
              {workspace} workspace
            </p>

            <h1 className="mt-4 text-3xl font-semibold tracking-tight">
              {title}
            </h1>

            <p className="mt-3 text-sm leading-6 text-mist-500">
              {mode === "signup"
                ? "Create your SENTRIX account and take control of your digital security."
                : mode === "forgot"
                ? "Enter your email address and we'll send you password reset instructions."
                : "Sign in to continue to your SENTRIX workspace."}
            </p>
          </div>

          <form onSubmit={handleAuth} className="space-y-5">
            <AnimatePresence mode="wait">
              {mode === "signup" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <label className="mb-2 block text-sm text-mist-300">
                    Full name
                  </label>

                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none transition focus:border-signal-400"
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {(mode === "signup" || needsWorkspaceName) && (
              <div>
                <label className="mb-2 block text-sm text-mist-300">
                  {workspace === "business"
                    ? "Organisation name"
                    : "Workspace name"}
                </label>

                <input
                  required
                  minLength={2}
                  maxLength={80}
                  value={workspaceName}
                  onChange={(e) => setWorkspaceName(e.target.value)}
                  placeholder={
                    workspace === "business"
                      ? "e.g. Acme Technologies"
                      : "e.g. My Personal Workspace"
                  }
                  className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none transition focus:border-signal-400"
                />
              </div>
            )}

            <div>
              <label className="mb-2 block text-sm text-mist-300">
                Email address
              </label>

              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none transition focus:border-signal-400"
              />
            </div>

            {mode !== "forgot" && (
              <div>
                <label className="mb-2 block text-sm text-mist-300">
                  Password
                </label>

                <input
                  required
                  minLength={8}
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none transition focus:border-signal-400"
                />
              </div>
            )}

            {mode === "signin" && !needsWorkspaceName && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setMode("forgot");
                    setError("");
                    setMessage("");
                  }}
                  className="text-xs text-signal-400 transition hover:text-signal-300"
                >
                  Forgot password?
                </button>
              </div>
            )}

            {error && (
              <p role="alert" className="text-sm text-danger">
                {error}
              </p>
            )}

            {message && (
              <p role="status" className="text-sm text-good">
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-signal-500 py-3.5 text-sm font-semibold text-ink-950 transition hover:bg-signal-400 disabled:opacity-50"
            >
              {loading
                ? "Please wait..."
                : mode === "signup"
                ? "Create account"
                : mode === "forgot"
                ? "Send reset link"
                : needsWorkspaceName
                ? "Create workspace"
                : "Sign in"}
            </button>
          </form>

          <div className="my-7 flex items-center gap-4">
            <div className="h-px flex-1 bg-white/10" />
            <span className="text-xs text-mist-500">OR</span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          <button
            onClick={handleGuest}
            className="w-full rounded-xl border border-white/10 py-3.5 text-sm text-mist-300 transition hover:border-signal-400/50 hover:bg-white/5"
          >
            Continue as guest
          </button>

          <div className="mt-8 text-center text-sm text-mist-500">
            {mode === "forgot" ? (
              <button
                onClick={() => {
                  setMode("signin");
                  setError("");
                  setMessage("");
                }}
                className="text-signal-400 hover:text-signal-300"
              >
                Back to sign in
              </button>
            ) : (
              <>
                {mode === "signup"
                  ? "Already have an account?"
                  : "New to SENTRIX?"}{" "}

                <button
                  onClick={() => {
                    setMode(mode === "signup" ? "signin" : "signup");
                    setNeedsWorkspaceName(false);
                    setError("");
                    setMessage("");
                  }}
                  className="font-medium text-signal-400 hover:text-signal-300"
                >
                  {mode === "signup" ? "Sign in" : "Create account"}
                </button>
              </>
            )}
          </div>
        </div>

        <button
          onClick={() => navigate("/")}
          className="mt-7 w-full text-center text-xs text-mist-500 transition hover:text-mist-300"
        >
          ← Back to workspace selection
        </button>
      </motion.section>
    </main>
  );
}
