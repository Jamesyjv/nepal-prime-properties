"use client";

import React, { useState, useEffect } from "react";
import { X, User, Phone, Mail, DollarSign, Calendar, Tag, ShieldCheck } from "lucide-react";
import { Client, ClientType, LeadSource } from "@/types";
import { useApp } from "@/context/AppContext";
import { formatNPR } from "@/lib/formatters";

interface ClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  clientToEdit?: Client | null;
}

export function ClientModal({ isOpen, onClose, clientToEdit }: ClientModalProps) {
  const { users, addClient, updateClient, currentUser } = useApp();
  const isEditing = Boolean(clientToEdit);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [type, setType] = useState<ClientType>("Buyer");
  const [budget, setBudget] = useState<number>(0);
  const [leadSource, setLeadSource] = useState<LeadSource>("Walk-in");
  const [assignedTo, setAssignedTo] = useState("");
  const [nextFollowUp, setNextFollowUp] = useState("");
  const [notes, setNotes] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (clientToEdit) {
      setName(clientToEdit.name);
      setPhone(clientToEdit.phone);
      setEmail(clientToEdit.email || "");
      setType(clientToEdit.type);
      setBudget(clientToEdit.budget || 0);
      setLeadSource(clientToEdit.lead_source);
      setAssignedTo(clientToEdit.assigned_to || (currentUser?.id || ""));
      setNextFollowUp(clientToEdit.next_follow_up || "");
      setNotes(clientToEdit.notes || "");
    } else {
      setName("");
      setPhone("");
      setEmail("");
      setType("Buyer");
      setBudget(20000000);
      setLeadSource("Walk-in");
      setAssignedTo(currentUser?.id || (users[0]?.id || ""));
      // Default follow up 3 days from now
      const defaultDate = new Date();
      defaultDate.setDate(defaultDate.getDate() + 3);
      setNextFollowUp(defaultDate.toISOString().split("T")[0]);
      setNotes("");
    }
  }, [clientToEdit, isOpen, currentUser, users]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Please provide client name.");
      return;
    }
    if (!phone.trim()) {
      setError("Please provide client phone number.");
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        type,
        budget: type === "Buyer" ? Number(budget) : undefined,
        lead_source: leadSource,
        assigned_to: assignedTo,
        next_follow_up: nextFollowUp || undefined,
        notes: notes.trim(),
      };

      if (isEditing && clientToEdit) {
        await updateClient(clientToEdit.id, payload);
      } else {
        await addClient(payload);
      }

      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to save client");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-xl rounded-3xl shadow-2xl border border-orange-100 overflow-hidden my-6 animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-orange-100 bg-[#FFF7ED]/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-orange-500 text-white flex items-center justify-center shadow-sm">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                {isEditing ? "Edit Client Profile" : "Register New Client"}
              </h2>
              <p className="text-xs text-gray-500">
                Buyers and Property Owners Directory
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
              {error}
            </div>
          )}

          {/* Type Selector (Owner vs Buyer) */}
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1.5">
              Client Category *
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setType("Buyer")}
                className={`py-3 px-4 rounded-xl border-2 text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                  type === "Buyer"
                    ? "border-orange-500 bg-[#FFF7ED] text-orange-600 shadow-xs"
                    : "border-gray-200 text-gray-600 hover:bg-gray-50"
                }`}
              >
                <span>Buyer (खरिदकर्ता)</span>
              </button>
              <button
                type="button"
                onClick={() => setType("Owner")}
                className={`py-3 px-4 rounded-xl border-2 text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                  type === "Owner"
                    ? "border-orange-500 bg-[#FFF7ED] text-orange-600 shadow-xs"
                    : "border-gray-200 text-gray-600 hover:bg-gray-50"
                }`}
              >
                <span>Owner (घर/जग्गा धनी)</span>
              </button>
            </div>
          </div>

          {/* Name & Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Ramesh Adhikari"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-sm outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Phone Number (Nepal Mobile) *
              </label>
              <input
                type="tel"
                required
                placeholder="e.g. 9851023456"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-sm outline-none transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                placeholder="e.g. ramesh@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-sm outline-none transition-all"
              />
            </div>

            {/* Budget (Buyers Only) */}
            {type === "Buyer" ? (
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Budget in NPR *
                </label>
                <input
                  type="number"
                  min="0"
                  step="500000"
                  placeholder="e.g. 25000000"
                  value={budget || ""}
                  onChange={(e) => setBudget(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-sm font-semibold outline-none transition-all"
                />
                {budget > 0 && (
                  <p className="text-[11px] text-orange-600 font-semibold mt-1">
                    {formatNPR(budget)}
                  </p>
                )}
              </div>
            ) : (
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Lead Source
                </label>
                <select
                  value={leadSource}
                  onChange={(e) => setLeadSource(e.target.value as LeadSource)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-medium outline-none focus:border-orange-500"
                >
                  <option value="Facebook">Facebook / Social</option>
                  <option value="Referral">Referral</option>
                  <option value="Walk-in">Walk-in</option>
                  <option value="Broker">Broker / Channel Partner</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {type === "Buyer" && (
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Lead Source
                </label>
                <select
                  value={leadSource}
                  onChange={(e) => setLeadSource(e.target.value as LeadSource)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-medium outline-none focus:border-orange-500"
                >
                  <option value="Facebook">Facebook / Social</option>
                  <option value="Referral">Referral</option>
                  <option value="Walk-in">Walk-in</option>
                  <option value="Broker">Broker / Channel Partner</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Assigned Team Member
              </label>
              <select
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-medium outline-none focus:border-orange-500"
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.role})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Next Follow-up Date
              </label>
              <input
                type="date"
                value={nextFollowUp}
                onChange={(e) => setNextFollowUp(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-sm outline-none transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Client Notes & Requirements
            </label>
            <textarea
              rows={3}
              placeholder="e.g. Looking for peaceful south-facing plot in Lalitpur, pre-approved home loan..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-sm outline-none transition-all resize-none"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-orange-100">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-gray-200 text-gray-700 font-bold text-sm hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm shadow-md shadow-orange-500/20 active:scale-95 transition-all disabled:opacity-50"
            >
              {isSubmitting
                ? "Saving..."
                : isEditing
                ? "Save Changes"
                : "Register Client"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
