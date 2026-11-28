"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import {
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from "firebase/auth";
import { useRouter } from "next/navigation";
import { auth } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import {
  Lock,
  Mail,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Eye,
  EyeOff,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && user) {
      router.replace("/dashboard");
    }
  }, [user, authLoading, router]);

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError("");
    setInfo("");

    if (!email.trim() && !password.trim()) {
      setError("Please enter your email and password.");
      return;
    }
    if (!email.trim()) {
      setError("Email address cannot be empty.");
      return;
    }
    if (!password.trim()) {
      setError("Password cannot be empty.");
      return;
    }

    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      router.push("/dashboard");
    } catch (err: unknown) {
      console.error(err);
      const code = (err as { code?: string })?.code;
      if (code === "auth/user-not-found") {
        setError("No account found with this email address.");
      } else if (code === "auth/wrong-password") {
        setError("Incorrect password. Please try again.");
      } else if (code === "auth/invalid-email") {
        setError("Please enter a valid email address.");
      } else if (code === "auth/invalid-credential") {
        setError("Invalid email or password.");
      } else if (code === "auth/too-many-requests") {
        setError("Too many failed login attempts. Please try again later.");
      } else {
        setError("Login failed. Please check your credentials.");
      }
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setError("");
    setInfo("");
    if (!email.trim()) {
      setError("Enter your email address above first, then click Forgot password.");
      return;
    }
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setInfo("Password reset link sent to your email address.");
    } catch (err: unknown) {
      if ((err as { code?: string })?.code === "auth/invalid-email") {
        setError("Please enter a valid email address.");
      } else {
        setError("Could not send password reset email. Please verify your email.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen w-full flex flex-col justify-between text-white relative overflow-hidden"
      style={{
        backgroundColor: "#0a1312",
        backgroundImage: `
          radial-gradient(circle at 15% 20%, rgba(15, 165, 111, 0.18) 0%, transparent 45%),
          radial-gradient(circle at 85% 80%, rgba(46, 204, 113, 0.14) 0%, transparent 45%)
        `,
      }}
    >
      {/* Top Header */}
      <header className="w-full flex items-center justify-between p-6 sm:px-10 max-w-7xl mx-auto z-10">
        <div className="flex items-center gap-4">
          <Image
            src="/HV_logo_TM_nobg.png"
            alt="Harit Vikas Logo"
            width={64}
            height={64}
            className="w-14 h-14 sm:w-16 sm:h-16 object-contain filter drop-shadow-md"
            priority
          />
          <div className="flex flex-col leading-tight">
            <span className="font-bold text-2xl sm:text-3xl tracking-tight text-white">
              Saaya
            </span>
            <span className="text-sm sm:text-base font-semibold text-emerald-400 tracking-wide mt-0.5">
              Harit Vikas
            </span>
          </div>
        </div>
        <span className="text-xs font-medium uppercase tracking-widest px-3 py-1.5 rounded-full border border-emerald-500/30 bg-emerald-950/60 text-emerald-300">
          Customer Portal
        </span>
      </header>

      {/* Centered Glass Login Card */}
      <main className="flex-1 flex items-center justify-center px-4 py-8 z-10">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-[440px] rounded-2xl p-8 sm:p-10 transition-all"
          style={{
            background: "rgba(13, 27, 24, 0.8)",
            backdropFilter: "blur(24px)",
            WebkitBackdropFilter: "blur(24px)",
            border: "1px solid rgba(46, 204, 113, 0.25)",
            boxShadow:
              "0 25px 50px -12px rgba(0, 0, 0, 0.75), 0 0 40px -5px rgba(15, 165, 111, 0.25)",
          }}
        >
          <div className="flex flex-col items-center text-center mb-7">
            <div className="mb-4 flex items-center justify-center">
              <Image
                src="/HV_logo_TM_nobg.png"
                alt="Harit Vikas Logo"
                width={112}
                height={112}
                className="w-24 h-24 sm:w-28 sm:h-28 object-contain filter drop-shadow-[0_4px_16px_rgba(15,165,111,0.3)]"
                priority
              />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Welcome Back
            </h1>
            <p className="text-sm text-emerald-300/80 mt-1.5 max-w-[320px]">
              Sign in to monitor your assigned Saaya devices and live field telemetry.
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-sm flex items-center gap-2.5">
              <AlertCircle size={18} className="shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {info && (
            <div className="mb-5 p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-200 text-sm flex items-center gap-2.5">
              <CheckCircle2 size={18} className="shrink-0 text-emerald-400" />
              <span>{info}</span>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-emerald-100/90 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-emerald-400/70">
                  <Mail size={18} />
                </div>
                <input
                  type="email"
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-emerald-500/20 bg-slate-950/60 text-white placeholder:text-slate-500 text-sm py-2.5 pl-10 pr-3.5 transition-all outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/30"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-medium text-emerald-100/90">
                  Password
                </label>
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  disabled={loading}
                  className="text-xs text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-emerald-400/70">
                  <Lock size={18} />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-emerald-500/20 bg-slate-950/60 text-white placeholder:text-slate-500 text-sm py-2.5 pl-10 pr-10 transition-all outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/30"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-emerald-300 cursor-pointer"
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/40 transition-all cursor-pointer"
            >
              {loading ? (
                <span>Signing in...</span>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </div>
        </form>
      </main>

      <footer className="w-full text-center py-5 text-xs text-slate-500 z-10">
        © {new Date().getFullYear()} Harit Vikas · Saaya IoT Platform
      </footer>
    </div>
  );
}
