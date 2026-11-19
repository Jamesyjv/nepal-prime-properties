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
  Sparkles,
  CloudCheck,
  HardDrive,
} from "lucide-react";
import { useApp } from "@/context/AppContext";

export const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/properties", label: "Properties", icon: Building2 },
  { href: "/clients", label: "Clients", icon: Users },
  { href: "/deals", label: "Deals Pipeline", icon: Handshake },
  { href: "/finance", label: "Finance", icon: Wallet },
  { href: "/activity", label: "Activity Log", icon: History },
  { href: "/team", label: "Team & Settings", icon: ShieldCheck },
];

export function Sidebar() {
  const pathname = usePathname();
  const { currentUser, logout, isConfiguredWithSupabase } = useApp();

  return (
    <aside className="hidden md:flex flex-col w-64 border-r border-orange-100 bg-white h-screen sticky top-0 z-30 select-none">
      {/* Brand Header */}
      <div className="p-5 border-b border-orange-100 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center text-white shadow-md shadow-orange-500/20 group-hover:scale-105 transition-transform">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <span className="font-bold text-gray-900 tracking-tight text-base block leading-tight">
              Nepal Prime
            </span>
            <span className="text-xs font-semibold text-orange-600 tracking-wider uppercase block">
              Properties
            </span>
          </div>
        </Link>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
          Operations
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
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-150 ${
                isActive
                  ? "bg-[#FFF7ED] text-orange-600 font-semibold shadow-xs border border-orange-200"
                  : "text-gray-700 hover:bg-[#FFF7ED] hover:text-orange-600"
              }`}
            >
              <Icon
                className={`w-5 h-5 shrink-0 ${
                  isActive ? "text-orange-600" : "text-gray-400"
                }`}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Sync Status Badge */}
      <div className="px-4 py-2">
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-orange-50/70 border border-orange-100 text-xs text-gray-600">
          {isConfiguredWithSupabase ? (
            <>
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="font-medium text-emerald-800">Supabase Connected</span>
            </>
          ) : (
            <>
              <HardDrive className="w-3.5 h-3.5 text-orange-600 shrink-0" />
              <span className="font-medium text-gray-700">Local Workspace</span>
            </>
          )}
        </div>
      </div>

      {/* User & Logout Section */}
      <div className="p-3 border-t border-orange-100 bg-[#FFF7ED]/40">
        {currentUser ? (
          <div className="flex items-center justify-between p-2 rounded-xl bg-white border border-orange-100 shadow-xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-orange-500 text-white flex items-center justify-center font-bold text-xs shrink-0">
                {currentUser.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-gray-900 truncate">
                  {currentUser.name}
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="inline-block px-1.5 py-0.2 rounded text-[10px] font-bold uppercase tracking-wider bg-orange-100 text-orange-700">
                    {currentUser.role}
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={logout}
              title="Log out"
              className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <Link
            href="/login"
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-orange-500 text-white font-medium text-xs hover:bg-orange-600 transition-colors shadow-sm"
          >
            <span>Log In</span>
          </Link>
        )}
      </div>
    </aside>
  );
}
