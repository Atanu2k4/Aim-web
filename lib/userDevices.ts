import { User } from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";
import { db } from "./firebase";

export interface FirestoreTimestamp {
  toDate?: () => Date;
  toMillis?: () => number;
}

export type TimestampValue = FirestoreTimestamp | string | number | Date | null | undefined;

export interface CustomerProfile {
  id: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  status?: string;
  createdAt?: TimestampValue;
  devices?: unknown[];
  uid?: string;
}

export interface UserDeviceSummary {
  id: string;
  status: "online" | "offline";
  battery?: number;
  firmwareVersion?: string;
  owner?: string;
  lastSeen?: TimestampValue;
  live?: {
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
    updatedAt?: TimestampValue;
  };
}

export function extractDeviceIds(devicesField: unknown): string[] {
  if (!Array.isArray(devicesField)) return [];
  const ids = new Set<string>();
  for (const item of devicesField) {
    let idStr = "";
    if (typeof item === "object" && item !== null) {
      const obj = item as Record<string, unknown>;
      if (obj.deviceId) idStr = String(obj.deviceId);
      else if (obj.id) idStr = String(obj.id);
    } else if (item !== null && item !== undefined) {
      idStr = String(item);
    }
    idStr = idStr.trim();
    if (idStr && idStr !== "[object Object]") {
      ids.add(idStr);
    }
  }
  return Array.from(ids);
}

export function getCustomerDisplayName(
  customer: CustomerProfile | null,
  fallbackEmail?: string | null
): string {
  if (customer) {
    const combined = `${customer.firstName || ""} ${customer.lastName || ""}`.trim();
    if (combined) return combined;
    if (customer.name && customer.name.trim()) return customer.name.trim();
  }
  if (fallbackEmail) return fallbackEmail.split("@")[0];
  return "User";
}

export async function findCustomerForUser(
  user: User
): Promise<{ customerId: string; customer: CustomerProfile } | null> {
  // 1. Direct match by document ID === user.uid
  const directSnap = await getDoc(doc(db, "customers", user.uid));
  if (directSnap.exists()) {
    return {
      customerId: directSnap.id,
      customer: { id: directSnap.id, ...directSnap.data() } as CustomerProfile,
    };
  }

  // 2. Match by uid field
  const byUidSnap = await getDocs(
    query(collection(db, "customers"), where("uid", "==", user.uid))
  );
  if (!byUidSnap.empty) {
    const d = byUidSnap.docs[0];
    return {
      customerId: d.id,
      customer: { id: d.id, ...d.data() } as CustomerProfile,
    };
  }

  // 3. Match by email field
  if (user.email) {
    const emailCandidates = Array.from(
      new Set([user.email, user.email.toLowerCase(), user.email.trim()])
    );
    for (const emailVal of emailCandidates) {
      const byEmailSnap = await getDocs(
        query(collection(db, "customers"), where("email", "==", emailVal))
      );
      if (!byEmailSnap.empty) {
        const d = byEmailSnap.docs[0];
        return {
          customerId: d.id,
          customer: { id: d.id, ...d.data() } as CustomerProfile,
        };
      }
    }
  }

  return null;
}

export async function resolveOwnedDeviceIds(
  user: User,
  customerResult?: { customerId: string; customer: CustomerProfile } | null
): Promise<{
  customerId: string | null;
  customer: CustomerProfile | null;
  deviceIds: string[];
}> {
  const resolvedCustomer =
    customerResult !== undefined ? customerResult : await findCustomerForUser(user);

  const ownedIds = new Set<string>();

  if (resolvedCustomer?.customer?.devices) {
    for (const devId of extractDeviceIds(resolvedCustomer.customer.devices)) {
      ownedIds.add(devId);
    }
  }

  // Also check two-way linkage via devices.owner
  const ownerCandidates = Array.from(
    new Set(
      [user.uid, resolvedCustomer?.customerId].filter(
        (v): v is string => Boolean(v)
      )
    )
  );

  for (const ownerId of ownerCandidates) {
    try {
      const ownedSnap = await getDocs(
        query(collection(db, "devices"), where("owner", "==", ownerId))
      );
      ownedSnap.docs.forEach((d) => ownedIds.add(d.id));
    } catch (err) {
      console.warn("Could not query devices by owner:", ownerId, err);
    }
  }

  return {
    customerId: resolvedCustomer?.customerId ?? null,
    customer: resolvedCustomer?.customer ?? null,
    deviceIds: Array.from(ownedIds).sort((a, b) => a.localeCompare(b)),
  };
}

export async function fetchUserDevices(user: User): Promise<{
  customerId: string | null;
  customer: CustomerProfile | null;
  devices: UserDeviceSummary[];
}> {
  const { customerId, customer, deviceIds } = await resolveOwnedDeviceIds(user);

  const devices = await Promise.all(
    deviceIds.map(async (deviceId): Promise<UserDeviceSummary> => {
      let devData: Record<string, unknown> = {};
      let statusData: Record<string, unknown> = {};
      let liveData: Record<string, unknown> = {};

      try {
        const devSnap = await getDoc(doc(db, "devices", deviceId));
        if (devSnap.exists()) {
          devData = devSnap.data();
        }
      } catch (e) {
        console.warn("Failed to read device doc:", deviceId, e);
      }

      try {
        const stSnap = await getDoc(doc(db, "devices", deviceId, "status", "current"));
        if (stSnap.exists()) {
          statusData = stSnap.data();
        }
      } catch {}

      try {
        const liveSnap = await getDoc(doc(db, "devices", deviceId, "live", "latest"));
        if (liveSnap.exists()) {
          liveData = liveSnap.data();
        }
      } catch {}

      const rawStatus = String(
        devData.status || statusData.status || "offline"
      ).toLowerCase();
      const status: "online" | "offline" = rawStatus === "online" ? "online" : "offline";

      return {
        id: deviceId,
        status,
        battery: (liveData.battery ?? statusData.battery ?? devData.battery) as number | undefined,
        firmwareVersion: devData.firmwareVersion as string | undefined,
        owner: (devData.owner as string | undefined) ?? customerId ?? undefined,
        lastSeen: (
          statusData.lastOnlineAt ||
          statusData.updatedAt ||
          liveData.updatedAt ||
          devData.lastSeen ||
          devData.updatedAt
        ) as TimestampValue,
        live: {
          temperature: liveData.temperature as number | undefined,
          moisture: liveData.moisture as number | undefined,
          ph: liveData.ph as number | undefined,
          ec: liveData.ec as number | undefined,
          n: liveData.n as number | undefined,
          p: liveData.p as number | undefined,
          k: liveData.k as number | undefined,
          battery: (liveData.battery ?? statusData.battery) as number | undefined,
          latitude: liveData.latitude as number | undefined,
          longitude: liveData.longitude as number | undefined,
          updatedAt: liveData.updatedAt as TimestampValue,
        },
      };
    })
  );

  return { customerId, customer, devices };
}

export async function verifyDeviceOwnership(
  user: User,
  deviceId: string
): Promise<boolean> {
  const { customerId, deviceIds } = await resolveOwnedDeviceIds(user);
  if (deviceIds.includes(deviceId)) return true;

  try {
    const devSnap = await getDoc(doc(db, "devices", deviceId));
    if (!devSnap.exists()) return false;
    const owner = devSnap.data()?.owner;
    return owner === user.uid || (customerId !== null && owner === customerId);
  } catch {
    return false;
  }
}
