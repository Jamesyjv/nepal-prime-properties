"use client";

import React from "react";
import {
  X,
  Phone,
  Mail,
  Building2,
  Handshake,
  Edit2,
  Trash2,
  Clock,
  CheckCircle2,
  CalendarPlus,
} from "lucide-react";
import { Client } from "@/types";
import { useApp } from "@/context/AppContext";
import { formatNPR, formatDate, formatDateTime, isOverdue, getTodayDateString } from "@/lib/formatters";

interface ClientProfileModalProps {
  client: Client | null;
  onClose: () => void;
  onEdit: (client: Client) => void;
}

export function ClientProfileModal({
  client,
  onClose,
  onEdit,
}: ClientProfileModalProps) {
  const { properties, deals, deleteClient, updateClient } = useApp();

  if (!client) return null;

  // Linked properties:
  // For owners: properties owned by this client
  const linkedProperties = properties.filter((p) => p.owner_id === client.id);

  // Linked deals:
  // Deals where this client is the buyer OR deals involving this client's properties
  const clientDeals = deals.filter(
    (d) =>
      d.buyer_id === client.id ||
      linkedProperties.some((p) => p.id === d.property_id)
  );

  const overdue = client.next_follow_up && isOverdue(client.next_follow_up);

  const handleMarkFollowedUp = async () => {
    await updateClient(client.id, { next_follow_up: undefined });
  };

  const handleReschedule = async (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    const newDate = d.toISOString().split("T")[0];
    await updateClient(client.id, { next_follow_up: newDate });
  };

  const handleDelete = async () => {
    if (
      confirm(
        `⚠️ Are you sure you want to permanently delete "${client.name}" from your entire CRM directory?\n\nNOTE: If you only want to clear their overdue follow-up reminder, click Cancel and use "Mark Followed Up" instead.`
      )
    ) {
      await deleteClient(client.id);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-orange-100 overflow-hidden my-6 animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-orange-100 bg-[#FFF7ED]/50 sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-orange-500 text-white flex items-center justify-center font-bold text-lg shadow-sm">
              {client.name
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-gray-900">{client.name}</h2>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                    client.type === "Owner"
                      ? "bg-purple-100 text-purple-800"
                      : "bg-orange-100 text-orange-800"
                  }`}
                >
                  {client.type}
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                Lead Source: <span className="font-semibold text-gray-700">{client.lead_source}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onClose();
                onEdit(client);
              }}
              className="p-2 rounded-xl text-gray-600 hover:text-orange-600 hover:bg-orange-50 transition-colors"
              title="Edit client"
            >
              <Edit2 className="w-5 h-5" />
            </button>
            <button
              onClick={handleDelete}
              className="p-2 rounded-xl text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
              title="Delete client"
            >
              <Trash2 className="w-5 h-5" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {/* Quick Contact & Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <a
              href={`tel:${client.phone}`}
              className="flex items-center justify-center gap-2 p-3 rounded-2xl bg-orange-500 text-white font-bold text-sm hover:bg-orange-600 transition-colors shadow-xs active:scale-95"
            >
              <Phone className="w-4 h-4" />
              <span>Call: {client.phone}</span>
            </a>

            {client.email ? (
              <a
                href={`mailto:${client.email}`}
                className="flex items-center justify-center gap-2 p-3 rounded-2xl bg-orange-50 text-orange-700 border border-orange-200 font-bold text-sm hover:bg-orange-100 transition-colors active:scale-95"
              >
                <Mail className="w-4 h-4" />
                <span>Email Client</span>
              </a>
            ) : (
              <div className="flex items-center justify-center p-3 rounded-2xl bg-gray-50 text-gray-400 text-xs font-medium">
                No email provided
              </div>
            )}
          </div>

          {/* Alternate Contact Details */}
          {(client.secondary_phone || client.whatsapp_number || client.alternate_contact_name) && (
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-2">
              <span className="font-black text-slate-800 uppercase tracking-wider text-[10px] block">
                Additional Phone Numbers & Relations
              </span>
              <div className="flex flex-wrap gap-2">
                {client.secondary_phone && (
                  <a
                    href={`tel:${client.secondary_phone}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-800 font-bold hover:border-orange-400 transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-orange-600" />
                    <span>Alt: {client.secondary_phone}</span>
                  </a>
                )}
                {client.whatsapp_number && (
                  <a
                    href={`https://wa.me/977${client.whatsapp_number.replace(/^0|^977/, "").replace(/[^0-9]/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold hover:bg-emerald-100 transition-colors"
                  >
                    <span>💬 WhatsApp: {client.whatsapp_number}</span>
                  </a>
                )}
                {client.alternate_contact_name && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 font-semibold">
                    <span>Contact: {client.alternate_contact_name}</span>
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Follow-up & Team Assignment Banner */}
          <div
            className={`p-4 rounded-2xl border flex flex-col gap-3 ${
              overdue
                ? "bg-red-50/80 border-red-200 text-red-950"
                : "bg-[#FFF7ED]/50 border-orange-100 text-gray-800"
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider block">
                  Next Scheduled Follow-up
                </span>
                <div className="font-extrabold text-base mt-0.5 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-orange-600 shrink-0" />
                  <span>
                    {client.next_follow_up
                      ? formatDate(client.next_follow_up)
                      : "No follow-up scheduled"}
                  </span>
                  {overdue && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-red-600 text-white font-black animate-pulse">
                      OVERDUE
                    </span>
                  )}
                </div>
              </div>

              <div>
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
                  Assigned Team Member
                </span>
                <div className="font-bold text-gray-900 text-sm mt-0.5">
                  {client.assigned_to_name || "Unassigned"}
                </div>
              </div>
            </div>

            {/* Follow-up Quick Action Controls */}
            <div className="pt-2 border-t border-slate-200/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <p className="text-[11px] text-slate-500">
                {client.next_follow_up
                  ? `💡 Marking followed up clears overdue alerts while keeping ${client.name} permanently registered.`
                  : `📅 Schedule a forward follow-up reminder for ${client.name}:`}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {client.next_follow_up && (
                  <button
                    type="button"
                    onClick={handleMarkFollowedUp}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors shadow-xs active:scale-95"
                    title="Clear overdue status while retaining client in directory"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Clear Reminder</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleReschedule(3)}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 font-bold text-xs transition-colors"
                  title="Reschedule to 3 days from today"
                >
                  <CalendarPlus className="w-3 h-3 text-orange-600" />
                  <span>+3 Days</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleReschedule(7)}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 font-bold text-xs transition-colors"
                  title="Reschedule to 1 week from today"
                >
                  <CalendarPlus className="w-3 h-3 text-orange-600" />
                  <span>+1 Week</span>
                </button>
                <div className="flex items-center gap-1">
                  <input
                    type="date"
                    min={getTodayDateString()}
                    value={
                      client.next_follow_up && client.next_follow_up >= getTodayDateString()
                        ? client.next_follow_up
                        : ""
                    }
                    onChange={async (e) => {
                      const val = e.target.value;
                      const todayStr = getTodayDateString();
                      if (val && val >= todayStr) {
                        await updateClient(client.id, { next_follow_up: val });
                      }
                    }}
                    className="px-2 py-1 rounded-xl bg-white border border-slate-300 text-slate-800 font-bold text-xs outline-none focus:border-orange-500"
                    title="Select a specific forward date (past dates disabled)"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Budget if Buyer */}
          {client.type === "Buyer" && (
            <div className="p-4 rounded-2xl bg-white border border-orange-100 shadow-xs">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
                Stated Buyer Budget
              </span>
              <div className="text-2xl font-black text-orange-600 mt-1">
                {formatNPR(client.budget)}
              </div>
            </div>
          )}

          {/* Notes */}
          {client.notes && (
            <div className="p-4 rounded-2xl bg-white border border-gray-200/70">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">
                Client Notes & Requirements
              </span>
              <p className="text-sm text-gray-700 whitespace-pre-line">
                {client.notes}
              </p>
            </div>
          )}

          {/* Linked Properties (for Owners) */}
          <div>
            <h3 className="text-xs font-bold text-orange-600 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Building2 className="w-4 h-4" />
              <span>Linked Listed Properties ({linkedProperties.length})</span>
            </h3>

            {linkedProperties.length === 0 ? (
              <p className="text-xs text-gray-400 italic p-3 bg-neutral-50 rounded-xl">
                No active properties listed under this owner.
              </p>
            ) : (
              <div className="space-y-2">
                {linkedProperties.map((p) => (
                  <div
                    key={p.id}
                    className="p-3.5 rounded-xl border border-orange-100 bg-white hover:border-orange-300 transition-colors flex items-center justify-between"
                  >
                    <div>
                      <div className="text-sm font-bold text-gray-900">{p.title}</div>
                      <div className="text-xs text-gray-500">
                        {p.type} • {p.municipality}, Ward {p.ward} • Kitta {p.kitta_number}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-black text-orange-600">
                        {formatNPR(p.asking_price)}
                      </div>
                      <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-gray-100 text-gray-700">
                        {p.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Deal History */}
          <div>
            <h3 className="text-xs font-bold text-orange-600 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Handshake className="w-4 h-4" />
              <span>Deal History & Pipeline ({clientDeals.length})</span>
            </h3>

            {clientDeals.length === 0 ? (
              <p className="text-xs text-gray-400 italic p-3 bg-neutral-50 rounded-xl">
                No deals currently associated with this client.
              </p>
            ) : (
              <div className="space-y-2">
                {clientDeals.map((d) => (
                  <div
                    key={d.id}
                    className="p-3.5 rounded-xl border border-orange-100 bg-white hover:border-orange-300 transition-colors flex items-center justify-between"
                  >
                    <div>
                      <div className="text-sm font-bold text-gray-900">
                        {d.property_title}
                      </div>
                      <div className="text-xs text-gray-500">
                        Agreed Price: {formatNPR(d.agreed_price)}
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-orange-100 text-orange-800">
                        {d.stage}
                      </span>
                      <div className="text-[11px] font-bold text-gray-700 mt-0.5">
                        Comm: {formatNPR(d.commission_amount)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Audit Trail */}
          <div className="pt-4 border-t border-orange-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-gray-500">
            <span>
              Added by{" "}
              <strong className="text-gray-700">
                {client.created_by_name || "Team Member"}
              </strong>{" "}
              on {formatDate(client.created_at)}
            </span>
            <span>
              Last edited by{" "}
              <strong className="text-gray-700">
                {client.updated_by_name || "Team Member"}
              </strong>{" "}
              on {formatDateTime(client.updated_at)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
