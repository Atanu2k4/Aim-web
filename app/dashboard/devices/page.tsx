"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { RefreshCw, Search } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { BatteryBar, Button, DataTable, EmptyState, Input, StatusDot } from "@/components/ui/Primitives";
import { DeviceCardSkeleton } from "@/components/ui/Skeleton";
import { freshness, reading, toDate } from "@/lib/presentation";

type Filter = "all" | "online" | "offline";
type Sort = "id" | "status" | "battery" | "lastSeen";
export default function MyDevicesPage() {
  const { devices, devicesLoading, devicesError, refreshDevices } = useAuth();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("id");
  const [desc, setDesc] = useState(false);
  const counts = { all: devices.length, online: devices.filter(d => d.status === "online").length, offline: devices.filter(d => d.status === "offline").length };
  const rows = useMemo(() => devices.filter(d => d.id.toLowerCase().includes(search.trim().toLowerCase()) && (filter === "all" || d.status === filter)).sort((a,b) => { let n = 0; if (sort === "id") n = a.id.localeCompare(b.id); if (sort === "status") n = a.status.localeCompare(b.status); if (sort === "battery") n = (a.battery ?? -1) - (b.battery ?? -1); if (sort === "lastSeen") n = (toDate(a.lastSeen)?.getTime() ?? 0) - (toDate(b.lastSeen)?.getTime() ?? 0); return desc ? -n : n; }), [devices,search,filter,sort,desc]);
  const changeSort = (key: Sort) => { if (sort === key) setDesc(!desc); else { setSort(key); setDesc(false); } };
  return <div className="page-shell space-y-6">
    <div className="page-heading"><div><h1 className="page-title">My devices</h1><p className="page-subtitle">Sensors assigned to your account</p></div><Button onClick={() => refreshDevices()} disabled={devicesLoading}><RefreshCw size={16}/>{devicesLoading ? "Refreshing" : "Refresh"}</Button></div>
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><label className="relative block w-full sm:max-w-xs"><Search size={16} className="pointer-events-none absolute left-3 top-3.5 text-[var(--text-secondary)]"/><span className="sr-only">Search device ID</span><Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search device ID" className="pl-9"/></label><div className="inline-flex overflow-hidden rounded-md border border-[var(--border-strong)]" role="group" aria-label="Filter devices">{(["all","online","offline"] as const).map(key => <button key={key} aria-pressed={filter === key} onClick={() => setFilter(key)} className={"min-h-11 px-3 text-sm font-medium capitalize transition-colors " + (filter === key ? "bg-[var(--brand-primary)] text-white dark:text-[#111713]" : "bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]")}>{key} <span className="mono ml-1">{counts[key]}</span></button>)}</div></div>
    {devicesLoading ? <div className="grid gap-3 md:grid-cols-2">{[0,1,2].map(i => <DeviceCardSkeleton key={i}/>)}</div> : devicesError ? <EmptyState title="Could not load devices" description="Check your connection and try again." action={<Button onClick={refreshDevices}>Retry</Button>}/> : rows.length === 0 ? <EmptyState title={devices.length === 0 ? "No devices assigned yet" : "No matching devices"} description={devices.length === 0 ? "Contact Harit Vikas support to assign a device." : "Try another device ID or status filter."}/> : <>
      <div className="panel hidden overflow-hidden md:block"><DataTable><thead><tr>{[["id","Device ID"],["status","Status"],["battery","Battery"],["readings","Temperature / moisture"],["lastSeen","Last seen"],["open",""]].map(([key,label]) => <th key={key}>{key === "readings" || key === "open" ? label : <button onClick={() => changeSort(key as Sort)} className="inline-flex min-h-11 items-center gap-1 text-left hover:text-[var(--text-primary)]" aria-label={"Sort by " + label}>{label}{sort === key ? (desc ? " ↓" : " ↑") : ""}</button>}</th>)}</tr></thead><tbody>{rows.map(d => { const age = freshness(d.live?.updatedAt ?? d.lastSeen); return <tr key={d.id}><td className="mono font-semibold"><Link href={"/dashboard/devices/" + encodeURIComponent(d.id)} className="text-[var(--brand-primary)]">{d.id}</Link></td><td><StatusDot status={d.status}/></td><td><BatteryBar value={d.battery}/></td><td className="mono text-xs">{reading(d.live?.temperature,"°C")} / {reading(d.live?.moisture,"%")}<span className="block font-sans text-xs muted">Updated {age.label}{age.stale ? " · stale" : ""}</span></td><td className="text-sm">{freshness(d.lastSeen).label}</td><td><Link href={"/dashboard/devices/" + encodeURIComponent(d.id)} className="inline-flex min-h-11 items-center text-sm font-semibold text-[var(--brand-primary)]">Open</Link></td></tr>; })}</tbody></DataTable></div>
      <div className="space-y-2 md:hidden">{rows.map(d => { const age = freshness(d.live?.updatedAt ?? d.lastSeen); return <Link key={d.id} href={"/dashboard/devices/" + encodeURIComponent(d.id)} className="panel block p-4"><div className="flex justify-between gap-2"><strong className="mono">{d.id}</strong><StatusDot status={d.status}/></div><div className="mt-3 flex justify-between text-sm"><span className="muted">Battery</span><BatteryBar value={d.battery}/></div><div className="mt-2 mono text-sm">{reading(d.live?.temperature,"°C")} / {reading(d.live?.moisture,"%")}</div><p className="mt-2 text-xs muted">Updated {age.label}{age.stale ? " · stale" : ""} · Last seen {freshness(d.lastSeen).label}</p></Link>; })}</div>
    </>}
  </div>;
}
