"use client";

import React, { useState, useMemo } from "react";
import {
  Users,
  Plus,
  Search,
  Filter,
  Phone,
  Mail,
  AlertCircle,
  Calendar,
  Building2,
  Clock,
  UserCheck,
  Sparkles,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { Client, ClientType } from "@/types";
import { formatNPR, formatDate, isOverdue } from "@/lib/formatters";
import { ClientModal } from "@/components/clients/ClientModal";
import { ClientProfileModal } from "@/components/clients/ClientProfileModal";

export default function ClientsPage() {
  const { clients, users } = useApp();

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<string>("All"); // 'All' | 'overdue' | 'with-date'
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
      // Search
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        (c.email && c.email.toLowerCase().includes(q)) ||
        (c.notes && c.notes.toLowerCase().includes(q));

      if (!matchesSearch) return false;

      // Type
      if (typeFilter !== "All" && c.type !== typeFilter) return false;

      // Follow-up status
      if (statusFilter === "overdue") {
        if (!c.next_follow_up || !isOverdue(c.next_follow_up)) return false;
      }

      // Assigned team member
      if (userFilter !== "All" && c.assigned_to !== userFilter) return false;

      return true;
    });
  }, [clients, searchQuery, typeFilter, statusFilter, userFilter]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2">
            <span>Clients & Leads Directory</span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700">
              {filteredClients.length} of {totalClients}
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
            Manage buyers, property owners, follow-ups, and assigned team members
          </p>
        </div>

        <button
          onClick={() => {
            setEditingClient(null);
            setIsAddModalOpen(true);
          }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs sm:text-sm shadow-md shadow-orange-500/20 active:scale-95 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Register Client</span>
        </button>
      </div>

      {/* Quick Category Metric Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          onClick={() => {
            setTypeFilter("All");
            setStatusFilter("All");
          }}
          className={`p-3.5 rounded-2xl border text-left transition-all ${
            typeFilter === "All" && statusFilter === "All"
              ? "bg-[#FFF7ED] border-orange-300 shadow-xs"
              : "bg-white border-orange-100 hover:border-orange-200"
          }`}
        >
          <div className="text-xs font-bold text-gray-500">All Clients</div>
          <div className="text-xl font-black text-gray-900 mt-0.5">{totalClients}</div>
        </button>

        <button
          onClick={() => {
            setTypeFilter("Buyer");
            setStatusFilter("All");
          }}
          className={`p-3.5 rounded-2xl border text-left transition-all ${
            typeFilter === "Buyer" && statusFilter === "All"
              ? "bg-[#FFF7ED] border-orange-300 shadow-xs"
              : "bg-white border-orange-100 hover:border-orange-200"
          }`}
        >
          <div className="text-xs font-bold text-orange-700">Buyers</div>
          <div className="text-xl font-black text-orange-600 mt-0.5">{buyerCount}</div>
        </button>

        <button
          onClick={() => {
            setTypeFilter("Owner");
            setStatusFilter("All");
          }}
          className={`p-3.5 rounded-2xl border text-left transition-all ${
            typeFilter === "Owner" && statusFilter === "All"
              ? "bg-[#FFF7ED] border-orange-300 shadow-xs"
              : "bg-white border-orange-100 hover:border-orange-200"
          }`}
        >
          <div className="text-xs font-bold text-purple-700">Property Owners</div>
          <div className="text-xl font-black text-purple-800 mt-0.5">{ownerCount}</div>
        </button>

        <button
          onClick={() => setStatusFilter("overdue")}
          className={`p-3.5 rounded-2xl border text-left transition-all ${
            statusFilter === "overdue"
              ? "bg-red-100/70 border-red-300 shadow-xs"
              : overdueCount > 0
              ? "bg-red-50/60 border-red-200 hover:bg-red-50"
              : "bg-white border-orange-100"
          }`}
        >
          <div className="text-xs font-bold text-red-700 flex items-center justify-between">
            <span>Overdue Follow-ups</span>
            {overdueCount > 0 && (
              <span className="w-2 h-2 rounded-full bg-red-600 animate-ping" />
            )}
          </div>
          <div className="text-xl font-black text-red-600 mt-0.5">{overdueCount}</div>
        </button>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white rounded-2xl border border-orange-100 p-4 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, phone, email, notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-xs sm:text-sm outline-none transition-all"
            />
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-700 outline-none focus:border-orange-500"
            >
              <option value="All">All Categories</option>
              <option value="Buyer">Buyers Only</option>
              <option value="Owner">Owners Only</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-700 outline-none focus:border-orange-500"
            >
              <option value="All">All Follow-ups</option>
              <option value="overdue">Overdue Only (Red)</option>
            </select>

            <select
              value={userFilter}
              onChange={(e) => setUserFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-700 outline-none focus:border-orange-500"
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

      {/* Client List (Cards on Mobile, Responsive Grid / Cards) */}
      {filteredClients.length === 0 ? (
        <div className="bg-white rounded-3xl border border-orange-100 p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center mx-auto mb-3">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-gray-900">No clients matched</h3>
          <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
            Try adjusting your search criteria or register a new client into the directory.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredClients.map((client) => {
            const isClientOverdue =
              client.next_follow_up && isOverdue(client.next_follow_up);

            return (
              <div
                key={client.id}
                onClick={() => setSelectedClient(client)}
                className={`bg-white rounded-3xl border shadow-xs hover:shadow-md transition-all p-5 flex flex-col justify-between cursor-pointer group ${
                  isClientOverdue
                    ? "border-red-200 hover:border-red-400 bg-red-50/15"
                    : "border-orange-100 hover:border-orange-300"
                }`}
              >
                <div>
                  {/* Card Header: Avatar & Category Badge */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-xs">
                        {client.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-gray-900 text-base truncate group-hover:text-orange-600 transition-colors">
                          {client.name}
                        </h3>
                        <div className="text-xs text-gray-500">
                          Lead: <span className="font-medium text-gray-700">{client.lead_source}</span>
                        </div>
                      </div>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shrink-0 ${
                        client.type === "Owner"
                          ? "bg-purple-100 text-purple-800"
                          : "bg-orange-100 text-orange-800"
                      }`}
                    >
                      {client.type}
                    </span>
                  </div>

                  {/* Contact Info */}
                  <div className="space-y-1.5 text-xs text-gray-600 py-2 border-y border-orange-50">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400 font-medium">Phone:</span>
                      <a
                        href={`tel:${client.phone}`}
                        onClick={(e) => e.stopPropagation()}
                        className="font-bold text-gray-900 hover:text-orange-600 flex items-center gap-1"
                      >
                        <Phone className="w-3 h-3 text-orange-500" />
                        <span>{client.phone}</span>
                      </a>
                    </div>

                    {client.type === "Buyer" && client.budget && (
                      <div className="flex items-center justify-between">
                        <span className="text-gray-400 font-medium">Budget:</span>
                        <span className="font-black text-orange-600">
                          {formatNPR(client.budget)}
                        </span>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <span className="text-gray-400 font-medium">Assigned To:</span>
                      <span className="font-semibold text-gray-800">
                        {client.assigned_to_name || "Unassigned"}
                      </span>
                    </div>
                  </div>

                  {/* Follow-up Indicator */}
                  <div
                    className={`mt-3 p-2.5 rounded-xl flex items-center justify-between text-xs font-semibold ${
                      isClientOverdue
                        ? "bg-red-100/80 text-red-900 border border-red-200"
                        : "bg-[#FFF7ED] text-orange-800 border border-orange-100"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      {isClientOverdue ? (
                        <AlertCircle className="w-4 h-4 text-red-600 shrink-0 animate-pulse" />
                      ) : (
                        <Clock className="w-4 h-4 text-orange-600 shrink-0" />
                      )}
                      <span className="truncate">
                        {client.next_follow_up
                          ? `Follow-up: ${formatDate(client.next_follow_up)}`
                          : "No follow-up set"}
                      </span>
                    </div>

                    {isClientOverdue && (
                      <span className="text-[10px] uppercase font-black px-1.5 py-0.5 rounded bg-red-600 text-white shrink-0">
                        OVERDUE
                      </span>
                    )}
                  </div>
                </div>

                {/* Audit Trail Footer */}
                <div className="mt-3 pt-3 border-t border-orange-50 text-[10px] text-gray-400 flex items-center justify-between">
                  <span>Added by {client.created_by_name?.split(" ")[0] || "Team"}</span>
                  <span>{formatDate(client.created_at)}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Client Modal */}
      <ClientModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingClient(null);
        }}
        clientToEdit={editingClient}
      />

      {/* Profile Detail Modal */}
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
