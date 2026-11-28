"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sun, Moon, ChevronRight, Menu } from "lucide-react";

interface TopNavbarProps {
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onOpenMobileSidebar: () => void;
  userEmail?: string | null;
  displayName?: string;
}

export default function TopNavbar({
  theme,
  onToggleTheme,
  onOpenMobileSidebar,
  userEmail,
  displayName,
}: TopNavbarProps) {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  const getLabel = (seg: string, idx: number) => {
    if (seg === "dashboard" && idx === 0) return "Overview";
    if (seg === "devices") return "My Devices";
    if (seg === "account") return "Account";
    return seg;
  };

  const initial = (displayName || userEmail || "U").charAt(0).toUpperCase();

  return (
    <header className="h-14 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 sticky top-0 z-30 flex items-center justify-between px-4 sm:px-8 transition-colors">
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileSidebar}
          className="md:hidden p-2 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          aria-label="Open menu"
        >
          <Menu size={18} />
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm font-medium">
          <Link
            href="/dashboard"
            className="text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
          >
            Saaya
          </Link>
          {segments.length > 0 && (
            <ChevronRight size={14} className="text-zinc-300 dark:text-zinc-600" />
          )}

          {segments.map((seg, idx) => {
            const isLast = idx === segments.length - 1;
            const pathUrl = `/${segments.slice(0, idx + 1).join("/")}`;
            const label = getLabel(seg, idx);

            return (
              <div key={pathUrl} className="flex items-center gap-2">
                {isLast ? (
                  <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                    {label}
                  </span>
                ) : (
                  <>
                    <Link
                      href={pathUrl}
                      className="text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
                    >
                      {label}
                    </Link>
                    <ChevronRight size={14} className="text-zinc-300 dark:text-zinc-600" />
                  </>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      <div className="flex items-center gap-2.5">
        <button
          onClick={onToggleTheme}
          className="p-2 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          title={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
          aria-label="Toggle theme"
        >
          {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
        </button>

        <Link
          href="/dashboard/account"
          className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 flex items-center justify-center text-xs font-bold font-mono ml-1"
          title={userEmail || "Account"}
        >
          {initial}
        </Link>
      </div>
    </header>
  );
}
