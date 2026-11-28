"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Sidebar from "@/components/Sidebar";
import TopNavbar from "@/components/TopNavbar";
import { ShieldAlert, LogOut } from "lucide-react";
import { Button } from "@/components/ui/Primitives";
import { Skeleton } from "@/components/ui/Skeleton";

function subscribeTheme(cb: () => void) {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
}

function getThemeSnapshot(): "light" | "dark" {
  const saved = localStorage.getItem("theme");
  if (saved === "dark" || saved === "light") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { user, customer, displayName, loading, logout } = useAuth();
  const storedTheme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    () => "light" as const
  );
  const [themeOverride, setThemeOverride] = useState<"light" | "dark" | null>(null);
  const theme = themeOverride ?? storedTheme;
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setThemeOverride(next);
    localStorage.setItem("theme", next);
    document.documentElement.setAttribute("data-theme", next);
  };

  const handleLogout = async () => {
    try {
      await logout();
      router.push("/login");
    } catch (e) {
      console.error("Logout error:", e);
    }
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-[var(--bg-canvas)] p-4"><div className="mx-auto max-w-6xl space-y-6"><Skeleton className="h-14 w-full" /><Skeleton className="h-8 w-48" /><div className="grid grid-cols-2 gap-2 md:grid-cols-4"><Skeleton className="h-24"/><Skeleton className="h-24"/><Skeleton className="h-24"/><Skeleton className="h-24"/></div><Skeleton className="h-64 w-full"/></div></div>
    );
  }

  if (customer?.status && customer.status.toLowerCase() === "inactive") {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-[var(--bg-canvas)] p-6">
        <div className="panel max-w-md w-full p-6 space-y-4">
          <div className="text-[var(--offline-text)]">
            <ShieldAlert size={24} />
          </div>
          <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
            Account Inactive
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Your customer account ({user.email}) is currently marked as inactive. Please
            contact Harit Vikas support to restore access.
          </p>
          <Button onClick={handleLogout}>
            <LogOut size={15} />
            Sign Out
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex w-full bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Sidebar
        onLogout={handleLogout}
        userEmail={user.email}
        displayName={displayName}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopNavbar
          theme={theme}
          onToggleTheme={toggleTheme}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          userEmail={user.email}
          displayName={displayName}
        />

        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
