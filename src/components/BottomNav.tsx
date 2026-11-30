"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  Handshake,
  Users,
  MoreHorizontal,
  Wallet,
  History,
  ShieldCheck,
  X,
  LogOut,
  Calendar,
} from "lucide-react";
import { useApp } from "@/context/AppContext";

export function BottomNav() {
  const pathname = usePathname();
  const { currentUser, logout } = useApp();
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  const mainTabs = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/properties", label: "Properties", icon: Building2 },
    { href: "/deals", label: "Deals", icon: Handshake },
    { href: "/clients", label: "Clients", icon: Users },
  ];

  const moreTabs = [
    { href: "/schedule", label: "Weekly Schedule", icon: Calendar, desc: "Action planner & site visits" },
    { href: "/finance", label: "Finance & Profit", icon: Wallet, desc: "Commissions & Expenses" },
    { href: "/activity", label: "Activity Audit", icon: History, desc: "Field-level change logs" },
    { href: "/team", label: "Team & Access", icon: ShieldCheck, desc: "Members & Access Code" },
  ];

  const isMoreActive = ["/schedule", "/finance", "/activity", "/team"].some((path) =>
    pathname.startsWith(path)
  );

  return (
    <>
      {/* Mobile More Sheet / Drawer (Luxury Dark + Orange Theme) */}
      {showMoreMenu && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex flex-col justify-end"
          onClick={() => setShowMoreMenu(false)}
        >
          <div
            className="bg-[#0B0F19] text-white rounded-t-3xl p-5 pb-8 shadow-2xl border-t border-slate-800 max-h-[85vh] overflow-y-auto animate-in slide-in-from-bottom duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 text-white flex items-center justify-center font-black text-sm shadow-md shadow-orange-500/30">
                  {currentUser?.name
                    ? currentUser.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .toUpperCase()
                    : "NP"}
                </div>
                <div>
                  <div className="font-extrabold text-white text-base">
                    {currentUser?.name || "Team Member"}
                  </div>
                  <div className="text-[11px] text-orange-400 font-semibold">
                    {currentUser?.role?.toUpperCase()} • {currentUser?.email}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setShowMoreMenu(false)}
                className="p-2 rounded-full bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 space-y-2">
              <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-2">
                Operations Menu
              </div>
              {moreTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = pathname.startsWith(tab.href);
                return (
                  <Link
                    key={tab.href}
                    href={tab.href}
                    onClick={() => setShowMoreMenu(false)}
                    className={`flex items-center gap-4 p-3.5 rounded-2xl transition-colors ${
                      isActive
                        ? "bg-orange-500 text-white font-bold shadow-lg shadow-orange-500/25"
                        : "text-slate-300 hover:bg-slate-800/80"
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        isActive ? "bg-white/20 text-white" : "bg-slate-800 text-orange-400"
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-bold">{tab.label}</div>
                      <div className={`text-xs ${isActive ? "text-orange-100" : "text-slate-400"}`}>
                        {tab.desc}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>

            <div className="pt-2 border-t border-slate-800">
              <button
                onClick={() => {
                  setShowMoreMenu(false);
                  logout();
                }}
                className="w-full flex items-center justify-center gap-2 p-3 rounded-xl text-red-400 font-bold text-sm bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Log Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fixed Bottom Tab Bar (Deep Obsidian + Vivid Orange Active States) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0B0F19]/95 backdrop-blur-md border-t border-slate-800/80 shadow-[0_-8px_30px_rgba(0,0,0,0.4)]">
        <div className="grid grid-cols-5 h-16 max-w-lg mx-auto">
          {mainTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive =
              tab.href === "/"
                ? pathname === "/"
                : pathname.startsWith(tab.href);

            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`flex flex-col items-center justify-center gap-1 select-none transition-all ${
                  isActive ? "text-orange-400 font-bold" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <div
                  className={`p-1.5 rounded-xl transition-all ${
                    isActive ? "bg-orange-500/15 text-orange-400 scale-110" : ""
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-[10px] tracking-tight">
                  {tab.label}
                </span>
              </Link>
            );
          })}

          {/* More Button */}
          <button
            onClick={() => setShowMoreMenu(true)}
            className={`flex flex-col items-center justify-center gap-1 select-none transition-all ${
              isMoreActive ? "text-orange-400 font-bold" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <div
              className={`p-1.5 rounded-xl transition-all ${
                isMoreActive ? "bg-orange-500/15 text-orange-400 scale-110" : ""
              }`}
            >
              <MoreHorizontal className="w-4 h-4" />
            </div>
            <span className="text-[10px] tracking-tight">More</span>
          </button>
        </div>
      </div>
    </>
  );
}
