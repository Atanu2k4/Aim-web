"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { Badge } from "@/components/ui/Badge";
import { DeviceCardSkeleton, MetricSkeleton } from "@/components/ui/Skeleton";
import {
  Smartphone,
  Radio,
  AlertTriangle,
  Battery,
  Thermometer,
  Droplets,
  FlaskConical,
  ChevronRight,
  RefreshCw,
  WifiOff,
} from "lucide-react";

import { TimestampValue } from "@/lib/userDevices";

function formatDate(timestamp: TimestampValue) {
  if (!timestamp) return "—";
  try {
    if (typeof timestamp === "object" && "toDate" in timestamp && timestamp.toDate) {
      return timestamp.toDate().toLocaleString([], {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    }
    return String(timestamp);
  } catch {
    return "—";
  }
}

function fmtVal(v: number | undefined, digits = 1, unit = "") {
  return v !== undefined && v !== null && !Number.isNaN(Number(v))
    ? `${Number(v).toFixed(digits)}${unit}`
    : "—";
}

export default function DashboardOverviewPage() {
  const {
    displayName,
    customer,
    devices,
    devicesLoading,
    refreshDevices,
  } = useAuth();

  const totalDevices = devices.length;
  const onlineCount = devices.filter((d) => d.status === "online").length;
  const offlineCount = totalDevices - onlineCount;
  const lowBatteryCount = devices.filter(
    (d) => d.battery !== undefined && d.battery < 20
  ).length;

  return (
    <div className="p-5 sm:p-8 lg:p-10 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
              Welcome, {displayName}
            </h1>
            {customer?.status && (
              <Badge variant={customer.status === "active" ? "online" : "neutral"}>
                {customer.status}
              </Badge>
            )}
          </div>
          <p className="text-sm sm:text-base text-zinc-500 dark:text-zinc-400 mt-1">
            Showing only the Saaya devices assigned to your account.
          </p>
        </div>

        <button
          onClick={() => refreshDevices()}
          disabled={devicesLoading}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer disabled:opacity-50 self-start sm:self-auto"
        >
          <RefreshCw size={15} className={devicesLoading ? "animate-spin" : ""} />
          <span>Refresh</span>
        </button>
      </div>

      {/* KPI Metrics */}
      {devicesLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricSkeleton />
          <MetricSkeleton />
          <MetricSkeleton />
          <MetricSkeleton />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
            <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 text-xs font-semibold uppercase tracking-wider">
              <span>My Devices</span>
              <Smartphone size={16} className="text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="text-3xl font-bold mt-2 text-zinc-900 dark:text-zinc-100">
              {totalDevices}
            </div>
            <p className="text-xs text-zinc-400 mt-1">Assigned to your profile</p>
          </div>

          <div className="p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
            <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 text-xs font-semibold uppercase tracking-wider">
              <span>Online Now</span>
              <Radio size={16} className="text-emerald-500" />
            </div>
            <div className="text-3xl font-bold mt-2 text-emerald-600 dark:text-emerald-400">
              {onlineCount}
            </div>
            <p className="text-xs text-zinc-400 mt-1">Actively reporting telemetry</p>
          </div>

          <div className="p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
            <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 text-xs font-semibold uppercase tracking-wider">
              <span>Offline</span>
              <WifiOff size={16} className="text-rose-500" />
            </div>
            <div className="text-3xl font-bold mt-2 text-zinc-900 dark:text-zinc-100">
              {offlineCount}
            </div>
            <p className="text-xs text-zinc-400 mt-1">Currently disconnected</p>
          </div>

          <div className="p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
            <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 text-xs font-semibold uppercase tracking-wider">
              <span>Low Battery</span>
              <AlertTriangle size={16} className="text-amber-500" />
            </div>
            <div className="text-3xl font-bold mt-2 text-zinc-900 dark:text-zinc-100">
              {lowBatteryCount}
            </div>
            <p className="text-xs text-zinc-400 mt-1">Devices below 20% charge</p>
          </div>
        </div>
      )}

      {/* My Devices Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            Your Assigned Devices
          </h2>
          {devices.length > 0 && (
            <Link
              href="/dashboard/devices"
              className="text-sm font-medium text-emerald-600 dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
            >
              View all <ChevronRight size={15} />
            </Link>
          )}
        </div>

        {devicesLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <DeviceCardSkeleton />
            <DeviceCardSkeleton />
            <DeviceCardSkeleton />
          </div>
        ) : devices.length === 0 ? (
          <div className="p-10 rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-center space-y-2">
            <Smartphone size={32} className="mx-auto text-zinc-400" />
            <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              No devices assigned yet
            </h3>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-md mx-auto">
              {customer
                ? "Your account is active, but no IoT devices are currently linked to your profile. Please contact Harit Vikas support to assign your device."
                : "No customer profile was found matching your login email. Please contact Harit Vikas support."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {devices.map((device) => (
              <Link
                key={device.id}
                href={`/dashboard/devices/${encodeURIComponent(device.id)}`}
                className="group p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-emerald-400 dark:hover:border-emerald-500/60 transition-all shadow-xs flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-base text-zinc-900 dark:text-zinc-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                        {device.id}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Last seen: {formatDate(device.lastSeen)}
                    </p>
                  </div>
                  <Badge variant={device.status === "online" ? "online" : "offline"}>
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        device.status === "online" ? "bg-emerald-500" : "bg-rose-500"
                      }`}
                    />
                    {device.status === "online" ? "Online" : "Offline"}
                  </Badge>
                </div>

                {/* Quick Live Telemetry */}
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                  <div className="p-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-950/60">
                    <div className="flex items-center gap-1 text-[11px] text-zinc-400">
                      <Thermometer size={12} /> Temp
                    </div>
                    <div className="font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-100 mt-0.5">
                      {fmtVal(device.live?.temperature, 1, "°C")}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-950/60">
                    <div className="flex items-center gap-1 text-[11px] text-zinc-400">
                      <Droplets size={12} /> Moisture
                    </div>
                    <div className="font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-100 mt-0.5">
                      {fmtVal(device.live?.moisture, 1, "%")}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-950/60">
                    <div className="flex items-center gap-1 text-[11px] text-zinc-400">
                      <FlaskConical size={12} /> pH
                    </div>
                    <div className="font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-100 mt-0.5">
                      {fmtVal(device.live?.ph, 2)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 pt-1">
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <Battery
                      size={14}
                      className={
                        device.battery !== undefined && device.battery < 20
                          ? "text-amber-500"
                          : "text-emerald-500"
                      }
                    />
                    {device.battery !== undefined ? `${device.battery}%` : "—"}
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400 group-hover:translate-x-0.5 transition-transform">
                    View telemetry <ChevronRight size={14} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
