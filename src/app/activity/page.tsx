"use client";

import React, { useState, useMemo } from "react";
import {
  History,
  Search,
  Filter,
  User,
  Calendar,
  Lock,
  ArrowRight,
  ShieldCheck,
  Tag,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { ActivityLog, RecordType, ActivityAction } from "@/types";
import { formatDateTime, formatDate } from "@/lib/formatters";

export default function ActivityLogPage() {
  const { activityLogs, users } = useApp();

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [userFilter, setUserFilter] = useState<string>("All");
  const [typeFilter, setTypeFilter] = useState<string>("All");
  const [actionFilter, setActionFilter] = useState<string>("All");
  const [dateFilter, setDateFilter] = useState<string>("");

  const filteredLogs = useMemo(() => {
    return activityLogs.filter((log) => {
      // Search
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        log.record_name.toLowerCase().includes(q) ||
        log.user_name.toLowerCase().includes(q) ||
        log.changes.some((ch) => ch.toLowerCase().includes(q));

      if (!matchesSearch) return false;

      // User Filter
      if (userFilter !== "All" && log.user_id !== userFilter) return false;

      // Record Type Filter
      if (typeFilter !== "All" && log.record_type !== typeFilter) return false;

      // Action Filter
      if (actionFilter !== "All" && log.action !== actionFilter) return false;

      // Date Filter
      if (dateFilter) {
        const logDate = log.created_at.split("T")[0];
        if (logDate !== dateFilter) return false;
      }

      return true;
    });
  }, [activityLogs, searchQuery, userFilter, typeFilter, actionFilter, dateFilter]);

  const getActionBadge = (action: ActivityAction) => {
    switch (action) {
      case "create":
        return {
          label: "CREATED",
          className: "bg-emerald-100 text-emerald-800 border-emerald-200",
        };
      case "status_change":
        return {
          label: "STATUS CHANGED",
          className: "bg-orange-100 text-orange-800 border-orange-200",
        };
      case "edit":
        return {
          label: "EDITED",
          className: "bg-blue-100 text-blue-800 border-blue-200",
        };
      case "delete":
        return {
          label: "DELETED",
          className: "bg-red-100 text-red-800 border-red-200",
        };
      default:
        return {
          label: "ACTIVITY",
          className: "bg-gray-100 text-gray-800 border-gray-200",
        };
    }
  };

  const getRecordTypeBadge = (type: RecordType) => {
    switch (type) {
      case "property":
        return "bg-orange-50 text-orange-700 border-orange-200";
      case "deal":
        return "bg-purple-50 text-purple-700 border-purple-200";
      case "client":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "expense":
        return "bg-red-50 text-red-700 border-red-200";
      case "user":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      default:
        return "bg-gray-50 text-gray-700 border-gray-200";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2">
            <span>Team Activity Log</span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700">
              {filteredLogs.length} events
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
            Immutable, field-level audit trail of every property, client, deal, and expense change
          </p>
        </div>

        {/* Security Notice Pill */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-orange-50 border border-orange-200 text-orange-800 text-xs font-bold self-start sm:self-auto">
          <Lock className="w-3.5 h-3.5 text-orange-600" />
          <span>Append-Only • Cannot be edited or deleted</span>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white rounded-3xl border border-orange-100 p-4 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search by user, record title, or field changes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-xs sm:text-sm outline-none transition-all"
            />
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
            {/* Filter by User */}
            <select
              value={userFilter}
              onChange={(e) => setUserFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-700 outline-none focus:border-orange-500"
            >
              <option value="All">All Team Members</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>

            {/* Filter by Record Type */}
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-700 outline-none focus:border-orange-500"
            >
              <option value="All">All Record Types</option>
              <option value="property">Properties</option>
              <option value="deal">Deals</option>
              <option value="client">Clients</option>
              <option value="expense">Expenses</option>
              <option value="user">Team Accounts</option>
            </select>

            {/* Filter by Action */}
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-700 outline-none focus:border-orange-500"
            >
              <option value="All">All Actions</option>
              <option value="create">Created</option>
              <option value="edit">Edited</option>
              <option value="status_change">Status Changes</option>
              <option value="delete">Deleted</option>
            </select>

            {/* Filter by Date */}
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-700 outline-none focus:border-orange-500"
            />

            {(userFilter !== "All" ||
              typeFilter !== "All" ||
              actionFilter !== "All" ||
              dateFilter ||
              searchQuery) && (
              <button
                onClick={() => {
                  setSearchQuery("");
                  setUserFilter("All");
                  setTypeFilter("All");
                  setActionFilter("All");
                  setDateFilter("");
                }}
                className="px-3 py-2 rounded-xl bg-orange-100 text-orange-700 text-xs font-bold hover:bg-orange-200 transition-colors"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Activity Log Entries Feed */}
      <div className="bg-white rounded-3xl border border-orange-100 shadow-xs overflow-hidden">
        {filteredLogs.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-12 h-12 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center mx-auto mb-3">
              <History className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-gray-900">No activity events found</h3>
            <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
              Try adjusting your search criteria or date filter.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-orange-50">
            {filteredLogs.map((log) => {
              const actionBadge = getActionBadge(log.action);
              const typeBadge = getRecordTypeBadge(log.record_type);

              return (
                <div
                  key={log.id}
                  className="p-4 sm:p-5 hover:bg-[#FFF7ED]/20 transition-colors space-y-2.5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {/* User Avatar & Name */}
                      <div className="flex items-center gap-1.5 font-bold text-gray-900 text-sm">
                        <div className="w-6 h-6 rounded-full bg-orange-500 text-white flex items-center justify-center text-[10px] font-black">
                          {log.user_name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </div>
                        <span>{log.user_name}</span>
                      </div>

                      {/* Action Badge */}
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-black tracking-wider border ${actionBadge.className}`}
                      >
                        {actionBadge.label}
                      </span>

                      {/* Record Type Badge */}
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${typeBadge}`}
                      >
                        {log.record_type}
                      </span>
                    </div>

                    {/* Timestamp */}
                    <div className="text-[11px] font-semibold text-gray-400 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{formatDateTime(log.created_at)}</span>
                    </div>
                  </div>

                  {/* Record Target Name */}
                  <div className="text-sm font-bold text-gray-900 pl-1">
                    Target: <span className="text-orange-600">{log.record_name}</span>
                  </div>

                  {/* Exact Field-level Changes */}
                  {log.changes && log.changes.length > 0 && (
                    <div className="p-3 rounded-2xl bg-neutral-50/80 border border-gray-100 text-xs text-gray-700 space-y-1 font-mono">
                      {log.changes.map((change, i) => (
                        <div key={i} className="flex items-start gap-2">
                          <span className="text-orange-500 font-bold">•</span>
                          <span className="break-all">{change}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
