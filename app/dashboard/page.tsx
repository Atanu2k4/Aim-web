"use client";
import { useState } from "react";
import Link from "next/link";
import { RefreshCw, ChevronRight } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { BatteryBar, Button, EmptyState, StatusDot } from "@/components/ui/Primitives";
import { DeviceCardSkeleton, MetricSkeleton } from "@/components/ui/Skeleton";
import { freshness, reading } from "@/lib/presentation";

export default function DashboardOverviewPage() {
  const { customer, devices, devicesLoading, devicesError, refreshDevices } = useAuth();
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);
  const counts = [["My devices", devices.length], ["Online", devices.filter(d => d.status === "online").length], ["Offline", devices.filter(d => d.status === "offline").length], ["Low battery", devices.filter(d => d.battery !== undefined && d.battery < 20).length]] as const;
  const sorted = [...devices].sort((a,b) => (a.status === "offline" ? 0 : a.battery !== undefined && a.battery < 20 ? 1 : 2) - (b.status === "offline" ? 0 : b.battery !== undefined && b.battery < 20 ? 1 : 2));
  const refresh = async () => { await refreshDevices(); setLastRefreshed(new Date()); };
  return <div className="page-shell space-y-6">
    <div className="page-heading"><div><h1 className="page-title">Overview</h1><p className="page-subtitle">Assigned soil sensors and their latest readings</p></div><div className="flex flex-wrap items-center gap-3"><span className="text-xs muted">Refreshed {lastRefreshed ? freshness(lastRefreshed).label : "on page load"}</span><Button onClick={refresh} disabled={devicesLoading}><RefreshCw size={16}/>{devicesLoading ? "Refreshing" : "Refresh"}</Button></div></div>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-px overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--border-subtle)]">{counts.map(([label,value]) => devicesLoading ? <MetricSkeleton key={label}/> : <div key={label} className="bg-[var(--bg-surface)] px-4 py-4"><div className="text-xs font-medium muted">{label}</div><div className="mono mt-2 text-[28px] font-semibold leading-none">{value}</div></div>)}</div>
    <div className="flex items-center justify-between gap-3"><h2 className="panel-title">Devices</h2>{devices.length > 0 && <Link href="/dashboard/devices" className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-[var(--brand-primary)]">View all <ChevronRight size={16}/></Link>}</div>
    {devicesLoading ? <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{[0,1,2].map(i => <DeviceCardSkeleton key={i}/>)}</div> : devicesError ? <EmptyState title="Could not load devices" description="Check your connection and try again." action={<Button onClick={refresh}>Retry</Button>}/> : devices.length === 0 ? <EmptyState title="No devices assigned yet" description={customer ? "Contact Harit Vikas support to assign a device to your account." : "No matching customer profile was found. Contact Harit Vikas support."}/> : <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{sorted.map(device => { const age = freshness(device.live?.updatedAt ?? device.lastSeen); return <Link key={device.id} href={"/dashboard/devices/" + encodeURIComponent(device.id)} className="panel block p-4 transition-colors duration-150 hover:border-[var(--brand-primary)]"><div className="flex items-start justify-between gap-3"><div><h3 className="mono text-base font-semibold">{device.id}</h3><p className="mt-1 text-xs muted">Last seen {freshness(device.lastSeen).label}</p></div><StatusDot status={device.status}/></div>{age.stale && <p className="mt-3 text-xs text-[var(--warning-text)]">Stale data · updated {age.label}</p>}<div className="mt-4 grid grid-cols-3 border-y border-[var(--border-subtle)] py-3">{[["Temperature", device.live?.temperature, "°C"],["Soil moisture", device.live?.moisture, "%"],["pH", device.live?.ph, "pH"]].map(([label,value,unit]) => <div key={String(label)} className="pr-2"><div className="text-xs muted">{label}</div><div className="mono mt-1 text-sm font-semibold">{reading(value as number | undefined, unit as string)}</div></div>)}</div><div className="mt-3 flex items-center justify-between"><BatteryBar value={device.battery}/><span className="text-xs muted">Updated {age.label}</span></div></Link>; })}</div>}
  </div>;
}
