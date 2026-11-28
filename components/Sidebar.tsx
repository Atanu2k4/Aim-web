"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Smartphone, UserCircle, LogOut, X } from "lucide-react";

interface SidebarProps {
  onLogout: () => void;
  userEmail?: string | null;
  displayName?: string;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export default function Sidebar({
  onLogout,
  userEmail,
  displayName,
  isMobileOpen = false,
  onCloseMobile,
}: SidebarProps) {
  const pathname = usePathname();

  const navItems = [
    { name: "Overview", path: "/dashboard", icon: LayoutDashboard },
    { name: "My Devices", path: "/dashboard/devices", icon: Smartphone },
    { name: "Account", path: "/dashboard/account", icon: UserCircle },
  ];

  const content = (
    <div className="flex flex-col h-full justify-between p-3 bg-[var(--bg-surface)] border-r border-[var(--border-subtle)]">
      <div>
        {/* Brand Header */}
        <div className="flex items-center justify-between px-2 py-3 mb-5">
          <Link href="/dashboard" className="flex items-center gap-3" onClick={onCloseMobile}>
            <Image
              src="/HV_logo_TM_nobg.png"
              alt="Harit Vikas"
              width={36}
              height={36}
              className="w-9 h-9 object-contain"
            />
            <div className="flex flex-col leading-snug">
              <span className="font-bold text-base tracking-tight text-zinc-900 dark:text-zinc-100">
                Saaya
              </span>
              <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                User Portal
              </span>
            </div>
          </Link>

          {onCloseMobile && (
            <button
              onClick={onCloseMobile}
                className="md:hidden flex h-11 w-11 items-center justify-center rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
              aria-label="Close menu"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Navigation */}
        <div className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.path ||
              (item.path !== "/dashboard" && pathname.startsWith(item.path));

            return (
              <Link
                key={item.path}
                href={item.path}
                onClick={onCloseMobile}
                className={`flex min-h-11 items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-150 ${
                  isActive
                    ? "bg-[var(--brand-subtle)] text-[var(--brand-primary)] font-semibold"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                }`}
              >
                <Icon
                  size={18}
                  className={
                    isActive
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-zinc-400 dark:text-zinc-500"
                  }
                />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Footer */}
      <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 space-y-2.5">
        <div className="px-2.5 py-2 flex flex-col">
          <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 truncate">
            {displayName || "User"}
          </span>
          <span className="text-xs text-zinc-400 truncate mt-0.5">
            {userEmail || ""}
          </span>
        </div>

        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors cursor-pointer"
        >
          <LogOut size={14} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden md:block w-52 shrink-0 h-screen sticky top-0">
        {content}
      </aside>

      {isMobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={onCloseMobile}
          />
          <aside className="relative w-64 max-w-[80vw] h-full z-10">{content}</aside>
        </div>
      )}
    </>
  );
}
