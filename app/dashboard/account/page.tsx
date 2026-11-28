"use client";

import { useState } from "react";
import Link from "next/link";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { Badge } from "@/components/ui/Badge";
import {
  UserCircle,
  Mail,
  Smartphone,
  KeyRound,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

export default function AccountPage() {
  const { user, customer, customerId, displayName, devices } = useAuth();
  const [resetMsg, setResetMsg] = useState("");
  const [resetErr, setResetErr] = useState("");
  const [sending, setSending] = useState(false);

  const handlePasswordReset = async () => {
    if (!user?.email) return;
    setSending(true);
    setResetMsg("");
    setResetErr("");
    try {
      await sendPasswordResetEmail(auth, user.email);
      setResetMsg(`Password reset link sent to ${user.email}.`);
    } catch (err) {
      console.error(err);
      setResetErr("Failed to send password reset email. Please try again later.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="p-5 sm:p-8 lg:p-10 max-w-4xl mx-auto space-y-6">
      <div className="pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
          My Account
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Your customer profile and assigned device access.
        </p>
      </div>

      <div className="p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-5">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 flex items-center justify-center">
              <UserCircle size={26} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                {displayName}
              </h2>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                <Mail size={14} /> {user?.email}
              </p>
            </div>
          </div>

          <Badge
            variant={
              customer?.status?.toLowerCase() === "inactive" ? "offline" : "online"
            }
          >
            {customer?.status || "active"}
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-zinc-100 dark:border-zinc-800 text-sm">
          <div>
            <span className="text-xs text-zinc-400 uppercase tracking-wider font-semibold">
              Auth UID
            </span>
            <p className="font-mono text-xs mt-1 text-zinc-700 dark:text-zinc-300 break-all">
              {user?.uid}
            </p>
          </div>
          <div>
            <span className="text-xs text-zinc-400 uppercase tracking-wider font-semibold">
              Customer Record ID
            </span>
            <p className="font-mono text-xs mt-1 text-zinc-700 dark:text-zinc-300 break-all">
              {customerId || "Not linked"}
            </p>
          </div>
        </div>
      </div>

      {/* Assigned Devices */}
      <div className="p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-4">
        <div className="flex items-center gap-2">
          <Smartphone size={18} className="text-emerald-600 dark:text-emerald-400" />
          <h3 className="text-base font-semibold">
            Assigned Devices ({devices.length})
          </h3>
        </div>

        {devices.length === 0 ? (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            No devices are currently assigned to your account.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {devices.map((d) => (
              <Link
                key={d.id}
                href={`/dashboard/devices/${encodeURIComponent(d.id)}`}
                className="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 font-mono text-xs font-semibold hover:border-emerald-500 transition-colors"
              >
                {d.id}
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Security */}
      <div className="p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-4">
        <div className="flex items-center gap-2">
          <KeyRound size={18} className="text-emerald-600 dark:text-emerald-400" />
          <h3 className="text-base font-semibold">Security</h3>
        </div>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Need to update your password? We can send a password reset link to{" "}
          <span className="font-medium text-zinc-800 dark:text-zinc-200">
            {user?.email}
          </span>
          .
        </p>

        {resetMsg && (
          <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 size={15} /> {resetMsg}
          </div>
        )}

        {resetErr && (
          <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle size={15} /> {resetErr}
          </div>
        )}

        <button
          onClick={handlePasswordReset}
          disabled={sending || !user?.email}
          className="px-4 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer"
        >
          {sending ? "Sending..." : "Send Password Reset Email"}
        </button>
      </div>
    </div>
  );
}
