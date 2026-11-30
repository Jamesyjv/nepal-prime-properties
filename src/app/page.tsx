"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Building2,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Plus,
  Handshake,
  Calendar,
  Sparkles,
  Phone,
  User,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { formatNPR, formatNPRShort, formatDate, isOverdue } from "@/lib/formatters";

export default function DashboardPage() {
  const { properties, deals, clients, activityLogs, currentUser, updateClient } = useApp();

  // Primary Scope Switcher: 'company' (Nepal Prime Properties) vs 'personal' (currentUser)
  const [dashboardScope, setDashboardScope] = useState<"company" | "personal">("company");

  // Metrics Calculations: Total Properties
  const totalProperties = properties.length;
  const availableProperties = properties.filter((p) => p.status === "Available").length;
  const inProgressProperties = properties.filter((p) => p.status === "In Progress").length;
  const closedProperties = properties.filter((p) => p.status === "Sold").length;

  // 1. Company Deals & Commissions (Nepal Prime Properties Total)
  const pendingDeals = deals.filter(
    (d) => d.stage !== "Closed" && d.stage !== "Cancelled"
  );
  const companyExpectedCommission = pendingDeals.reduce(
    (sum, d) => sum + (Number(d.commission_amount) || 0),
    0
  );

  const closedDeals = deals.filter((d) => d.stage === "Closed");
  const companyEarnedCommission = closedDeals.reduce(
    (sum, d) => sum + (Number(d.commission_amount) || 0),
    0
  );

  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const companyThisMonthEarnings = closedDeals
    .filter((d) => {
      const dealDate = new Date(d.updated_at || d.created_at);
      return (
        dealDate.getMonth() === currentMonth &&
        dealDate.getFullYear() === currentYear
      );
    })
    .reduce((sum, d) => sum + (Number(d.commission_amount) || 0), 0);

  // 2. Personal Deals & Commissions (for currentUser)
  const myClosedDeals = closedDeals.filter((d) => {
    if (d.commission_splits && d.commission_splits.length > 0) {
      return d.commission_splits.some((s) => s.member_id === currentUser?.id);
    }
    return d.closing_member_id === currentUser?.id;
  });

  const myEarnedCommission = closedDeals.reduce((sum, d) => {
    if (d.commission_splits && d.commission_splits.length > 0) {
      const split = d.commission_splits.find((s) => s.member_id === currentUser?.id);
      return sum + (split?.amount || 0);
    }
    if (d.closing_member_id === currentUser?.id) {
      return sum + (Number(d.commission_amount) || 0);
    }
    return sum;
  }, 0);

  const myPendingDeals = pendingDeals.filter((d) => {
    if (d.commission_splits && d.commission_splits.length > 0) {
      return d.commission_splits.some((s) => s.member_id === currentUser?.id);
    }
    return d.closing_member_id === currentUser?.id;
  });

  const myExpectedCommission = pendingDeals.reduce((sum, d) => {
    if (d.commission_splits && d.commission_splits.length > 0) {
      const split = d.commission_splits.find((s) => s.member_id === currentUser?.id);
      return sum + (split?.amount || 0);
    }
    if (d.closing_member_id === currentUser?.id) {
      return sum + (Number(d.commission_amount) || 0);
    }
    return sum;
  }, 0);

  const myThisMonthEarnings = myClosedDeals
    .filter((d) => {
      const dealDate = new Date(d.updated_at || d.created_at);
      return (
        dealDate.getMonth() === currentMonth &&
        dealDate.getFullYear() === currentYear
      );
    })
    .reduce((sum, d) => {
      if (d.commission_splits && d.commission_splits.length > 0) {
        const split = d.commission_splits.find((s) => s.member_id === currentUser?.id);
        return sum + (split?.amount || 0);
      }
      if (d.closing_member_id === currentUser?.id) {
        return sum + (Number(d.commission_amount) || 0);
      }
      return sum;
    }, 0);

  // Overdue follow-ups (red alert)
  const overdueClients = clients.filter(
    (c) => c.next_follow_up && isOverdue(c.next_follow_up)
  );

  const myOverdueClients = overdueClients.filter(
    (c) => c.assigned_to === currentUser?.id
  );

  // Active deals to preview based on scope
  const displayPendingDeals = dashboardScope === "personal" ? myPendingDeals : pendingDeals;

  // Latest activity feed
  const recentActivities = activityLogs.slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Luxury Welcome Hero Banner (Deep Obsidian with Ambient Orange Glow) */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B0F19] via-[#111827] to-[#1E293B] border border-slate-800 p-6 sm:p-8 text-white shadow-2xl">
        {/* Ambient Warm Orange Glow */}
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-orange-500/15 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 left-1/3 w-64 h-64 rounded-full bg-amber-500/10 blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/15 border border-orange-500/30 text-orange-400 text-[11px] font-black uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Nepal Prime Properties • Executive Ops</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
              Namaste, {currentUser?.name?.split(" ")[0] || "Team Member"}!
            </h2>
            <p className="text-slate-300 text-xs sm:text-sm max-w-xl font-normal leading-relaxed">
              Real estate portfolio tracking, active pipeline negotiations, and financial settlements for the Kathmandu Valley team.
            </p>
          </div>

          {/* Quick Action Luxury Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/properties?action=new"
              className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-orange-500 via-orange-600 to-amber-600 text-white font-extrabold text-xs sm:text-sm shadow-lg shadow-orange-500/30 hover:scale-105 active:scale-95 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Add Property</span>
            </Link>
            <Link
              href="/deals?action=new"
              className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs sm:text-sm border border-white/15 backdrop-blur-md active:scale-95 transition-all"
            >
              <Handshake className="w-4 h-4 text-orange-400" />
              <span>New Deal</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Scope Switcher: Company Performance vs My Personal Share */}
      <div className="bg-slate-100/90 p-1.5 rounded-2xl border border-slate-200/90 flex flex-col sm:flex-row gap-1.5">
        <button
          onClick={() => setDashboardScope("company")}
          className={`flex-1 flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-extrabold transition-all ${
            dashboardScope === "company"
              ? "bg-[#0B0F19] text-white shadow-md shadow-slate-900/15"
              : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
          }`}
        >
          <Building2 className={`w-4 h-4 ${dashboardScope === "company" ? "text-orange-400" : "text-slate-400"}`} />
          <span>🏢 Nepal Prime Properties (Company Portfolio & Gross Revenue)</span>
        </button>

        <button
          onClick={() => setDashboardScope("personal")}
          className={`flex-1 flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-extrabold transition-all ${
            dashboardScope === "personal"
              ? "bg-orange-500 text-white shadow-md shadow-orange-500/20"
              : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
          }`}
        >
          <User className="w-4 h-4" />
          <span>👤 My Personal Earnings & Pipeline ({currentUser?.name?.split(" ")[0] || "Me"})</span>
        </button>
      </div>

      {/* Top 4 Key Financial & Operational Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Earned Commission (Company Gross vs Personal Cut) */}
        <div className="relative overflow-hidden p-5 rounded-3xl bg-[#0B0F19] border border-slate-800 text-white shadow-xl hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
              {dashboardScope === "personal" ? "My Earned Commission (Personal)" : "Company Earned Commission (Gross)"}
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            {formatNPR(dashboardScope === "personal" ? myEarnedCommission : companyEarnedCommission)}
          </div>
          <div className="flex flex-wrap items-center gap-1.5 mt-2 text-xs font-semibold text-emerald-400">
            {dashboardScope === "personal" ? (
              <>
                <span>{myClosedDeals.length} personal deals closed</span>
                <span className="text-slate-500 font-normal">• Company: {formatNPRShort(companyEarnedCommission)}</span>
              </>
            ) : (
              <>
                <span>{closedDeals.length} closed deals</span>
                <span className="text-slate-500 font-normal">• My Share: {formatNPRShort(myEarnedCommission)}</span>
              </>
            )}
          </div>
        </div>

        {/* Card 2: Expected Commission (Company Pipeline vs Personal Pipeline) */}
        <div className="p-5 rounded-3xl bg-white border border-slate-200/90 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] hover:border-orange-300 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-black text-orange-700 uppercase tracking-widest">
              {dashboardScope === "personal" ? "My Expected Commission" : "Company Expected Pipeline"}
            </span>
            <div className="w-8 h-8 rounded-xl bg-orange-500 text-white flex items-center justify-center shadow-md shadow-orange-500/25">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-orange-600 tracking-tight">
            {formatNPR(dashboardScope === "personal" ? myExpectedCommission : companyExpectedCommission)}
          </div>
          <p className="text-xs text-slate-500 mt-2 font-medium">
            {dashboardScope === "personal" ? (
              <>
                <strong className="text-slate-800 font-bold">{myPendingDeals.length} deals</strong> in your personal pipeline
              </>
            ) : (
              <>
                <strong className="text-slate-800 font-bold">{pendingDeals.length} deals</strong> across brokerage • My Cut: {formatNPRShort(myExpectedCommission)}
              </>
            )}
          </p>
        </div>

        {/* Card 3: This Month's Realized Earnings */}
        <div className="p-5 rounded-3xl bg-white border border-slate-200/90 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
              {dashboardScope === "personal" ? "My Month Realized" : "This Month Realized (Company)"}
            </span>
            <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {formatNPR(dashboardScope === "personal" ? myThisMonthEarnings : companyThisMonthEarnings)}
          </div>
          <p className="text-xs text-slate-500 mt-2 font-medium">
            {dashboardScope === "personal"
              ? "Your realized personal payout this month"
              : "Current calendar month brokerage settlement"}
          </p>
        </div>

        {/* Card 4: Overdue Follow-ups */}
        <div
          className={`p-5 rounded-3xl border transition-all ${
            (dashboardScope === "personal" ? myOverdueClients.length : overdueClients.length) > 0
              ? "bg-red-50/70 border-red-300 shadow-md shadow-red-500/5"
              : "bg-white border-slate-200/90 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)]"
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <span
              className={`text-[10px] font-black uppercase tracking-widest ${
                (dashboardScope === "personal" ? myOverdueClients.length : overdueClients.length) > 0
                  ? "text-red-800"
                  : "text-slate-500"
              }`}
            >
              {dashboardScope === "personal" ? "My Overdue Follow-ups" : "Overdue Follow-ups (All)"}
            </span>
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                (dashboardScope === "personal" ? myOverdueClients.length : overdueClients.length) > 0
                  ? "bg-red-600 text-white shadow-md shadow-red-600/30 animate-pulse"
                  : "bg-emerald-100 text-emerald-700"
              }`}
            >
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <div
            className={`text-2xl sm:text-3xl font-black tracking-tight ${
              (dashboardScope === "personal" ? myOverdueClients.length : overdueClients.length) > 0
                ? "text-red-600"
                : "text-slate-900"
            }`}
          >
            {dashboardScope === "personal" ? myOverdueClients.length : overdueClients.length}
          </div>
          <p
            className={`text-xs mt-2 font-bold ${
              (dashboardScope === "personal" ? myOverdueClients.length : overdueClients.length) > 0
                ? "text-red-700"
                : "text-emerald-700"
            }`}
          >
            {(dashboardScope === "personal" ? myOverdueClients.length : overdueClients.length) > 0
              ? dashboardScope === "personal"
                ? "Action needed: Clients assigned to you past due date"
                : "Action needed: Clients past due date"
              : "All follow-ups are up to date"}
          </p>
        </div>
      </div>

      {/* Property Inventory Status Pill Bar */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)]">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-orange-500/10 text-orange-600 flex items-center justify-center">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-base tracking-tight">
                Property Assets Inventory
              </h3>
              <p className="text-xs text-slate-400">
                Land, Houses, Apartments, and Commercial properties
              </p>
            </div>
          </div>
          <Link
            href="/properties"
            className="text-xs font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1 group"
          >
            <span>View All Inventory</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 text-center">
            <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              Total Listed
            </div>
            <div className="text-2xl font-black text-slate-900 mt-1">{totalProperties}</div>
          </div>
          <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 text-center">
            <div className="text-[10px] font-black uppercase tracking-widest text-emerald-800">
              Available
            </div>
            <div className="text-2xl font-black text-emerald-700 mt-1">{availableProperties}</div>
          </div>
          <div className="p-4 rounded-2xl bg-orange-50/70 border border-orange-200/80 text-center">
            <div className="text-[10px] font-black uppercase tracking-widest text-orange-800">
              In Progress
            </div>
            <div className="text-2xl font-black text-orange-600 mt-1">{inProgressProperties}</div>
          </div>
          <div className="p-4 rounded-2xl bg-[#0B0F19] border border-slate-800 text-center text-white">
            <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              Sold (Closed)
            </div>
            <div className="text-2xl font-black text-white mt-1">{closedProperties}</div>
          </div>
        </div>
      </div>

      {/* Urgent Overdue Clients Section (if any exist) */}
      {overdueClients.length > 0 && (
        <div className="bg-white rounded-3xl border border-red-300 p-5 sm:p-6 shadow-md shadow-red-500/5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-3 h-3 rounded-full bg-red-600 animate-ping" />
              <h3 className="font-extrabold text-red-950 text-base tracking-tight">
                Urgent Attention: Overdue Follow-ups ({overdueClients.length})
              </h3>
            </div>
            <Link
              href="/clients?status=overdue"
              className="text-xs font-bold text-red-700 hover:text-red-800 flex items-center gap-1"
            >
              <span>Manage in Clients</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {overdueClients.map((client) => (
              <div
                key={client.id}
                className="flex items-center justify-between p-4 rounded-2xl bg-red-50/60 border border-red-200/90 hover:bg-red-50 transition-colors"
              >
                <div className="min-w-0 pr-3">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-sm truncate">
                      {client.name}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-white border border-red-300 text-red-700 shrink-0">
                      {client.type}
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 mt-1 truncate">
                    Assigned: <strong className="text-slate-800">{client.assigned_to_name}</strong>
                  </div>
                  <div className="text-xs text-red-700 font-extrabold mt-1.5 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-red-600 shrink-0" />
                    <span>Due: {formatDate(client.next_follow_up)} (Past Due)</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => updateClient(client.id, { next_follow_up: undefined })}
                    className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors"
                    title="Mark follow-up done (keeps client safely registered in directory)"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Done</span>
                  </button>
                  <a
                    href={`tel:${client.phone}`}
                    className="p-2.5 rounded-xl bg-white border border-red-200 text-red-700 hover:bg-red-100 text-xs font-bold flex items-center gap-1.5 shadow-xs"
                    title={`Call ${client.phone}`}
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Call</span>
                  </a>
                  <Link
                    href={`/clients?id=${client.id}`}
                    className="p-2.5 rounded-xl bg-[#0B0F19] hover:bg-slate-800 text-white text-xs font-bold"
                  >
                    View
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Two Column Section: Pipeline Overview & Latest Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Pipeline Preview */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-orange-500/10 text-orange-600 flex items-center justify-center">
                  <Handshake className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-base tracking-tight">
                    {dashboardScope === "personal" ? "My Active Pipeline" : "Active Deals Pipeline"}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {dashboardScope === "personal"
                      ? `Your assigned negotiations (${myPendingDeals.length})`
                      : `All live brokerage negotiations (${pendingDeals.length})`}
                  </p>
                </div>
              </div>
              <Link
                href="/deals"
                className="text-xs font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1"
              >
                <span>Full Board</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {displayPendingDeals.length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-xs">
                {dashboardScope === "personal"
                  ? "No active pipeline deals currently assigned to you."
                  : "No active deals in negotiation."}
              </div>
            ) : (
              <div className="space-y-3">
                {displayPendingDeals.slice(0, 4).map((deal) => (
                  <Link
                    key={deal.id}
                    href={`/deals?id=${deal.id}`}
                    className="block p-4 rounded-2xl border border-slate-200/90 hover:border-orange-300 hover:bg-orange-50/20 transition-all group"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-900 truncate group-hover:text-orange-600 transition-colors">
                          {deal.property_title}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          Buyer: <strong className="text-slate-800">{deal.buyer_name}</strong>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider bg-[#0B0F19] text-white shrink-0">
                        {deal.stage}
                      </span>
                    </div>

                    <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-100 text-xs">
                      <span className="text-slate-500">
                        Agreed: <strong className="text-slate-900">{formatNPRShort(deal.agreed_price)}</strong>
                      </span>
                      <span className="font-black text-orange-600">
                        Exp. Comm: {formatNPRShort(deal.commission_amount)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>
              {dashboardScope === "personal"
                ? `${myPendingDeals.length} active deals in your personal pipeline`
                : `${pendingDeals.length} active deals in company pipeline`}
            </span>
            <Link
              href="/deals"
              className="text-orange-600 font-extrabold hover:underline"
            >
              Open Deals Board →
            </Link>
          </div>
        </div>

        {/* Latest Activity Feed (Terminal Style) */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-base tracking-tight">
                    Audit Activity Feed
                  </h3>
                  <p className="text-xs text-slate-400">Live field-level team updates</p>
                </div>
              </div>
              <Link
                href="/activity"
                className="text-xs font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1"
              >
                <span>Full Audit</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-2.5">
              {recentActivities.map((log) => {
                const getBadge = () => {
                  if (log.action === "create")
                    return "bg-emerald-100 text-emerald-800 border-emerald-200";
                  if (log.action === "status_change")
                    return "bg-orange-100 text-orange-800 border-orange-200";
                  if (log.action === "delete")
                    return "bg-red-100 text-red-800 border-red-200";
                  return "bg-blue-100 text-blue-800 border-blue-200";
                };

                return (
                  <div
                    key={log.id}
                    className="p-3.5 rounded-2xl bg-slate-50/70 border border-slate-200/60 text-xs hover:bg-[#FFF7ED]/30 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-bold text-slate-900 truncate">
                          {log.user_name}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border shrink-0 ${getBadge()}`}
                        >
                          {log.action.replace("_", " ")}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-medium shrink-0">
                        {formatDate(log.created_at)}
                      </span>
                    </div>

                    <div className="font-bold text-slate-800 truncate mb-1">
                      {log.record_name}
                    </div>

                    {log.changes && log.changes.length > 0 && (
                      <div className="text-[11px] text-slate-600 space-y-0.5 bg-white p-2 rounded-xl border border-slate-200/70 font-mono">
                        {log.changes.slice(0, 2).map((ch, i) => (
                          <div key={i} className="truncate">
                            • {ch}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 text-center">
            <Link
              href="/activity"
              className="text-xs font-bold text-orange-600 hover:text-orange-700"
            >
              View complete activity audit trail →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
