"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { User, onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import {
  CustomerProfile,
  UserDeviceSummary,
  fetchUserDevices,
  getCustomerDisplayName,
} from "@/lib/userDevices";

interface AuthContextValue {
  user: User | null;
  customerId: string | null;
  customer: CustomerProfile | null;
  displayName: string;
  devices: UserDeviceSummary[];
  loading: boolean;
  devicesLoading: boolean;
  devicesError: boolean;
  refreshDevices: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  customerId: null,
  customer: null,
  displayName: "User",
  devices: [],
  loading: true,
  devicesLoading: false,
  devicesError: false,
  refreshDevices: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [customerId, setCustomerId] = useState<string | null>(null);
  const [customer, setCustomer] = useState<CustomerProfile | null>(null);
  const [devices, setDevices] = useState<UserDeviceSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [devicesLoading, setDevicesLoading] = useState(false);
  const [devicesError, setDevicesError] = useState(false);

  const loadUserScope = useCallback(async (firebaseUser: User) => {
    setDevicesLoading(true);
    setDevicesError(false);
    try {
      const result = await fetchUserDevices(firebaseUser);
      setCustomerId(result.customerId);
      setCustomer(result.customer);
      setDevices(result.devices);
    } catch (err) {
      console.error("Failed to load user devices:", err);
      setDevicesError(true);
      setCustomerId(null);
      setCustomer(null);
      setDevices([]);
    } finally {
      setDevicesLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        await loadUserScope(firebaseUser);
      } else {
        setCustomerId(null);
        setCustomer(null);
        setDevices([]);
      }
      setLoading(false);
    });
    return () => unsub();
  }, [loadUserScope]);

  const refreshDevices = useCallback(async () => {
    if (user) {
      await loadUserScope(user);
    }
  }, [user, loadUserScope]);

  const logout = useCallback(async () => {
    await signOut(auth);
  }, []);

  const displayName = getCustomerDisplayName(customer, user?.email);

  return (
    <AuthContext.Provider
      value={{
        user,
        customerId,
        customer,
        displayName,
        devices,
        loading,
        devicesLoading,
        devicesError,
        refreshDevices,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
