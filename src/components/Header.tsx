"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Clock,
  Plus,
  Building2,
  Users,
  Handshake,
  AlertCircle,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { isOverdue } from "@/lib/formatters";

export function Header() {
  const pathname = usePathname();
  const { clients, currentUser } = useApp();

  // Find overdue clients
  const overdueCount = clients.filter(
    (c) => c.next_follow_up && isOverdue(c.next_follow_up)
  ).length;

  const getPageTitle = () => {
    if (pathname === "/") return "Operations Dashboard";
    if (pathname.startsWith("/properties")) return "Property Inventory";
    if (pathname.startsWith("/clients")) return "Clients Directory";
    if (pathname.startsWith("/deals")) return "Deals Pipeline";
    if (pathname.startsWith("/finance")) return "Financial Overview";
    if (pathname.startsWith("/activity")) return "Activity Audit Trail";
    if (pathname.startsWith("/team")) return "Team & Settings";
    return "Nepal Prime Properties";
  };

  return (
    <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-orange-100 px-4 sm:px-6 py-3.5">
      <div className="flex items-center justify-between gap-4 max-w-7xl mx-auto">
        {/* Mobile Brand / Page Title */}
        <div className="flex items-center gap-3">
          <div className="md:hidden w-8 h-8 rounded-lg bg-orange-500 text-white flex items-center justify-center font-bold">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-gray-900 tracking-tight leading-tight">
              {getPageTitle()}
            </h1>
            <p className="text-xs text-gray-500 hidden sm:block">
              Nepal Prime Properties Internal Operations System
            </p>
          </div>
        </div>

        {/* Right Action Icons & Alerts */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Overdue Follow-ups Red Indicator */}
          {overdueCount > 0 ? (
            <Link
              href="/clients?filter=overdue"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs font-semibold hover:bg-red-100 transition-colors animate-pulse"
              title={`${overdueCount} overdue client follow-up${overdueCount > 1 ? "s" : ""}`}
            >
              <AlertCircle className="w-3.5 h-3.5 text-red-600 shrink-0" />
              <span>{overdueCount} Overdue</span>
            </Link>
          ) : (
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">
              <Clock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Follow-ups on track</span>
            </div>
          )}

          {/* User profile badge on desktop */}
          {currentUser && (
            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-orange-200">
              <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center font-bold text-xs border border-orange-200">
                {currentUser.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </div>
              <div className="text-xs">
                <span className="font-semibold text-gray-800 block leading-tight">
                  {currentUser.name}
                </span>
                <span className="text-[10px] text-orange-600 uppercase font-bold tracking-wider">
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
