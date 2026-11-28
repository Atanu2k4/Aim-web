"use client";

import { useEffect, useState, useMemo, useSyncExternalStore } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  doc,
  getDoc,
  collection,
  query,
  orderBy,
  limit,
  where,
  onSnapshot,
} from "firebase/firestore";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from "recharts";
import {
  ArrowLeft,
  Activity,
  Download,
  FileSpreadsheet,
  MapPin,
  Clock,
  ShieldAlert,
  Thermometer,
  Droplets,
  FlaskConical,
  Zap,
  Battery,
  X,
} from "lucide-react";

import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { verifyDeviceOwnership, TimestampValue } from "@/lib/userDevices";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  exportCustomReadings,
  exportDailySummariesCsv,
  DailySummaryExportRow,
} from "./exportUtils";

type MetricKey = "temperature" | "moisture" | "ph" | "ec" | "n" | "p" | "k";

const METRIC_OPTIONS: { key: MetricKey; label: string; unit: string }[] = [
  { key: "temperature", label: "Temperature", unit: "°C" },
  { key: "moisture", label: "Moisture", unit: "%" },
  { key: "ph", label: "pH", unit: "" },
  { key: "ec", label: "EC", unit: " µS/cm" },
  { key: "n", label: "Nitrogen (N)", unit: " mg/kg" },
  { key: "p", label: "Phosphorus (P)", unit: " mg/kg" },
  { key: "k", label: "Potassium (K)", unit: " mg/kg" },
];

function fmt(v: number | undefined, digits = 1, unit = "") {
  return v !== undefined && v !== null && !Number.isNaN(Number(v))
    ? `${Number(v).toFixed(digits)}${unit}`
    : "—";
}

interface TelemetryFields {
  temperature?: number;
  moisture?: number;
  ph?: number;
  ec?: number;
  n?: number;
  p?: number;
  k?: number;
  battery?: number;
  latitude?: number;
  longitude?: number;
  status?: string;
  updatedAt?: TimestampValue;
  lastOnlineAt?: TimestampValue;
}

interface ReadingDoc extends TelemetryFields {
  id: string;
  ts?: { toDate: () => Date; toMillis: () => number };
}

interface SummaryDoc extends DailySummaryExportRow {
  id: string;
}

interface MonthlyGraphDoc {
  id: string;
  days?: Record<string, unknown>;
}

interface YearlyGraphDoc {
  id: string;
  months?: Record<string, unknown>;
}

function fmtTs(ts: TimestampValue) {
  if (!ts) return "—";
  try {
    if (typeof ts === "object" && "toDate" in ts && ts.toDate) {
      return ts.toDate().toLocaleString([], {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
    }
    return String(ts);
  } catch {
    return String(ts);
  }
}

function MiniBarChart({
  data,
  label,
}: {
  data: Record<string, number>;
  label: string;
}) {
  const entries = Object.entries(data).sort((a, b) => Number(a[0]) - Number(b[0]));
  if (entries.length === 0) {
    return (
      <p className="text-zinc-400 text-sm py-4 text-center font-mono">No data</p>
    );
  }
  const max = Math.max(...entries.map(([, v]) => v), 0.001);

  return (
    <div className="space-y-2">
      <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block">
        {label}
      </span>
      <div className="flex items-end gap-1.5 h-24 pt-2 border-b border-zinc-200 dark:border-zinc-800">
        {entries.map(([k, v]) => (
          <div
            key={k}
            className="flex flex-col items-center flex-1 h-full justify-end group relative"
          >
            <div
              style={{ height: `${Math.max(4, (v / max) * 100)}%` }}
              className="w-full bg-emerald-600/80 dark:bg-emerald-500/70 group-hover:bg-emerald-500 rounded-t transition-colors"
            />
            <span className="text-[10px] text-zinc-400 mt-1 font-mono">{k}</span>
            <div className="absolute -top-7 opacity-0 group-hover:opacity-100 transition-opacity bg-zinc-900 text-white text-xs px-1.5 py-0.5 rounded shadow pointer-events-none whitespace-nowrap z-20 font-mono">
              {k}: {v.toFixed(1)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SingleDayLineChart({
  data,
  label,
  unit,
}: {
  data: { time: string; value: number }[];
  label: string;
  unit?: string;
}) {
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  if (!mounted) {
    return (
      <div className="h-72 w-full animate-pulse bg-zinc-100 dark:bg-zinc-800 rounded-lg" />
    );
  }

  if (data.length === 0) {
    return (
      <div className="h-72 flex flex-col items-center justify-center text-zinc-400 text-sm gap-1.5 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-lg font-mono">
        <Activity size={24} className="opacity-30" />
        <span>No sensor points recorded for this date</span>
      </div>
    );
  }

  return (
    <div className="w-full h-80 pt-2">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 20, bottom: 25, left: -10 }}>
          <CartesianGrid
            strokeDasharray="2 2"
            stroke="var(--border-subtle)"
            vertical={false}
          />
          <XAxis
            dataKey="time"
            tick={{
              fill: "var(--chart-axis-text)",
              fontSize: 11,
              fontFamily: "monospace",
            }}
            tickLine={false}
            axisLine={{ stroke: "var(--border-subtle)" }}
            minTickGap={30}
          />
          <YAxis
            tick={{
              fill: "var(--chart-axis-text)",
              fontSize: 11,
              fontFamily: "monospace",
            }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `${Number(v).toFixed(1)}${unit || ""}`}
            width={65}
          />
          <RechartsTooltip
            contentStyle={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
              borderRadius: "8px",
              color: "var(--text-primary)",
              fontSize: "12px",
              fontFamily: "monospace",
            }}
          />
          <Line
            type="monotone"
            dataKey="value"
            name={label}
            stroke="#10b981"
            strokeWidth={2.5}
            dot={false}
            activeDot={{ r: 5, fill: "#10b981", stroke: "#ffffff", strokeWidth: 2 }}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default function UserDeviceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = decodeURIComponent(String(params?.id || ""));
  const { user, loading: authLoading } = useAuth();

  const [authCheck, setAuthCheck] = useState<{ id: string; allowed: boolean } | null>(
    null
  );
  const authorized = authCheck?.id === id ? authCheck.allowed : null;

  const [device, setDevice] = useState<{ id: string; status?: string } | null>(null);
  const [liveLatest, setLiveLatest] = useState<TelemetryFields | null>(null);
  const [statusDoc, setStatusDoc] = useState<TelemetryFields | null>(null);
  const [dailySums, setDailySums] = useState<SummaryDoc[]>([]);
  const [monthlySums, setMonthlySums] = useState<SummaryDoc[]>([]);
  const [monthlyGraph, setMonthlyGraph] = useState<MonthlyGraphDoc | null>(null);
  const [yearlyGraph, setYearlyGraph] = useState<YearlyGraphDoc | null>(null);
  const [readings, setReadings] = useState<ReadingDoc[]>([]);
  const [loadedQueryKey, setLoadedQueryKey] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<"charts" | "readings" | "summaries">(
    "charts"
  );
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")}`;
  });
  const [selectedMetric, setSelectedMetric] = useState<MetricKey>("temperature");
  const [readingsLimit, setReadingsLimit] = useState<number>(50);

  // Export modal state
  const [exportOpen, setExportOpen] = useState(false);
  const [exportType, setExportType] = useState<"specific" | "range" | "all">(
    "specific"
  );
  const [exportStart, setExportStart] = useState(selectedDate);
  const [exportEnd, setExportEnd] = useState(selectedDate);
  const [exporting, setExporting] = useState(false);

  // 1. Verify ownership strictly before subscribing
  useEffect(() => {
    if (authLoading || !user || !id) return;
    let cancelled = false;
    verifyDeviceOwnership(user, id).then((isOwner) => {
      if (!cancelled) setAuthCheck({ id, allowed: isOwner });
    });
    return () => {
      cancelled = true;
    };
  }, [user, authLoading, id]);

  // 2. Subscribe to device telemetry only if authorized === true
  useEffect(() => {
    if (!authorized || !id) return;

    const unsubs: (() => void)[] = [];

    unsubs.push(
      onSnapshot(doc(db, "devices", id), (snap) => {
        setDevice(snap.exists() ? { id: snap.id, ...snap.data() } : { id });
      })
    );

    unsubs.push(
      onSnapshot(doc(db, "devices", id, "live", "latest"), (snap) => {
        if (snap.exists()) setLiveLatest(snap.data());
      })
    );

    unsubs.push(
      onSnapshot(doc(db, "devices", id, "status", "current"), async (snap) => {
        if (snap.exists()) {
          setStatusDoc(snap.data());
        } else {
          try {
            const fallback = await getDoc(doc(db, "devices", id, "live", "status"));
            if (fallback.exists()) setStatusDoc(fallback.data());
          } catch {}
        }
      })
    );

    unsubs.push(
      onSnapshot(collection(db, "devices", id, "dailySummaries"), (snap) => {
        const all = snap.docs.map((d) => ({ id: d.id, ...d.data() })) as SummaryDoc[];
        all.sort((a, b) => b.id.localeCompare(a.id));
        setDailySums(all.slice(0, 14));
      })
    );

    unsubs.push(
      onSnapshot(collection(db, "devices", id, "monthlySummaries"), (snap) => {
        const all = snap.docs.map((d) => ({ id: d.id, ...d.data() })) as SummaryDoc[];
        all.sort((a, b) => b.id.localeCompare(a.id));
        setMonthlySums(all.slice(0, 6));
      })
    );

    const now = new Date();
    const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
      2,
      "0"
    )}`;
    unsubs.push(
      onSnapshot(doc(db, "devices", id, "monthly", monthKey), (snap) => {
        if (snap.exists()) setMonthlyGraph({ id: snap.id, ...snap.data() });
      })
    );

    const yearKey = String(now.getFullYear());
    unsubs.push(
      onSnapshot(doc(db, "devices", id, "yearly", yearKey), (snap) => {
        if (snap.exists()) setYearlyGraph({ id: snap.id, ...snap.data() });
      })
    );

    return () => unsubs.forEach((u) => u());
  }, [authorized, id]);

  const currentQueryKey = `${id}:${selectedDate}:${readingsLimit}`;
  const isLoadingReadings = authorized === true && loadedQueryKey !== currentQueryKey;

  // 3. Readings query
  useEffect(() => {
    if (!authorized || !id) return;

    let q;
    if (!selectedDate) {
      q = query(
        collection(db, "devices", id, "readings"),
        orderBy("ts", "desc"),
        limit(readingsLimit)
      );
    } else {
      const start = new Date(`${selectedDate}T00:00:00`);
      const end = new Date(`${selectedDate}T23:59:59.999`);
      q = query(
        collection(db, "devices", id, "readings"),
        where("ts", ">=", start),
        where("ts", "<=", end),
        orderBy("ts", "desc"),
        limit(readingsLimit)
      );
    }

    const unsub = onSnapshot(
      q,
      (snap) => {
        setReadings(snap.docs.map((d) => ({ id: d.id, ...d.data() })) as ReadingDoc[]);
        setLoadedQueryKey(currentQueryKey);
      },
      (err) => {
        console.error("Readings query error:", err);
        setLoadedQueryKey(currentQueryKey);
      }
    );

    return () => unsub();
  }, [authorized, id, selectedDate, readingsLimit, currentQueryKey]);

  const singleDayChartData = useMemo(() => {
    if (!selectedDate || readings.length === 0) return [];
    const sorted = [...readings].sort((a, b) => {
      if (!a.ts || !b.ts) return 0;
      return a.ts.toMillis() - b.ts.toMillis();
    });

    const data: { time: string; value: number }[] = [];
    sorted.forEach((r) => {
      if (!r.ts) return;
      try {
        const d = r.ts.toDate();
        const timeStr = `${String(d.getHours()).padStart(2, "0")}:${String(
          d.getMinutes()
        ).padStart(2, "0")}`;
        if (r[selectedMetric] !== undefined && !isNaN(Number(r[selectedMetric]))) {
          data.push({ time: timeStr, value: Number(r[selectedMetric]) });
        }
      } catch {}
    });
    return data;
  }, [readings, selectedDate, selectedMetric]);

  if (authorized === null) {
    return (
      <div className="p-6 sm:p-10 max-w-7xl mx-auto space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }

  if (!authorized) {
    return (
      <div className="p-8 max-w-xl mx-auto mt-12 text-center space-y-4">
        <div className="p-8 rounded-2xl border border-rose-200 dark:border-rose-500/30 bg-white dark:bg-zinc-900 space-y-4">
          <div className="w-12 h-12 rounded-full bg-rose-100 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
            <ShieldAlert size={24} />
          </div>
          <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
            Access Denied
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Device <code className="font-mono font-semibold">{id}</code> is not
            assigned to your account. You can only view devices registered under
            your profile.
          </p>
          <button
            onClick={() => router.push("/dashboard")}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition cursor-pointer"
          >
            <ArrowLeft size={16} /> Back to My Dashboard
          </button>
        </div>
      </div>
    );
  }

  const live = liveLatest ?? statusDoc ?? {};
  const battery = live.battery ?? statusDoc?.battery;
  const lastOnline = statusDoc?.lastOnlineAt ?? live.updatedAt;
  const st = String(device?.status || statusDoc?.status || "offline").toLowerCase();
  const isOnline = st === "online";

  const monthlyDays: Record<string, number> = {};
  if (monthlyGraph?.days) {
    Object.entries(monthlyGraph.days).forEach(([k, v]) => {
      monthlyDays[k] = Number(v) || 0;
    });
  }

  const yearlyMonths: Record<string, number> = {};
  if (yearlyGraph?.months) {
    Object.entries(yearlyGraph.months).forEach(([k, v]) => {
      yearlyMonths[k] = Number(v) || 0;
    });
  }

  const activeMetricMeta =
    METRIC_OPTIONS.find((m) => m.key === selectedMetric) || METRIC_OPTIONS[0];

  return (
    <div className="p-5 sm:p-8 lg:p-10 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div className="space-y-1">
          <Link
            href="/dashboard/devices"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            <ArrowLeft size={14} /> Back to My Devices
          </Link>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-bold font-mono tracking-tight text-zinc-900 dark:text-zinc-100">
              {id}
            </h1>
            <Badge variant={isOnline ? "online" : "offline"}>
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isOnline ? "bg-emerald-500" : "bg-rose-500"
                }`}
              />
              {isOnline ? "Online" : "Offline"}
            </Badge>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1">
              <Clock size={13} /> Last updated: {fmtTs(lastOnline)}
            </span>
            {live.latitude !== undefined && live.longitude !== undefined && (
              <span className="inline-flex items-center gap-1 font-mono">
                <MapPin size={13} /> {Number(live.latitude).toFixed(4)},{" "}
                {Number(live.longitude).toFixed(4)}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setExportOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <Download size={15} /> Export CSV
          </button>
        </div>
      </div>

      {/* Live Telemetry Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
          <div className="flex items-center gap-1 text-xs text-zinc-400">
            <Thermometer size={13} /> Temp
          </div>
          <div className="text-xl font-bold font-mono mt-1">
            {fmt(live.temperature, 1, "°C")}
          </div>
        </div>

        <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
          <div className="flex items-center gap-1 text-xs text-zinc-400">
            <Droplets size={13} /> Moisture
          </div>
          <div className="text-xl font-bold font-mono mt-1">
            {fmt(live.moisture, 1, "%")}
          </div>
        </div>

        <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
          <div className="flex items-center gap-1 text-xs text-zinc-400">
            <FlaskConical size={13} /> pH
          </div>
          <div className="text-xl font-bold font-mono mt-1">{fmt(live.ph, 2)}</div>
        </div>

        <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
          <div className="flex items-center gap-1 text-xs text-zinc-400">
            <Zap size={13} /> EC
          </div>
          <div className="text-xl font-bold font-mono mt-1">{fmt(live.ec, 0)}</div>
        </div>

        <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
          <div className="text-xs text-zinc-400">Nitrogen (N)</div>
          <div className="text-xl font-bold font-mono mt-1">{fmt(live.n, 0)}</div>
        </div>

        <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
          <div className="text-xs text-zinc-400">Phosphorus (P)</div>
          <div className="text-xl font-bold font-mono mt-1">{fmt(live.p, 0)}</div>
        </div>

        <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
          <div className="text-xs text-zinc-400">Potassium (K)</div>
          <div className="text-xl font-bold font-mono mt-1">{fmt(live.k, 0)}</div>
        </div>

        <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
          <div className="flex items-center gap-1 text-xs text-zinc-400">
            <Battery size={13} /> Battery
          </div>
          <div className="text-xl font-bold font-mono mt-1">
            {battery !== undefined ? `${battery}%` : "—"}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-zinc-200 dark:border-zinc-800">
        {(
          [
            { key: "charts", label: "Charts & Trends" },
            { key: "readings", label: "Raw Readings" },
            { key: "summaries", label: "Daily & Monthly Summaries" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === tab.key
                ? "border-emerald-600 text-emerald-600 dark:text-emerald-400"
                : "border-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === "charts" && (
        <div className="space-y-6">
          <div className="p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                  Daily Sensor Trend
                </h2>
                <p className="text-xs text-zinc-400">
                  Select a date and metric to inspect minute-by-minute readings.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-3 py-1.5 text-xs font-mono"
                />
                <select
                  value={selectedMetric}
                  onChange={(e) => setSelectedMetric(e.target.value as MetricKey)}
                  className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-3 py-1.5 text-xs font-medium"
                >
                  {METRIC_OPTIONS.map((m) => (
                    <option key={m.key} value={m.key}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {isLoadingReadings ? (
              <Skeleton className="h-72 w-full" />
            ) : (
              <SingleDayLineChart
                data={singleDayChartData}
                label={activeMetricMeta.label}
                unit={activeMetricMeta.unit}
              />
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
              <MiniBarChart
                data={monthlyDays}
                label={`Monthly Daily Averages (${monthlyGraph?.id || "Current Month"})`}
              />
            </div>
            <div className="p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
              <MiniBarChart
                data={yearlyMonths}
                label={`Yearly Monthly Averages (${yearlyGraph?.id || "Current Year"})`}
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === "readings" && (
        <div className="p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-semibold">Raw Readings</h2>
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-3 py-1.5 text-xs font-mono"
              />
              <button
                onClick={() => setSelectedDate("")}
                className="px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs font-medium hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer"
              >
                All Dates
              </button>
              <select
                value={readingsLimit}
                onChange={(e) => setReadingsLimit(Number(e.target.value))}
                className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-2.5 py-1.5 text-xs"
              >
                <option value={25}>25 rows</option>
                <option value={50}>50 rows</option>
                <option value={100}>100 rows</option>
                <option value={250}>250 rows</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs font-mono">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500">
                  <th className="py-2.5 px-3">Timestamp</th>
                  <th className="py-2.5 px-3">Temp</th>
                  <th className="py-2.5 px-3">Moisture</th>
                  <th className="py-2.5 px-3">pH</th>
                  <th className="py-2.5 px-3">EC</th>
                  <th className="py-2.5 px-3">N / P / K</th>
                  <th className="py-2.5 px-3">Battery</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {readings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-zinc-400">
                      No readings found.
                    </td>
                  </tr>
                ) : (
                  readings.map((r) => (
                    <tr key={r.id}>
                      <td className="py-2.5 px-3">{fmtTs(r.ts)}</td>
                      <td className="py-2.5 px-3">{fmt(r.temperature, 1, "°C")}</td>
                      <td className="py-2.5 px-3">{fmt(r.moisture, 1, "%")}</td>
                      <td className="py-2.5 px-3">{fmt(r.ph, 2)}</td>
                      <td className="py-2.5 px-3">{fmt(r.ec, 0)}</td>
                      <td className="py-2.5 px-3">
                        {fmt(r.n, 0)} / {fmt(r.p, 0)} / {fmt(r.k, 0)}
                      </td>
                      <td className="py-2.5 px-3">
                        {r.battery !== undefined ? `${r.battery}%` : "—"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "summaries" && (
        <div className="space-y-6">
          <div className="p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">Daily Summaries</h2>
              <button
                onClick={() => exportDailySummariesCsv(dailySums, id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs font-semibold hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <FileSpreadsheet size={14} /> Export Daily CSV
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs font-mono">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500">
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Avg Temp</th>
                    <th className="py-2.5 px-3">Avg Moisture</th>
                    <th className="py-2.5 px-3">Avg pH</th>
                    <th className="py-2.5 px-3">Avg EC</th>
                    <th className="py-2.5 px-3">Readings</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {dailySums.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-zinc-400">
                        No daily summaries available.
                      </td>
                    </tr>
                  ) : (
                    dailySums.map((ds) => (
                      <tr key={ds.id}>
                        <td className="py-2.5 px-3 font-semibold">{ds.id}</td>
                        <td className="py-2.5 px-3">
                          {fmt(ds.avg?.temperature, 1, "°C")}
                        </td>
                        <td className="py-2.5 px-3">
                          {fmt(ds.avg?.moisture, 1, "%")}
                        </td>
                        <td className="py-2.5 px-3">{fmt(ds.avg?.ph, 2)}</td>
                        <td className="py-2.5 px-3">{fmt(ds.avg?.ec, 0)}</td>
                        <td className="py-2.5 px-3">{ds.count ?? "—"}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-4">
            <h2 className="text-base font-semibold">Monthly Summaries</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs font-mono">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500">
                    <th className="py-2.5 px-3">Month</th>
                    <th className="py-2.5 px-3">Avg Temp</th>
                    <th className="py-2.5 px-3">Avg Moisture</th>
                    <th className="py-2.5 px-3">Avg pH</th>
                    <th className="py-2.5 px-3">Readings</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {monthlySums.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-zinc-400">
                        No monthly summaries available.
                      </td>
                    </tr>
                  ) : (
                    monthlySums.map((ms) => (
                      <tr key={ms.id}>
                        <td className="py-2.5 px-3 font-semibold">{ms.id}</td>
                        <td className="py-2.5 px-3">
                          {fmt(ms.avg?.temperature, 1, "°C")}
                        </td>
                        <td className="py-2.5 px-3">
                          {fmt(ms.avg?.moisture, 1, "%")}
                        </td>
                        <td className="py-2.5 px-3">{fmt(ms.avg?.ph, 2)}</td>
                        <td className="py-2.5 px-3">{ms.count ?? "—"}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Export Modal */}
      {exportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Export Telemetry CSV</h3>
              <button
                onClick={() => setExportOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-zinc-600 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex gap-2">
                {(["specific", "range", "all"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setExportType(t)}
                    className={`flex-1 py-2 rounded-lg text-xs font-semibold capitalize border cursor-pointer ${
                      exportType === t
                        ? "bg-emerald-600 text-white border-emerald-600"
                        : "border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              {exportType !== "all" && (
                <div className="grid grid-cols-1 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-zinc-500 mb-1">
                      {exportType === "specific" ? "Date" : "Start Date"}
                    </label>
                    <input
                      type="date"
                      value={exportStart}
                      onChange={(e) => setExportStart(e.target.value)}
                      className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-3 py-2 text-xs font-mono"
                    />
                  </div>
                  {exportType === "range" && (
                    <div>
                      <label className="block text-xs font-medium text-zinc-500 mb-1">
                        End Date
                      </label>
                      <input
                        type="date"
                        value={exportEnd}
                        onChange={(e) => setExportEnd(e.target.value)}
                        className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-3 py-2 text-xs font-mono"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setExportOpen(false)}
                className="px-4 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                disabled={exporting}
                onClick={() =>
                  exportCustomReadings(id, exportType, exportStart, exportEnd, {
                    onStart: () => setExporting(true),
                    onSuccess: () => setExportOpen(false),
                    onError: () => {},
                    onEnd: () => setExporting(false),
                  })
                }
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
              >
                {exporting ? "Exporting..." : "Download CSV"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
