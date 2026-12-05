"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword, sendPasswordResetEmail } from "firebase/auth";
import { Eye, EyeOff } from "lucide-react";
import { auth } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { Button, Input } from "@/components/ui/Primitives";

export default function LoginPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [showPassword,setShowPassword] = useState(false);
  const [error,setError] = useState("");
  const [info,setInfo] = useState("");
  const [loading,setLoading] = useState(false);
  useEffect(() => { if (!authLoading && user) router.replace("/dashboard"); }, [authLoading,user,router]);
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault(); setError(""); setInfo("");
    if (!email.trim()) { setError("Email address cannot be empty."); return; }
    if (!password.trim()) { setError("Password cannot be empty."); return; }
    setLoading(true);
    try { await signInWithEmailAndPassword(auth,email.trim(),password); router.push("/dashboard"); }
    catch (err: unknown) { const code = (err as {code?: string})?.code; setError(code === "auth/invalid-email" ? "Please enter a valid email address." : code === "auth/too-many-requests" ? "Too many failed attempts. Please try again later." : code === "auth/user-not-found" ? "No account found with this email address." : code === "auth/wrong-password" ? "Incorrect password. Please try again." : "Invalid email or password."); setLoading(false); }
  };
  const handleForgotPassword = async () => {
    setError(""); setInfo("");
    if (!email.trim()) { setError("Enter your email address above first."); return; }
    setLoading(true);
    try { await sendPasswordResetEmail(auth,email.trim()); setInfo("Password reset link sent to your email address."); }
    catch (err: unknown) { setError((err as {code?: string})?.code === "auth/invalid-email" ? "Please enter a valid email address." : "Could not send password reset email. Please verify your email."); }
    finally { setLoading(false); }
  };
  return <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
    <header className="mx-auto flex max-w-6xl items-center px-5 py-5"><Link href="/" aria-label="Back to AIM home" className="inline-flex items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--brand-primary)]"><Image src="/HV_logo_TM_nobg.png" alt="" width={38} height={38} className="h-9 w-9 object-contain" priority/><span><span className="block text-base font-semibold leading-tight">AIM</span><span className="block text-xs muted">Harit Vikas · Customer portal</span></span></Link></header>
    <main className="flex min-h-[calc(100vh-140px)] items-center justify-center px-4 pb-12"><form onSubmit={handleLogin} className="panel w-full max-w-[420px] p-6 sm:p-8">
      <h1 className="text-xl font-semibold">Sign in</h1><p className="mt-2 text-sm muted">Use your assigned account to view soil sensor data.</p>
      <div className="mt-7 space-y-5">
        <div><label htmlFor="email" className="mb-2 block text-sm font-medium">Email address</label><Input id="email" type="email" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} disabled={loading} aria-invalid={Boolean(error && !email.trim())} aria-describedby={error ? "login-error" : undefined} placeholder="name@example.com"/></div>
        <div><div className="mb-2 flex items-center justify-between"><label htmlFor="password" className="text-sm font-medium">Password</label><button type="button" onClick={handleForgotPassword} disabled={loading} className="min-h-11 text-sm font-medium text-[var(--brand-primary)]">Forgot password?</button></div><div className="relative"><Input id="password" type={showPassword ? "text" : "password"} autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} disabled={loading} aria-invalid={Boolean(error && !password.trim())} aria-describedby={error ? "login-error" : undefined} className="pr-12"/><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-1 top-0 flex h-11 w-11 items-center justify-center muted">{showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}</button></div></div>
      </div>
      {error && <p id="login-error" role="alert" className="mt-4 text-sm text-[var(--offline-text)]">{error}</p>}{info && <p role="status" className="mt-4 text-sm text-[var(--online-text)]">{info}</p>}
      <Button type="submit" variant="primary" disabled={loading} className="mt-6 w-full">{loading ? "Signing in…" : "Sign in"}</Button>
    </form></main><footer className="py-5 text-center text-xs muted">© {new Date().getFullYear()} Harit Vikas</footer>
  </div>;
}
