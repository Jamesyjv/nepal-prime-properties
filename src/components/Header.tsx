"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  Clock,
  AlertCircle,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { isOverdue } from "@/lib/formatters";

export function Header() {
  const pathname = usePathname();
  const { clients, currentUser } = useApp();

  const overdueCount = clients.filter(
    (c) => c.next_follow_up && isOverdue(c.next_follow_up)
  ).length;

  const getPageInfo = () => {
    if (pathname === "/") return { title: "Executive Dashboard", tag: "Overview" };
    if (pathname.startsWith("/properties")) return { title: "Property Inventory", tag: "Assets" };
    if (pathname.startsWith("/deals")) return { title: "Deals Pipeline", tag: "Transactions" };
    if (pathname.startsWith("/clients")) return { title: "Clients Directory", tag: "CRM" };
    if (pathname.startsWith("/schedule")) return { title: "Weekly Schedule & Plans", tag: "Planner" };
    if (pathname.startsWith("/finance")) return { title: "Financial Overview", tag: "P&L" };
    if (pathname.startsWith("/activity")) return { title: "Activity Audit", tag: "Security" };
    if (pathname.startsWith("/team")) return { title: "Team & Controls", tag: "Settings" };
    return { title: "Nepal Prime Properties", tag: "Portal" };
  };

  const { title, tag } = getPageInfo();

  return (
    <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 py-3.5 shadow-[0_2px_15px_-3px_rgba(15,23,42,0.03)]">
      <div className="flex items-center justify-between gap-4 max-w-7xl mx-auto">
        {/* Brand / Section Heading */}
        <div className="flex items-center gap-3">
          <div className="md:hidden w-8 h-8 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 text-white flex items-center justify-center font-bold shadow-md shadow-orange-500/25">
            <Building2 className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-black text-[#0B0F19] tracking-tight leading-tight">
                {title}
              </h1>
              <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200">
                {tag}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium hidden sm:block">
              Nepal Prime Properties Internal Operations Platform
            </p>
          </div>
        </div>

        {/* Right Badges & Indicators */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Overdue Follow-ups Alert */}
          {overdueCount > 0 ? (
            <Link
              href="/clients?status=overdue"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs font-bold hover:bg-red-100 transition-colors animate-pulse shadow-xs"
              title={`${overdueCount} overdue client follow-up${overdueCount > 1 ? "s" : ""}`}
            >
              <AlertCircle className="w-3.5 h-3.5 text-red-600 shrink-0" />
              <span>{overdueCount} Overdue</span>
            </Link>
          ) : (
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200 text-slate-600 text-xs font-semibold">
              <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>Follow-ups on schedule</span>
            </div>
          )}

          {/* User Profile Badge (Luxury Dark Pill with Orange Avatar) */}
          {currentUser && (
            <div className="hidden sm:flex items-center gap-2 pl-3 border-l border-slate-200">
              <div className="w-8 h-8 rounded-xl bg-[#0B0F19] text-orange-400 border border-slate-800 flex items-center justify-center font-black text-xs shadow-xs">
                {currentUser.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </div>
              <div className="text-xs">
                <span className="font-bold text-slate-900 block leading-tight">
                  {currentUser.name}
                </span>
                <span className="text-[9px] font-black uppercase tracking-wider text-orange-600">
                  {currentUser.role}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
