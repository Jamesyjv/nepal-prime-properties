"use client";

import React from "react";
import Link from "next/link";
import {
  Building2,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Plus,
  DollarSign,
  Users,
  Handshake,
  Calendar,
  Sparkles,
  ExternalLink,
  Phone,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { formatNPR, formatNPRShort, formatDate, isOverdue } from "@/lib/formatters";

export default function DashboardPage() {
  const { properties, deals, clients, activityLogs, currentUser } = useApp();

  // Metrics Calculations
  const totalProperties = properties.length;
  const availableProperties = properties.filter((p) => p.status === "Available").length;
  const inProgressProperties = properties.filter((p) => p.status === "In Progress").length;
  const closedProperties = properties.filter((p) => p.status === "Sold").length;

  // Expected commission (pending deals: Inquiry, Site Visit, Negotiation, Token Received, Agreement Signed, Lalpurja Transfer)
  const pendingDeals = deals.filter(
    (d) => d.stage !== "Closed" && d.stage !== "Cancelled"
  );
  const expectedCommission = pendingDeals.reduce(
    (sum, d) => sum + (Number(d.commission_amount) || 0),
    0
  );

  // Earned commission (closed deals only)
  const closedDeals = deals.filter((d) => d.stage === "Closed");
  const earnedCommission = closedDeals.reduce(
    (sum, d) => sum + (Number(d.commission_amount) || 0),
    0
  );

  // This month's earnings
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const thisMonthEarnings = closedDeals
    .filter((d) => {
      const dealDate = new Date(d.updated_at || d.created_at);
      return (
        dealDate.getMonth() === currentMonth &&
        dealDate.getFullYear() === currentYear
      );
    })
    .reduce((sum, d) => sum + (Number(d.commission_amount) || 0), 0);

  // Overdue follow-ups (red)
  const overdueClients = clients.filter(
    (c) => c.next_follow_up && isOverdue(c.next_follow_up)
  );

  // Latest activity feed (first 6 items)
  const recentActivities = activityLogs.slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Welcome & Quick Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-orange-500 to-orange-600 rounded-3xl p-6 text-white shadow-lg shadow-orange-500/15">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-orange-200" />
            <span>Nepal Prime Internal Ops</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Namaste, {currentUser?.name?.split(" ")[0] || "Team Member"}!
          </h2>
          <p className="text-orange-100 text-sm mt-1">
            Here is your live real estate operational summary for today.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/properties?action=new"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-orange-600 font-bold text-sm hover:bg-orange-50 transition-colors shadow-sm active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Add Property</span>
          </Link>
          <Link
            href="/deals?action=new"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-700/60 hover:bg-orange-700 text-white font-semibold text-sm transition-colors active:scale-95 border border-white/20"
          >
            <Handshake className="w-4 h-4" />
            <span>New Deal</span>
          </Link>
        </div>
      </div>

      {/* Primary Financial & Operational Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Earned Commission */}
        <div className="p-5 rounded-2xl bg-white border border-orange-100 shadow-xs hover:border-orange-200 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              Earned Commission
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-gray-900 tracking-tight">
            {formatNPR(earnedCommission)}
          </div>
          <p className="text-xs text-gray-500 mt-1 flex items-center gap-1 font-medium">
            <span className="text-emerald-600 font-semibold">{closedDeals.length} closed deals</span>{" "}
            lifetime
          </p>
        </div>

        {/* Expected Commission */}
        <div className="p-5 rounded-2xl bg-[#FFF7ED] border border-orange-200 shadow-xs hover:border-orange-300 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-orange-700 uppercase tracking-wider">
              Expected Commission
            </span>
            <div className="w-8 h-8 rounded-lg bg-orange-500 text-white flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-orange-600 tracking-tight">
            {formatNPR(expectedCommission)}
          </div>
          <p className="text-xs text-orange-700 mt-1 flex items-center gap-1 font-medium">
            <span>{pendingDeals.length} pipeline deals in progress</span>
          </p>
        </div>

        {/* This Month's Earnings */}
        <div className="p-5 rounded-2xl bg-white border border-orange-100 shadow-xs hover:border-orange-200 transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              This Month's Earnings
            </span>
            <div className="w-8 h-8 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-gray-900 tracking-tight">
            {formatNPR(thisMonthEarnings)}
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Current calendar month closed total
          </p>
        </div>

        {/* Overdue Follow-ups (Alert Red) */}
        <div
          className={`p-5 rounded-2xl border transition-all ${
            overdueClients.length > 0
              ? "bg-red-50/60 border-red-200 shadow-xs"
              : "bg-white border-orange-100"
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <span
              className={`text-xs font-bold uppercase tracking-wider ${
                overdueClients.length > 0 ? "text-red-700" : "text-gray-500"
              }`}
            >
              Overdue Follow-ups
            </span>
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                overdueClients.length > 0
                  ? "bg-red-600 text-white animate-pulse"
                  : "bg-emerald-100 text-emerald-600"
              }`}
            >
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <div
            className={`text-2xl font-black tracking-tight ${
              overdueClients.length > 0 ? "text-red-600" : "text-gray-900"
            }`}
          >
            {overdueClients.length}
          </div>
          <p
            className={`text-xs mt-1 font-medium ${
              overdueClients.length > 0 ? "text-red-700" : "text-emerald-600"
            }`}
          >
            {overdueClients.length > 0
              ? "Clients waiting past scheduled date"
              : "All client follow-ups are up to date"}
          </p>
        </div>
      </div>

      {/* Property Status Summary Pill Bar */}
      <div className="bg-white rounded-2xl border border-orange-100 p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-orange-600" />
            <h3 className="font-bold text-gray-900 text-base">
              Property Inventory Overview
            </h3>
          </div>
          <Link
            href="/properties"
            className="text-xs font-semibold text-orange-600 hover:text-orange-700 flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl bg-orange-50/60 border border-orange-100 text-center">
            <div className="text-xs font-semibold text-gray-500">Total Listed</div>
            <div className="text-xl font-bold text-gray-900 mt-0.5">{totalProperties}</div>
          </div>
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-100 text-center">
            <div className="text-xs font-semibold text-emerald-700">Available</div>
            <div className="text-xl font-bold text-emerald-800 mt-0.5">{availableProperties}</div>
          </div>
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-100 text-center">
            <div className="text-xs font-semibold text-amber-700">In Progress</div>
            <div className="text-xl font-bold text-amber-800 mt-0.5">{inProgressProperties}</div>
          </div>
          <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-100 text-center">
            <div className="text-xs font-semibold text-blue-700">Sold (Closed)</div>
            <div className="text-xl font-bold text-blue-800 mt-0.5">{closedProperties}</div>
          </div>
        </div>
      </div>

      {/* Overdue Follow-ups Section (if any exist) */}
      {overdueClients.length > 0 && (
        <div className="bg-white rounded-2xl border border-red-200 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping" />
              <h3 className="font-bold text-red-900 text-base">
                Urgent: Overdue Follow-ups ({overdueClients.length})
              </h3>
            </div>
            <Link
              href="/clients?filter=overdue"
              className="text-xs font-semibold text-red-600 hover:text-red-700 flex items-center gap-1"
            >
              <span>View in Clients</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {overdueClients.map((client) => (
              <div
                key={client.id}
                className="flex items-center justify-between p-3.5 rounded-xl bg-red-50/50 border border-red-200 hover:bg-red-50 transition-colors"
              >
                <div className="min-w-0 pr-3">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-gray-900 text-sm truncate">
                      {client.name}
                    </span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-white border border-red-200 text-red-700 shrink-0">
                      {client.type}
                    </span>
                  </div>
                  <div className="text-xs text-gray-600 mt-0.5 truncate">
                    Assigned: <span className="font-medium text-gray-800">{client.assigned_to_name}</span>
                  </div>
                  <div className="text-xs text-red-700 font-bold mt-1 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-red-600 shrink-0" />
                    <span>Due: {formatDate(client.next_follow_up)} (Overdue)</span>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <a
                    href={`tel:${client.phone}`}
                    className="p-2 rounded-lg bg-white border border-red-200 text-red-700 hover:bg-red-100 text-xs font-semibold flex items-center gap-1"
                    title={`Call ${client.phone}`}
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Call</span>
                  </a>
                  <Link
                    href={`/clients?id=${client.id}`}
                    className="p-2 rounded-lg bg-red-600 text-white hover:bg-red-700 text-xs font-semibold"
                  >
                    Details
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
        <div className="bg-white rounded-2xl border border-orange-100 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Handshake className="w-5 h-5 text-orange-600" />
                <h3 className="font-bold text-gray-900 text-base">
                  Active Deals Pipeline
                </h3>
              </div>
              <Link
                href="/deals"
                className="text-xs font-semibold text-orange-600 hover:text-orange-700 flex items-center gap-1"
              >
                <span>Pipeline Board</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {pendingDeals.length === 0 ? (
              <div className="text-center py-8 text-gray-400 text-sm">
                No deals currently in progress.
              </div>
            ) : (
              <div className="space-y-3">
                {pendingDeals.slice(0, 4).map((deal) => (
                  <Link
                    key={deal.id}
                    href={`/deals?id=${deal.id}`}
                    className="block p-3.5 rounded-xl border border-orange-100 hover:border-orange-300 hover:bg-[#FFF7ED]/50 transition-all group"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-gray-900 truncate group-hover:text-orange-600 transition-colors">
                          {deal.property_title}
                        </div>
                        <div className="text-xs text-gray-500 mt-0.5">
                          Buyer: <span className="font-medium text-gray-700">{deal.buyer_name}</span>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-orange-100 text-orange-800 shrink-0">
                        {deal.stage}
                      </span>
                    </div>

                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-orange-50 text-xs">
                      <span className="text-gray-500">
                        Agreed: <span className="font-bold text-gray-800">{formatNPRShort(deal.agreed_price)}</span>
                      </span>
                      <span className="font-bold text-orange-600">
                        Exp. Comm: {formatNPRShort(deal.commission_amount)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-orange-100 flex items-center justify-between text-xs text-gray-500">
            <span>Total In Pipeline: {pendingDeals.length} active deals</span>
            <Link
              href="/deals"
              className="text-orange-600 font-semibold hover:underline"
            >
              Open Kanban →
            </Link>
          </div>
        </div>

        {/* Latest Activity Feed */}
        <div className="bg-white rounded-2xl border border-orange-100 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-orange-600" />
                <h3 className="font-bold text-gray-900 text-base">
                  Latest Team Activity Feed
                </h3>
              </div>
              <Link
                href="/activity"
                className="text-xs font-semibold text-orange-600 hover:text-orange-700 flex items-center gap-1"
              >
                <span>Full Audit Log</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-3">
              {recentActivities.map((log) => {
                const getBadge = () => {
                  if (log.action === "create")
                    return "bg-emerald-100 text-emerald-800";
                  if (log.action === "status_change")
                    return "bg-orange-100 text-orange-800";
                  if (log.action === "delete")
                    return "bg-red-100 text-red-800";
                  return "bg-blue-100 text-blue-800";
                };

                return (
                  <div
                    key={log.id}
                    className="p-3 rounded-xl bg-neutral-50/70 border border-gray-100 text-xs hover:bg-[#FFF7ED]/30 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="font-bold text-gray-900 truncate">
                          {log.user_name}
                        </span>
                        <span
                          className={`px-1.5 py-0.2 rounded text-[10px] font-bold uppercase tracking-wider shrink-0 ${getBadge()}`}
                        >
                          {log.action.replace("_", " ")}
                        </span>
                        <span className="text-gray-400 font-medium shrink-0">
                          on {log.record_type}
                        </span>
                      </div>
                      <span className="text-[11px] text-gray-400 shrink-0">
                        {formatDate(log.created_at)}
                      </span>
                    </div>

                    <div className="font-medium text-gray-800 truncate mb-1">
                      {log.record_name}
                    </div>

                    {log.changes && log.changes.length > 0 && (
                      <div className="text-[11px] text-gray-600 space-y-0.5 bg-white p-1.5 rounded-lg border border-gray-100">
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

          <div className="mt-4 pt-4 border-t border-orange-100 text-center">
            <Link
              href="/activity"
              className="text-xs font-semibold text-orange-600 hover:text-orange-700"
            >
              View complete activity audit trail →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
