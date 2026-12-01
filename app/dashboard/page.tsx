"use client";

import { useState } from "react";
import Link from "next/link";
import { BatteryLow, CircleCheck, CloudSun, RadioTower, RefreshCw, Thermometer, Droplets } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { BatteryBar, Button, EmptyState, StatusDot } from "@/components/ui/Primitives";
import { DeviceCardSkeleton, MetricSkeleton } from "@/components/ui/Skeleton";
import { freshness, reading } from "@/lib/presentation";

export default function DashboardOverviewPage() {
  const { customer, devices, devicesLoading, devicesError, refreshDevices } = useAuth();
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);
  const online = devices.filter(d => d.status === "online").length;
  const offline = devices.filter(d => d.status === "offline").length;
  const lowBattery = devices.filter(d => d.battery !== undefined && d.battery < 20).length;
  const needsAttention = devices.filter(d => d.status === "offline" || (d.battery !== undefined && d.battery < 20)).length;
  const sorted = [...devices].sort((a,b) => (a.status === "offline" ? 0 : a.battery !== undefined && a.battery < 20 ? 1 : 2) - (b.status === "offline" ? 0 : b.battery !== undefined && b.battery < 20 ? 1 : 2));
  const refresh = async () => { await refreshDevices(); setLastRefreshed(new Date()); };
  const statusHeading = devicesError ? "Sensor status unavailable" : devicesLoading ? "Checking sensor status" : devices.length === 0 ? "No sensors assigned yet" : needsAttention > 0 ? `${needsAttention} ${needsAttention === 1 ? "sensor needs" : "sensors need"} attention` : "All sensors are online";
  const statusDetail = devicesError ? "Check your connection, then refresh the data." : devicesLoading ? "Loading the latest readings from your devices." : devices.length === 0 ? "Contact Harit Vikas support to add sensors to your account." : `${online} online · ${offline} offline · ${lowBattery} low battery`;
  const metrics = [
    { label: "Total devices", value: devices.length, icon: RadioTower, note: "Assigned to your account", tone: "ink" },
    { label: "Online now", value: online, icon: CircleCheck, note: "Currently connected", tone: "green" },
    { label: "Offline", value: offline, icon: CloudSun, note: "Check power or connection", tone: "blue" },
    { label: "Low battery", value: lowBattery, icon: BatteryLow, note: "Below 20% charge", tone: "orange" },
  ];

  return <div className="page-shell aim-overview">
    <div className="aim-overview-heading"><div><div className="aim-eyebrow">AIM / OVERVIEW</div><h1 className="page-title">Farm overview</h1><p className="page-subtitle">Sensor status and latest field readings.</p></div><Button onClick={refresh} disabled={devicesLoading} className="aim-refresh"><RefreshCw size={16} className={devicesLoading ? "animate-spin" : ""}/>{devicesLoading ? "Refreshing" : "Refresh data"}</Button></div>

    <div className="aim-section-heading"><div><span className="aim-eyebrow">NETWORK HEALTH</span><h2>At a glance</h2></div><span className="aim-asof">Updated {lastRefreshed ? freshness(lastRefreshed).label : "on page load"}</span></div>
    <div className="aim-metric-grid">{metrics.map(({label,value,icon:Icon,note,tone}) => devicesLoading ? <MetricSkeleton key={label}/> : <article key={label} className={`aim-metric-card aim-tone-${tone}`}><div className="aim-metric-top"><span>{label}</span><Icon size={20} strokeWidth={1.7}/></div><div className="aim-metric-value">{value}</div><div className="aim-metric-bottom"><span className="aim-metric-indicator"/>{note}</div></article>)}</div>

    <section className="aim-device-section"><div className="aim-section-heading"><div><span className="aim-eyebrow">YOUR SENSORS</span><h2>Device activity</h2><p>Latest readings from your assigned devices</p></div>{devices.length > 0 && <Link href="/dashboard/devices" className="aim-view-all">View all devices</Link>}</div>
      {devicesLoading ? <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{[0,1,2].map(i => <DeviceCardSkeleton key={i}/>)}</div> : devicesError ? <EmptyState title="Could not load devices" description="Check your connection and try again." action={<Button onClick={refresh}>Retry</Button>}/> : devices.length === 0 ? <EmptyState title="No devices assigned yet" description={customer ? "Contact Harit Vikas support to assign a device to your account." : "No matching customer profile was found. Contact Harit Vikas support."}/> : <div className="aim-device-list">{sorted.slice(0,5).map(device => { const age = freshness(device.live?.updatedAt ?? device.lastSeen); return <Link key={device.id} href={"/dashboard/devices/" + encodeURIComponent(device.id)} className="aim-device-row"><div className="aim-device-identity"><span className="aim-device-icon"><RadioTower size={19}/></span><span className="min-w-0"><strong className="block truncate">{device.id}</strong><small className="block">Updated {age.label}{age.stale ? " · stale" : ""}</small></span></div><span className="aim-device-reading"><Thermometer size={15}/>{reading(device.live?.temperature,"°C")}</span><span className="aim-device-reading"><Droplets size={15}/>{reading(device.live?.moisture,"%")}</span><span className="aim-device-battery"><BatteryBar value={device.battery}/></span><span className="aim-device-status"><StatusDot status={device.status}/></span></Link>; })}</div>}
    </section>
  </div>;
}
