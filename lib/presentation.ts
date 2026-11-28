import type { TimestampValue } from "./userDevices";

export function toDate(value: TimestampValue): Date | null {
  if (!value) return null;
  const date = value instanceof Date ? value : typeof value === "object" && "toDate" in value && value.toDate ? value.toDate() : new Date(value as string | number);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function freshness(value: TimestampValue): { label: string; stale: boolean } {
  const date = toDate(value);
  if (!date) return { label: "unknown", stale: true };
  const minutes = Math.max(0, Math.floor((Date.now() - date.getTime()) / 60000));
  const label = minutes < 1 ? "just now" : minutes < 60 ? `${minutes} min ago` : minutes < 1440 ? `${Math.floor(minutes / 60)} hr ago` : `${Math.floor(minutes / 1440)} d ago`;
  return { label, stale: minutes > 15 };
}

export function reading(value: number | undefined, unit: string): string {
  return value === undefined || !Number.isFinite(Number(value)) ? "—" : `${Number(value).toFixed(unit === "pH" ? 2 : 1)} ${unit}`;
}
