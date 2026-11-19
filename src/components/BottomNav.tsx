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
    { href: "/finance", label: "Finance & Profit", icon: Wallet, desc: "Commissions & Expenses" },
    { href: "/activity", label: "Activity Log", icon: History, desc: "Audit trail of all edits" },
    { href: "/team", label: "Team & Settings", icon: ShieldCheck, desc: "Members & Access Code" },
  ];

  const isMoreActive = ["/finance", "/activity", "/team"].some((path) =>
    pathname.startsWith(path)
  );

  return (
    <>
      {/* Mobile More Sheet / Modal */}
      {showMoreMenu && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex flex-col justify-end"
          onClick={() => setShowMoreMenu(false)}
        >
          <div
            className="bg-white rounded-t-3xl p-5 pb-8 shadow-2xl border-t border-orange-100 max-h-[85vh] overflow-y-auto animate-in slide-in-from-bottom duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-orange-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-orange-500 text-white flex items-center justify-center font-bold text-sm">
                  {currentUser?.name
                    ? currentUser.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .toUpperCase()
                    : "NP"}
                </div>
                <div>
                  <div className="font-bold text-gray-900 text-base">
                    {currentUser?.name || "Team Member"}
                  </div>
                  <div className="text-xs text-orange-600 font-medium">
                    {currentUser?.role?.toUpperCase()} • {currentUser?.email}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setShowMoreMenu(false)}
                className="p-2 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 space-y-2">
              <div className="text-xs font-bold text-gray-400 uppercase tracking-wider px-2">
                More Operations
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
                        ? "bg-[#FFF7ED] text-orange-600 border border-orange-200 font-semibold"
                        : "text-gray-700 hover:bg-orange-50/50"
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        isActive ? "bg-orange-500 text-white" : "bg-orange-100 text-orange-600"
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold">{tab.label}</div>
                      <div className="text-xs text-gray-500">{tab.desc}</div>
                    </div>
                  </Link>
                );
              })}
            </div>

            <div className="pt-2 border-t border-orange-100">
              <button
                onClick={() => {
                  setShowMoreMenu(false);
                  logout();
                }}
                className="w-full flex items-center justify-center gap-2 p-3 rounded-xl text-red-600 font-semibold text-sm hover:bg-red-50 border border-red-200 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Log Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fixed Bottom Tab Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-orange-100 shadow-[0_-4px_20px_rgba(249,115,22,0.06)]">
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
                className={`flex flex-col items-center justify-center gap-1 select-none transition-colors ${
                  isActive ? "text-orange-600" : "text-gray-400 hover:text-gray-600"
                }`}
              >
                <div
                  className={`p-1 rounded-xl transition-all ${
                    isActive ? "bg-[#FFF7ED] text-orange-600 scale-110" : ""
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-medium tracking-tight">
                  {tab.label}
                </span>
              </Link>
            );
          })}

          {/* More Button */}
          <button
            onClick={() => setShowMoreMenu(true)}
            className={`flex flex-col items-center justify-center gap-1 select-none transition-colors ${
              isMoreActive ? "text-orange-600" : "text-gray-400 hover:text-gray-600"
            }`}
          >
            <div
              className={`p-1 rounded-xl transition-all ${
                isMoreActive ? "bg-[#FFF7ED] text-orange-600 scale-110" : ""
              }`}
            >
              <MoreHorizontal className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-medium tracking-tight">More</span>
          </button>
        </div>
      </div>
    </>
  );
}
