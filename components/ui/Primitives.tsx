"use client";

import { useEffect, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from "react";
import { X } from "lucide-react";

export function Button({ variant = "secondary", className = "", children, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "quiet" }) {
  return <button {...props} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors duration-150 disabled:opacity-50 ${variant === "primary" ? "bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-hover)] dark:text-[#111713]" : variant === "quiet" ? "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]" : "border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"} ${className}`}>{children}</button>;
}
export function Input({ className = "", ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`control w-full ${className}`} />;
}
export function StatusDot({ status }: { status: "online" | "offline" | "warning" }) {
  const label = status === "online" ? "Online" : status === "offline" ? "Offline" : "Warning";
  return <span className="inline-flex items-center gap-2 text-sm font-medium"><span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ background: status === "online" ? "var(--online-text)" : status === "offline" ? "var(--offline-text)" : "var(--warning-text)" }} />{label}</span>;
}
export function BatteryBar({ value }: { value?: number }) {
  const pct = value === undefined || !Number.isFinite(Number(value)) ? 0 : Math.max(0, Math.min(100, Number(value)));
  return <span className="inline-flex items-center gap-2 mono text-sm" aria-label={value === undefined ? "Battery unavailable" : `Battery ${pct}%`}><span className="h-1.5 w-12 overflow-hidden rounded-sm bg-[var(--bg-muted)]"><span className="block h-full" style={{ width: `${pct}%`, background: pct < 20 ? "var(--warning-text)" : "var(--brand-primary)" }} /></span>{value === undefined ? "—" : `${pct}%`}</span>;
}
export function MetricTile({ label, value, unit, freshness, trend }: { label: string; value?: number; unit: string; freshness: string; trend?: string }) {
  return <div className="panel flex min-h-36 flex-col p-5"><div className="text-sm font-medium text-[var(--text-secondary)]">{label}</div><div className="mt-3 text-[30px] font-normal leading-none tabular tracking-tight">{value === undefined || !Number.isFinite(Number(value)) ? "—" : Number(value).toFixed(label === "pH" ? 2 : 1)} <span className="text-sm font-normal tracking-normal text-[var(--text-secondary)]">{unit}</span></div><div className="mt-auto pt-3 text-xs text-[var(--text-secondary)]">{trend ? `${trend} · ` : ""}{freshness}</div></div>;
}
export function DataTable({ children, className = "" }: { children: ReactNode; className?: string }) { return <div className={`overflow-auto ${className}`}><table className="data-table">{children}</table></div>; }
export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { key: T; label: string }[]; value: T; onChange: (value: T) => void }) { return <div role="tablist" className="flex gap-1 border-b border-[var(--border-subtle)]">{tabs.map(tab => <button key={tab.key} type="button" role="tab" aria-selected={value === tab.key} onClick={() => onChange(tab.key)} className={`min-h-11 border-b-2 px-3 text-sm font-medium ${value === tab.key ? "border-[var(--brand-primary)] text-[var(--text-primary)]" : "border-transparent text-[var(--text-secondary)]"}`}>{tab.label}</button>)}</div>; }
export function Modal({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => { if (!open) return; const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); }; window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey); }, [open, onClose]);
  if (!open) return null;
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}><section role="dialog" aria-modal="true" aria-label={title} className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-menu)]"><div className="mb-4 flex items-center justify-between"><h2 className="text-base font-semibold">{title}</h2><Button variant="quiet" onClick={onClose} aria-label="Close dialog"><X size={18}/></Button></div>{children}</section></div>;
}
export function Toast({ message, tone = "info", onClose }: { message: string; tone?: "info" | "error"; onClose: () => void }) { if (!message) return null; return <div role={tone === "error" ? "alert" : "status"} className="fixed bottom-4 right-4 z-[60] flex max-w-sm items-center gap-3 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] p-3 shadow-[var(--shadow-menu)]"><span>{message}</span><Button variant="quiet" onClick={onClose} aria-label="Dismiss notification"><X size={16}/></Button></div>; }
export function EmptyState({ title, description, action }: { title: string; description?: string; action?: ReactNode }) { return <div className="panel px-5 py-10"><h3 className="text-base font-semibold">{title}</h3>{description && <p className="mt-2 max-w-lg text-sm text-[var(--text-secondary)]">{description}</p>}{action && <div className="mt-4">{action}</div>}</div>; }
export function ChartCard({ title, children }: { title: string; children: ReactNode }) { return <section className="panel"><div className="panel-header"><h2 className="panel-title">{title}</h2></div><div className="p-4">{children}</div></section>; }
