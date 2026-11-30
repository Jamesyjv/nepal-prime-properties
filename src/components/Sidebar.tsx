"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  Users,
  Handshake,
  Wallet,
  History,
  ShieldCheck,
  LogOut,
  HardDrive,
  Calendar,
} from "lucide-react";
import { useApp } from "@/context/AppContext";

export const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/properties", label: "Properties", icon: Building2 },
  { href: "/deals", label: "Deals Pipeline", icon: Handshake },
  { href: "/clients", label: "Clients Directory", icon: Users },
  { href: "/schedule", label: "Weekly Schedule", icon: Calendar },
  { href: "/finance", label: "Finance & Profit", icon: Wallet },
  { href: "/activity", label: "Activity Audit", icon: History },
  { href: "/team", label: "Team & Access", icon: ShieldCheck },
];

export function Sidebar() {
  const pathname = usePathname();
  const { currentUser, logout, isConfiguredWithSupabase } = useApp();

  return (
    <aside className="hidden md:flex flex-col w-64 bg-[#0B0F19] border-r border-slate-800/80 h-screen sticky top-0 z-30 select-none text-slate-300">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-800/80 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 via-orange-600 to-amber-600 flex items-center justify-center text-white shadow-lg shadow-orange-500/25 group-hover:scale-105 transition-all">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <span className="font-extrabold text-white tracking-tight text-base block leading-tight">
              Nepal Prime
            </span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-[10px] font-black text-orange-400 tracking-widest uppercase block">
                Properties
              </span>
              <span className="text-[9px] px-1.5 py-0.2 rounded font-bold uppercase tracking-wider bg-orange-500/20 text-orange-300 border border-orange-500/30">
                Ops
              </span>
            </div>
          </div>
        </Link>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">
          Operations Management
        </div>
        {NAV_ITEMS.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-150 group ${
                isActive
                  ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold shadow-md shadow-orange-500/25"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/60"
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`w-4 h-4 shrink-0 transition-colors ${
                    isActive ? "text-white" : "text-slate-400 group-hover:text-orange-400"
                  }`}
                />
                <span>{item.label}</span>
              </div>
              {isActive && (
                <span className="w-1.5 h-1.5 rounded-full bg-white" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Cloud Sync Status */}
      <div className="px-3 py-2">
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-800 text-[11px] text-slate-400">
          {isConfiguredWithSupabase ? (
            <>
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="font-semibold text-emerald-400">Supabase Connected</span>
            </>
          ) : (
            <>
              <HardDrive className="w-3.5 h-3.5 text-orange-400 shrink-0" />
              <span className="font-semibold text-slate-300">Local Workspace</span>
            </>
          )}
        </div>
      </div>

      {/* User Section (Deep Obsidian Tile with Gold-Orange Accent) */}
      <div className="p-3 border-t border-slate-800/80 bg-[#070A11]">
        {currentUser ? (
          <div className="flex items-center justify-between p-2.5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-sm">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-xs">
                {currentUser.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate leading-tight">
                  {currentUser.name}
                </div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="inline-block px-1.5 py-0.2 rounded text-[9px] font-black uppercase tracking-wider bg-orange-500/20 text-orange-400 border border-orange-500/30">
                    {currentUser.role}
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={logout}
              title="Log out"
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <Link
            href="/login"
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold text-xs hover:from-orange-600 hover:to-orange-700 transition-colors shadow-sm"
          >
            <span>Log In</span>
          </Link>
        )}
      </div>
    </aside>
  );
}
