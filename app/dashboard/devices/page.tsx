"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { Badge } from "@/components/ui/Badge";
import { DeviceCardSkeleton } from "@/components/ui/Skeleton";
import {
  Smartphone,
  Search,
  ChevronRight,
  Battery,
  RefreshCw,
  X,
} from "lucide-react";

import { TimestampValue } from "@/lib/userDevices";

function formatDate(timestamp: TimestampValue) {
  if (!timestamp) return "—";
  try {
    if (typeof timestamp === "object" && "toDate" in timestamp && timestamp.toDate) {
      return timestamp.toDate().toLocaleString([], {
        year: "numeric",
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

export default function MyDevicesPage() {
  const { devices, devicesLoading, refreshDevices } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "online" | "offline">("all");

  const counts = useMemo(() => {
    const online = devices.filter((d) => d.status === "online").length;
    return {
      all: devices.length,
      online,
      offline: devices.length - online,
    };
  }, [devices]);

  const filteredDevices = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return devices.filter((d) => {
      if (q && !d.id.toLowerCase().includes(q)) return false;
      if (statusFilter === "online") return d.status === "online";
      if (statusFilter === "offline") return d.status === "offline";
      return true;
    });
  }, [devices, searchQuery, statusFilter]);

  return (
    <div className="p-5 sm:p-8 lg:p-10 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            My Devices
          </h1>
          <p className="text-sm sm:text-base text-zinc-500 dark:text-zinc-400 mt-1">
            All IoT devices registered under your customer account.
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

      {/* Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
          />
          <input
            type="text"
            placeholder="Search by device ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm py-2 pl-9 pr-8 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 outline-none focus:border-emerald-500"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 cursor-pointer"
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {(
            [
              { key: "all", label: `All (${counts.all})` },
              { key: "online", label: `Online (${counts.online})` },
              { key: "offline", label: `Offline (${counts.offline})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              onClick={() => setStatusFilter(tab.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === tab.key
                  ? "bg-emerald-600 text-white"
                  : "bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table / Cards */}
      {devicesLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <DeviceCardSkeleton />
          <DeviceCardSkeleton />
          <DeviceCardSkeleton />
        </div>
      ) : filteredDevices.length === 0 ? (
        <div className="p-10 rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-center space-y-2">
          <Smartphone size={28} className="mx-auto text-zinc-400" />
          <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
            {devices.length === 0
              ? "No devices assigned to your account"
              : "No devices match your current filter"}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  <th className="py-3.5 px-4">Device ID</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Battery</th>
                  <th className="py-3.5 px-4">Temp / Moisture</th>
                  <th className="py-3.5 px-4">Last Seen</th>
                  <th className="py-3.5 px-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 text-sm">
                {filteredDevices.map((device) => (
                  <tr
                    key={device.id}
                    className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors"
                  >
                    <td className="py-3.5 px-4 font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                      <Link
                        href={`/dashboard/devices/${encodeURIComponent(device.id)}`}
                        className="hover:text-emerald-600 dark:hover:text-emerald-400"
                      >
                        {device.id}
                      </Link>
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant={device.status === "online" ? "online" : "offline"}>
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            device.status === "online" ? "bg-emerald-500" : "bg-rose-500"
                          }`}
                        />
                        {device.status === "online" ? "Online" : "Offline"}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-zinc-700 dark:text-zinc-300">
                      <span className="inline-flex items-center gap-1.5">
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
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-zinc-600 dark:text-zinc-400">
                      {device.live?.temperature !== undefined
                        ? `${Number(device.live.temperature).toFixed(1)}°C`
                        : "—"}{" "}
                      /{" "}
                      {device.live?.moisture !== undefined
                        ? `${Number(device.live.moisture).toFixed(1)}%`
                        : "—"}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-zinc-500 dark:text-zinc-400">
                      {formatDate(device.lastSeen)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        href={`/dashboard/devices/${encodeURIComponent(device.id)}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                      >
                        Open <ChevronRight size={14} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
