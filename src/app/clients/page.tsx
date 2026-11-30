"use client";

import React, { useState, useMemo } from "react";
import {
  Users,
  Plus,
  Search,
  Phone,
  AlertCircle,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { Client } from "@/types";
import { formatNPR, formatDate, isOverdue } from "@/lib/formatters";
import { ClientModal } from "@/components/clients/ClientModal";
import { ClientProfileModal } from "@/components/clients/ClientProfileModal";

export default function ClientsPage() {
  const { clients, users, updateClient } = useApp();

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [userFilter, setUserFilter] = useState<string>("All");

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);

  // Statistics
  const totalClients = clients.length;
  const buyerCount = clients.filter((c) => c.type === "Buyer").length;
  const ownerCount = clients.filter((c) => c.type === "Owner").length;
  const overdueCount = clients.filter(
    (c) => c.next_follow_up && isOverdue(c.next_follow_up)
  ).length;

  // Filtered clients list
  const filteredClients = useMemo(() => {
    return clients.filter((c) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        (c.email && c.email.toLowerCase().includes(q)) ||
        (c.notes && c.notes.toLowerCase().includes(q));

      if (!matchesSearch) return false;
      if (typeFilter !== "All" && c.type !== typeFilter) return false;
      if (statusFilter === "overdue") {
        if (!c.next_follow_up || !isOverdue(c.next_follow_up)) return false;
      }
      if (userFilter !== "All" && c.assigned_to !== userFilter) return false;

      return true;
    });
  }, [clients, searchQuery, typeFilter, statusFilter, userFilter]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-[#0B0F19] tracking-tight flex items-center gap-2.5">
            <span>Clients & High-Net-Worth CRM</span>
            <span className="text-xs font-black px-3 py-1 rounded-full bg-[#0B0F19] text-orange-400 border border-slate-800">
              {filteredClients.length} of {totalClients} Registered
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Manage buyers, verified land owners, follow-up timelines, and lead assignments
          </p>
        </div>

        <button
          onClick={() => {
            setEditingClient(null);
            setIsAddModalOpen(true);
          }}
          className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-orange-500 via-orange-600 to-amber-600 text-white font-extrabold text-xs sm:text-sm shadow-md shadow-orange-500/25 active:scale-95 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Register Client</span>
        </button>
      </div>

      {/* Category Metric Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          onClick={() => {
            setTypeFilter("All");
            setStatusFilter("All");
          }}
          className={`p-4 rounded-3xl border text-left transition-all ${
            typeFilter === "All" && statusFilter === "All"
              ? "bg-[#0B0F19] text-white border-slate-800 shadow-xl"
              : "bg-white border-slate-200/90 hover:border-slate-300 shadow-xs"
          }`}
        >
          <div
            className={`text-[10px] font-black uppercase tracking-widest ${
              typeFilter === "All" && statusFilter === "All"
                ? "text-orange-400"
                : "text-slate-400"
            }`}
          >
            All Clients
          </div>
          <div className="text-2xl font-black mt-1">{totalClients}</div>
        </button>

        <button
          onClick={() => {
            setTypeFilter("Buyer");
            setStatusFilter("All");
          }}
          className={`p-4 rounded-3xl border text-left transition-all ${
            typeFilter === "Buyer" && statusFilter === "All"
              ? "bg-[#0B0F19] text-white border-slate-800 shadow-xl"
              : "bg-white border-slate-200/90 hover:border-slate-300 shadow-xs"
          }`}
        >
          <div
            className={`text-[10px] font-black uppercase tracking-widest ${
              typeFilter === "Buyer" && statusFilter === "All"
                ? "text-orange-400"
                : "text-orange-600"
            }`}
          >
            Qualified Buyers
          </div>
          <div className="text-2xl font-black mt-1">{buyerCount}</div>
        </button>

        <button
          onClick={() => {
            setTypeFilter("Owner");
            setStatusFilter("All");
          }}
          className={`p-4 rounded-3xl border text-left transition-all ${
            typeFilter === "Owner" && statusFilter === "All"
              ? "bg-[#0B0F19] text-white border-slate-800 shadow-xl"
              : "bg-white border-slate-200/90 hover:border-slate-300 shadow-xs"
          }`}
        >
          <div
            className={`text-[10px] font-black uppercase tracking-widest ${
              typeFilter === "Owner" && statusFilter === "All"
                ? "text-orange-400"
                : "text-purple-700"
            }`}
          >
            Asset Owners
          </div>
          <div className="text-2xl font-black mt-1">{ownerCount}</div>
        </button>

        <button
          onClick={() => setStatusFilter("overdue")}
          className={`p-4 rounded-3xl border text-left transition-all ${
            statusFilter === "overdue"
              ? "bg-red-900 text-white border-red-700 shadow-xl"
              : overdueCount > 0
              ? "bg-red-50 border-red-200 text-red-900 shadow-xs"
              : "bg-white border-slate-200/90"
          }`}
        >
          <div className="text-[10px] font-black uppercase tracking-widest flex items-center justify-between">
            <span>Overdue Follow-ups</span>
            {overdueCount > 0 && (
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
            )}
          </div>
          <div className="text-2xl font-black mt-1">{overdueCount}</div>
        </button>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-4 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search clients by name, phone, email, notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-xs sm:text-sm outline-none transition-all"
            />
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 outline-none focus:border-orange-500"
            >
              <option value="All">All Categories</option>
              <option value="Buyer">Buyers Only</option>
              <option value="Owner">Owners Only</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 outline-none focus:border-orange-500"
            >
              <option value="All">All Follow-ups</option>
              <option value="overdue">Overdue Alerts Only</option>
            </select>

            <select
              value={userFilter}
              onChange={(e) => setUserFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 outline-none focus:border-orange-500"
            >
              <option value="All">Assigned: All Members</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Overdue Reassurance Banner */}
      {statusFilter === "overdue" && (
        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-xs">
          <span>💡 <strong>Note:</strong> Clicking &quot;Clear Overdue&quot; clears the overdue alert while keeping the client permanently registered in your directory.</span>
          <button
            onClick={() => {
              setTypeFilter("All");
              setStatusFilter("All");
            }}
            className="text-orange-700 font-extrabold hover:underline shrink-0 text-xs text-left sm:text-right"
          >
            View All Registered Clients ({totalClients}) →
          </button>
        </div>
      )}

      {/* Client List */}
      {filteredClients.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center mx-auto mb-3">
            {statusFilter === "overdue" ? <CheckCircle2 className="w-6 h-6 text-emerald-600" /> : <Users className="w-6 h-6" />}
          </div>
          <h3 className="text-base font-bold text-slate-900">
            {statusFilter === "overdue" ? "All follow-ups are completed!" : "No clients matched"}
          </h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {statusFilter === "overdue"
              ? "No overdue reminders remaining. All your clients remain safely registered in the directory."
              : "Try adjusting your search criteria or register a new client profile."}
          </p>
          {statusFilter === "overdue" && (
            <button
              onClick={() => {
                setTypeFilter("All");
                setStatusFilter("All");
              }}
              className="mt-4 px-4 py-2 rounded-xl bg-[#0B0F19] text-white text-xs font-bold hover:bg-slate-800 transition-colors"
            >
              View All Registered Clients ({totalClients})
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredClients.map((client) => {
            const isClientOverdue =
              client.next_follow_up && isOverdue(client.next_follow_up);

            return (
              <div
                key={client.id}
                onClick={() => setSelectedClient(client)}
                className={`bg-white rounded-3xl border shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] hover:shadow-xl transition-all p-5 flex flex-col justify-between cursor-pointer group ${
                  isClientOverdue
                    ? "border-red-300 bg-red-50/15"
                    : "border-slate-200/90 hover:border-orange-400"
                }`}
              >
                <div>
                  {/* Card Header: Avatar & Category Badge */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-2xl bg-[#0B0F19] text-orange-400 border border-slate-800 flex items-center justify-center font-black text-sm shrink-0 shadow-md">
                        {client.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-extrabold text-slate-900 text-base truncate group-hover:text-orange-600 transition-colors">
                          {client.name}
                        </h3>
                        <div className="text-xs text-slate-400 font-medium">
                          Lead: <strong className="text-slate-700">{client.lead_source}</strong>
                        </div>
                      </div>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider shrink-0 ${
                        client.type === "Owner"
                          ? "bg-purple-100 text-purple-800 border border-purple-200"
                          : "bg-orange-100 text-orange-800 border border-orange-200"
                      }`}
                    >
                      {client.type}
                    </span>
                  </div>

                  {/* Contact Info */}
                  <div className="space-y-2 text-xs text-slate-600 py-3 border-y border-slate-100">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 font-semibold">Phone:</span>
                      <a
                        href={`tel:${client.phone}`}
                        onClick={(e) => e.stopPropagation()}
                        className="font-bold text-slate-900 hover:text-orange-600 flex items-center gap-1.5"
                      >
                        <Phone className="w-3.5 h-3.5 text-orange-500" />
                        <span>{client.phone}</span>
                      </a>
                    </div>

                    {client.type === "Buyer" && client.budget && (
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 font-semibold">Stated Budget:</span>
                        <span className="font-black text-orange-600">
                          {formatNPR(client.budget)}
                        </span>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 font-semibold">Assigned Member:</span>
                      <span className="font-bold text-slate-800">
                        {client.assigned_to_name || "Unassigned"}
                      </span>
                    </div>
                  </div>

                  {/* Follow-up Indicator */}
                  <div
                    className={`mt-3.5 p-3 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-bold ${
                      isClientOverdue
                        ? "bg-red-50 border border-red-200 text-red-950 shadow-xs"
                        : "bg-slate-50 text-slate-800 border border-slate-200/70"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      {isClientOverdue ? (
                        <AlertCircle className="w-4 h-4 text-red-600 shrink-0 animate-pulse" />
                      ) : (
                        <Clock className="w-4 h-4 text-orange-500 shrink-0" />
                      )}
                      <span className="truncate">
                        {client.next_follow_up
                          ? `Follow-up: ${formatDate(client.next_follow_up)}`
                          : "No follow-up set"}
                      </span>

                      {isClientOverdue && (
                        <span className="text-[9px] uppercase font-black px-1.5 py-0.2 rounded-full bg-red-600 text-white shrink-0">
                          OVERDUE
                        </span>
                      )}
                    </div>

                    {/* Quick Resolve / Remove from Overdue Button (Keeps client in registered directory) */}
                    {client.next_follow_up && (
                      <div className="flex items-center gap-1 self-end sm:self-auto" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={async (e) => {
                            e.stopPropagation();
                            await updateClient(client.id, { next_follow_up: undefined });
                          }}
                          className={`px-2.5 py-1 rounded-xl text-[10px] font-black transition-all flex items-center gap-1 shadow-xs active:scale-95 ${
                            isClientOverdue
                              ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                              : "bg-white hover:bg-slate-100 text-slate-700 border border-slate-200"
                          }`}
                          title="Marks follow-up completed. Removes from overdue while client remains registered in CRM."
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Clear Overdue</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer */}
                <div className="mt-4 pt-3 border-t border-slate-100 text-[10px] text-slate-400 flex items-center justify-between">
                  <span>Added by {client.created_by_name?.split(" ")[0] || "Team"}</span>
                  <span>{formatDate(client.created_at)}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modals */}
      <ClientModal
        key={editingClient?.id ?? "new"}
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingClient(null);
        }}
        clientToEdit={editingClient}
      />

      <ClientProfileModal
        client={selectedClient}
        onClose={() => setSelectedClient(null)}
        onEdit={(client) => {
          setSelectedClient(null);
          setEditingClient(client);
          setIsAddModalOpen(true);
        }}
      />
    </div>
  );
}
