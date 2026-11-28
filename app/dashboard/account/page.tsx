"use client";
import { useState } from "react";
import Link from "next/link";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { BatteryBar, Button, StatusDot } from "@/components/ui/Primitives";

export default function AccountPage() {
  const { user, customer, customerId, displayName, devices } = useAuth();
  const [message,setMessage] = useState("");
  const [error,setError] = useState("");
  const [sending,setSending] = useState(false);
  const reset = async () => { if (!user?.email) return; setSending(true); setMessage(""); setError(""); try { await sendPasswordResetEmail(auth,user.email); setMessage("Password reset link sent to " + user.email + "."); } catch { setError("Could not send the password reset email. Please try again."); } finally { setSending(false); } };
  return <div className="page-shell max-w-5xl space-y-5">
    <div className="page-heading"><div><h1 className="page-title">Account</h1><p className="page-subtitle">Profile and device access</p></div></div>
    <section className="panel"><div className="panel-header"><h2 className="panel-title">Profile</h2></div><dl className="grid gap-px bg-[var(--border-subtle)] sm:grid-cols-2"><div className="bg-[var(--bg-surface)] p-4"><dt className="text-xs muted">Name</dt><dd className="mt-1 font-medium">{displayName}</dd></div><div className="bg-[var(--bg-surface)] p-4"><dt className="text-xs muted">Email</dt><dd className="mt-1 break-all">{user?.email}</dd></div><div className="bg-[var(--bg-surface)] p-4"><dt className="text-xs muted">Account status</dt><dd className="mt-1"><StatusDot status={customer?.status?.toLowerCase() === "inactive" ? "offline" : "online"}/></dd></div><div className="bg-[var(--bg-surface)] p-4"><dt className="text-xs muted">Customer record ID</dt><dd className="mono mt-1 break-all text-xs">{customerId || "Not linked"}</dd></div><div className="bg-[var(--bg-surface)] p-4 sm:col-span-2"><dt className="text-xs muted">Auth UID</dt><dd className="mono mt-1 break-all text-xs">{user?.uid}</dd></div></dl></section>
    <section className="panel"><div className="panel-header"><h2 className="panel-title">Assigned devices <span className="mono muted">({devices.length})</span></h2></div>{devices.length === 0 ? <div className="p-4 text-sm muted">No devices assigned yet.</div> : <ul className="divide-y divide-[var(--border-subtle)]">{devices.map(d => <li key={d.id}><Link href={"/dashboard/devices/" + encodeURIComponent(d.id)} className="flex min-h-14 items-center justify-between gap-3 px-4 py-3 hover:bg-[var(--bg-subtle)]"><span className="mono font-medium">{d.id}</span><span className="flex items-center gap-4"><StatusDot status={d.status}/><BatteryBar value={d.battery}/></span></Link></li>)}</ul>}</section>
    <section className="panel p-4 sm:p-5"><h2 className="panel-title">Security</h2><p className="mt-2 text-sm muted">Send a password reset link to {user?.email}.</p>{message && <p role="status" className="mt-3 text-sm text-[var(--online-text)]">{message}</p>}{error && <p role="alert" className="mt-3 text-sm text-[var(--offline-text)]">{error}</p>}<Button onClick={reset} disabled={sending || !user?.email} className="mt-4">{sending ? "Sending…" : "Send password reset email"}</Button></section>
  </div>;
}
