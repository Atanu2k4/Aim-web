"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { LayoutGrid, LogOut, Menu, RadioTower, UserRound, X } from "lucide-react";

interface SidebarProps {
  onLogout: () => void;
  userEmail?: string | null;
  displayName?: string;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export default function Sidebar({ onLogout, userEmail, displayName, isMobileOpen = false, onCloseMobile }: SidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const navItems = [
    { name: "Overview", path: "/dashboard", icon: LayoutGrid },
    { name: "My devices", path: "/dashboard/devices", icon: RadioTower },
    { name: "Account", path: "/dashboard/account", icon: UserRound },
  ];

  const content = <div className="aim-sidebar-inner">
    <div>
      <div className="aim-sidebar-brand">
        <Link href="/dashboard" className="aim-brand-link" onClick={onCloseMobile} aria-label="AIM overview">
          <Image src="/HV_logo_TM_nobg.png" alt="" width={38} height={38} className="aim-brand-logo" priority />
          <span className="aim-brand-word">AIM</span>
        </Link>
        <button type="button" onClick={() => setCollapsed(value => !value)} className="aim-sidebar-toggle hidden md:grid" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} aria-expanded={!collapsed} title={collapsed ? "Expand sidebar" : "Collapse sidebar"}><Menu size={19}/></button>
        {isMobileOpen && onCloseMobile && <button onClick={onCloseMobile} className="aim-sidebar-close md:hidden" aria-label="Close menu"><X size={18}/></button>}
      </div>
      <div className="aim-workspace-label">WORKSPACE</div>
      <nav aria-label="Main navigation" className="aim-sidebar-nav">
        {navItems.map(item => {
          const Icon = item.icon;
          const active = pathname === item.path || (item.path !== "/dashboard" && pathname.startsWith(item.path));
          return <Link key={item.path} href={item.path} onClick={onCloseMobile} aria-label={item.name} title={collapsed ? item.name : undefined} aria-current={active ? "page" : undefined} className={`aim-nav-link ${active ? "is-active" : ""}`}><Icon size={18} strokeWidth={1.8}/><span className="aim-nav-label">{item.name}</span></Link>;
        })}
      </nav>
    </div>
    <div className="aim-sidebar-footer">
      <div className="aim-sidebar-profile"><span className="aim-avatar">{(displayName || userEmail || "A").charAt(0).toUpperCase()}</span><span className="aim-profile-details min-w-0"><strong className="block truncate">{displayName || "User"}</strong><small className="block truncate">{userEmail || "AIM workspace"}</small></span></div>
      <button onClick={onLogout} className="aim-signout" aria-label="Sign out" title={collapsed ? "Sign out" : undefined}><LogOut size={16}/><span className="aim-signout-label">Sign out</span></button>
    </div>
  </div>;

  return <>
    <aside className={`aim-sidebar hidden md:block ${collapsed ? "is-collapsed" : ""}`}>{content}</aside>
    {isMobileOpen && <div className="fixed inset-0 z-50 md:hidden flex"><button className="fixed inset-0 bg-black/60" aria-label="Close menu" onClick={onCloseMobile}/><aside className="aim-sidebar relative z-10 h-full w-64">{content}</aside></div>}
  </>;
}
