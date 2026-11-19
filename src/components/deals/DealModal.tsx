"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Handshake,
  DollarSign,
  Building2,
  User,
  FileCheck2,
  Percent,
  CheckSquare,
  Users,
} from "lucide-react";
import { Deal, DealStage, DealChecklist, CommissionSplit } from "@/types";
import { useApp } from "@/context/AppContext";
import { formatNPR } from "@/lib/formatters";

interface DealModalProps {
  isOpen: boolean;
  onClose: () => void;
  dealToEdit?: Deal | null;
  onRequireClosedConfirm?: (deal: Deal) => void;
}

export function DealModal({
  isOpen,
  onClose,
  dealToEdit,
  onRequireClosedConfirm,
}: DealModalProps) {
  const { properties, clients, users, addDeal, updateDeal, currentUser } = useApp();
  const isEditing = Boolean(dealToEdit);

  // Form State
  const [propertyId, setPropertyId] = useState("");
  const [buyerId, setBuyerId] = useState("");
  const [stage, setStage] = useState<DealStage>("Inquiry");
  const [agreedPrice, setAgreedPrice] = useState<number>(0);
  const [tokenAmount, setTokenAmount] = useState<number>(0);
  const [commissionPercent, setCommissionPercent] = useState<number>(2.0);
  const [commissionAmount, setCommissionAmount] = useState<number>(0);
  const [closingMemberId, setClosingMemberId] = useState("");
  const [notes, setNotes] = useState("");

  // Checklist
  const [checklist, setChecklist] = useState<DealChecklist>({
    lalpurja_copy: false,
    citizenship_copy: false,
    tax_clearance: false,
    trace_map: false,
    agreement: false,
  });

  // Commission splits state
  const [splits, setSplits] = useState<{ [memberId: string]: number }>({});

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Auto-calculate commission amount whenever agreedPrice or commissionPercent changes
  useEffect(() => {
    const calc = Math.round(((agreedPrice || 0) * (commissionPercent || 0)) / 100);
    setCommissionAmount(calc);
  }, [agreedPrice, commissionPercent]);

  // Load existing deal or set defaults
  useEffect(() => {
    if (dealToEdit) {
      setPropertyId(dealToEdit.property_id);
      setBuyerId(dealToEdit.buyer_id);
      setStage(dealToEdit.stage);
      setAgreedPrice(dealToEdit.agreed_price);
      setTokenAmount(dealToEdit.token_amount || 0);
      setCommissionPercent(dealToEdit.commission_percent || 2.0);
      setCommissionAmount(dealToEdit.commission_amount || 0);
      setClosingMemberId(dealToEdit.closing_member_id || (currentUser?.id || ""));
      setChecklist(
        dealToEdit.checklist || {
          lalpurja_copy: false,
          citizenship_copy: false,
          tax_clearance: false,
          trace_map: false,
          agreement: false,
        }
      );
      setNotes(dealToEdit.notes || "");

      // Load splits
      const splitMap: { [key: string]: number } = {};
      if (dealToEdit.commission_splits && dealToEdit.commission_splits.length > 0) {
        dealToEdit.commission_splits.forEach((s) => {
          splitMap[s.member_id] = s.percentage;
        });
      }
      setSplits(splitMap);
    } else {
      // Defaults
      const firstAvailableProp = properties.find((p) => p.status !== "Sold");
      const firstBuyer = clients.find((c) => c.type === "Buyer");

      setPropertyId(firstAvailableProp?.id || "");
      setBuyerId(firstBuyer?.id || "");
      setStage("Inquiry");
      const defaultPrice = firstAvailableProp ? firstAvailableProp.asking_price : 10000000;
      setAgreedPrice(defaultPrice);
      setTokenAmount(0);
      setCommissionPercent(2.0);
      setClosingMemberId(currentUser?.id || (users[0]?.id || ""));
      setChecklist({
        lalpurja_copy: false,
        citizenship_copy: false,
        tax_clearance: false,
        trace_map: false,
        agreement: false,
      });
      setNotes("");

      // Default splits: 100% to active closing member
      const initialMap: { [key: string]: number } = {};
      const activeId = currentUser?.id || users[0]?.id;
      if (activeId) initialMap[activeId] = 100;
      setSplits(initialMap);
    }
  }, [dealToEdit, isOpen, properties, clients, users, currentUser]);

  // When selected property changes, set agreedPrice to its asking price
  const handlePropertyChange = (newPropId: string) => {
    setPropertyId(newPropId);
    const prop = properties.find((p) => p.id === newPropId);
    if (prop && (!agreedPrice || agreedPrice === 0)) {
      setAgreedPrice(prop.asking_price);
    }
  };

  const handleSplitChange = (memberId: string, percentage: number) => {
    setSplits((prev) => ({
      ...prev,
      [memberId]: percentage,
    }));
  };

  const handleChecklistToggle = (key: keyof DealChecklist) => {
    setChecklist((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!propertyId) {
      setError("Please select a property for this deal.");
      return;
    }
    if (!buyerId) {
      setError("Please select a buyer client.");
      return;
    }
    if (!agreedPrice || agreedPrice <= 0) {
      setError("Please enter a valid agreed price in NPR.");
      return;
    }

    // Build splits array
    const commissionSplitsArray: CommissionSplit[] = users
      .filter((u) => (splits[u.id] || 0) > 0)
      .map((u) => {
        const pct = splits[u.id] || 0;
        return {
          member_id: u.id,
          member_name: u.name,
          percentage: pct,
          amount: Math.round((commissionAmount * pct) / 100),
        };
      });

    // RULE: If moving to Closed, ask confirmation if not already confirmed!
    if (stage === "Closed" && (!dealToEdit || dealToEdit.stage !== "Closed")) {
      const pendingDealObject: Deal = {
        id: dealToEdit?.id || `deal-${Date.now()}`,
        property_id: propertyId,
        property_title: properties.find((p) => p.id === propertyId)?.title,
        buyer_id: buyerId,
        buyer_name: clients.find((c) => c.id === buyerId)?.name,
        stage: "Closed",
        agreed_price: agreedPrice,
        token_amount: tokenAmount,
        commission_percent: commissionPercent,
        commission_amount: commissionAmount,
        commission_splits: commissionSplitsArray,
        closing_member_id: closingMemberId,
        checklist,
        notes,
        created_by: dealToEdit?.created_by || (currentUser?.id || "user-1"),
        updated_by: currentUser?.id || "user-1",
        created_at: dealToEdit?.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      if (onRequireClosedConfirm) {
        onRequireClosedConfirm(pendingDealObject);
        onClose();
        return;
      }
    }

    setIsSubmitting(true);

    try {
      const payload = {
        property_id: propertyId,
        buyer_id: buyerId,
        stage,
        agreed_price: Number(agreedPrice),
        token_amount: Number(tokenAmount) || 0,
        commission_percent: Number(commissionPercent) || 2.0,
        commission_amount: Number(commissionAmount) || 0,
        commission_splits: commissionSplitsArray,
        closing_member_id: closingMemberId,
        checklist,
        notes: notes.trim(),
      };

      if (isEditing && dealToEdit) {
        await updateDeal(dealToEdit.id, payload);
      } else {
        await addDeal(payload);
      }

      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to save deal");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const buyers = clients.filter((c) => c.type === "Buyer");

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-orange-100 overflow-hidden my-6 animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-orange-100 bg-[#FFF7ED]/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-orange-500 text-white flex items-center justify-center shadow-sm">
              <Handshake className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                {isEditing ? "Edit Deal Pipeline" : "Create New Deal"}
              </h2>
              <p className="text-xs text-gray-500">
                Property & Buyer match, commission splits & checklist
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
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
              {error}
            </div>
          )}

          {/* 1. Property and Buyer Association */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-orange-600 uppercase tracking-wider">
              1. Property & Buyer Match
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Select Property *
                </label>
                <select
                  required
                  value={propertyId}
                  onChange={(e) => handlePropertyChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-xs sm:text-sm font-semibold outline-none focus:border-orange-500 truncate"
                >
                  <option value="">Select listed property...</option>
                  {properties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({p.status}) — {formatNPR(p.asking_price)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Select Buyer *
                </label>
                <select
                  required
                  value={buyerId}
                  onChange={(e) => setBuyerId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-xs sm:text-sm font-semibold outline-none focus:border-orange-500 truncate"
                >
                  <option value="">Select registered buyer...</option>
                  {buyers.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} — Budget: {b.budget ? formatNPR(b.budget) : "Open"}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* 2. Pipeline Stage */}
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Current Pipeline Stage *
            </label>
            <select
              value={stage}
              onChange={(e) => setStage(e.target.value as DealStage)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-orange-200 bg-orange-50/50 text-sm font-bold text-orange-700 outline-none focus:border-orange-500"
            >
              <option value="Inquiry">Stage 1: Inquiry (सोधपुछ)</option>
              <option value="Site Visit">Stage 2: Site Visit (साइट भिजिट)</option>
              <option value="Negotiation">Stage 3: Negotiation (मूलभाव/छलफल)</option>
              <option value="Token Received">Stage 4: Token Received (बयाना रकम प्राप्त)</option>
              <option value="Agreement Signed">Stage 5: Agreement Signed (कागजात सम्झौता)</option>
              <option value="Lalpurja Transfer">Stage 6: Lalpurja Transfer (मालपोत पास प्रक्रिया)</option>
              <option value="Closed">Stage 7: Closed (सम्पन्न / Earned Commission)</option>
              <option value="Cancelled">Stage 8: Cancelled (रद्द - Property returns to Available)</option>
            </select>
            {stage === "Closed" && (
              <p className="text-[11px] text-emerald-700 font-bold mt-1 bg-emerald-50 p-2 rounded-lg border border-emerald-200">
                Notice: Marking Closed will trigger the deal confirmation dialog, permanently mark the property as SOLD, and move commission to EARNED.
              </p>
            )}
            {stage === "Cancelled" && (
              <p className="text-[11px] text-red-600 font-bold mt-1 bg-red-50 p-2 rounded-lg border border-red-200">
                Notice: If cancelled, property status immediately returns to "Available" and expected commission is zeroed out.
              </p>
            )}
          </div>

          {/* 3. Pricing, Token & Commission Calculation */}
          <div className="p-4 rounded-2xl bg-[#FFF7ED] border border-orange-200 space-y-3">
            <h3 className="text-xs font-bold text-orange-700 uppercase tracking-wider">
              2. Financials & Commission Breakdown
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  Agreed Price (NPR) *
                </label>
                <input
                  type="number"
                  min="0"
                  step="100000"
                  required
                  value={agreedPrice || ""}
                  onChange={(e) => setAgreedPrice(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-sm font-bold outline-none focus:border-orange-500"
                />
                <span className="text-[10px] text-gray-500 font-semibold block mt-0.5">
                  {formatNPR(agreedPrice)}
                </span>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  Token Amount (NPR)
                </label>
                <input
                  type="number"
                  min="0"
                  step="10000"
                  value={tokenAmount || ""}
                  onChange={(e) => setTokenAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-sm font-bold outline-none focus:border-orange-500"
                />
                <span className="text-[10px] text-gray-500 font-semibold block mt-0.5">
                  {formatNPR(tokenAmount)}
                </span>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  Commission % *
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    value={commissionPercent}
                    onChange={(e) => setCommissionPercent(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-sm font-bold outline-none focus:border-orange-500"
                  />
                  <span className="absolute right-3 top-2 text-xs font-bold text-gray-400">
                    %
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-white border border-orange-200">
              <span className="text-xs font-bold text-gray-700">
                Calculated Commission Amount ({stage === "Closed" ? "Earned" : "Expected"}):
              </span>
              <span className="text-base font-black text-orange-600">
                {formatNPR(commissionAmount)}
              </span>
            </div>
          </div>

          {/* 4. Commission Splits per Team Member */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-orange-600 uppercase tracking-wider">
                3. Commission Split per Team Member
              </h3>
              <span className="text-[11px] text-gray-500">
                Total Allocated:{" "}
                <strong className="text-orange-600 font-bold">
                  {Object.values(splits).reduce((a, b) => a + Number(b || 0), 0)}%
                </strong>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {users.map((member) => {
                const pct = splits[member.id] || 0;
                const memberAmt = Math.round((commissionAmount * pct) / 100);

                return (
                  <div
                    key={member.id}
                    className="p-2.5 rounded-xl border border-gray-200 bg-neutral-50 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-gray-900 truncate">
                        {member.name}
                      </div>
                      <div className="text-[10px] text-gray-500">
                        {formatNPR(memberAmt)}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={pct}
                        onChange={(e) =>
                          handleSplitChange(member.id, Number(e.target.value))
                        }
                        className="w-14 px-2 py-1 rounded-lg border border-gray-300 bg-white text-xs font-bold text-center outline-none focus:border-orange-500"
                      />
                      <span className="text-xs font-bold text-gray-400">%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 5. Closing Team Member & Document Checklist */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Closing Lead Team Member
              </label>
              <select
                value={closingMemberId}
                onChange={(e) => setClosingMemberId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-xs sm:text-sm font-semibold outline-none focus:border-orange-500"
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.role})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-2">
                Document Verification Checklist (5 Key Documents)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  { key: "lalpurja_copy", label: "Lalpurja (लालपुर्जा) Copy" },
                  { key: "citizenship_copy", label: "Citizenship (नागरिकता) Copies" },
                  { key: "tax_clearance", label: "Tax Clearance (कर चुक्ता प्रमाणपत्र)" },
                  { key: "trace_map", label: "Trace Map & Field Book (नक्सा ट्रेस)" },
                  { key: "agreement", label: "Written Agreement (राजिनामा/सम्झौता)" },
                ].map((item) => {
                  const isChecked = checklist[item.key as keyof DealChecklist];
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() =>
                        handleChecklistToggle(item.key as keyof DealChecklist)
                      }
                      className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs font-bold text-left transition-all ${
                        isChecked
                          ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                          : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      <div
                        className={`w-4 h-4 rounded-md flex items-center justify-center shrink-0 ${
                          isChecked
                            ? "bg-emerald-600 text-white"
                            : "border border-gray-300 bg-white"
                        }`}
                      >
                        {isChecked && "✓"}
                      </div>
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Deal Notes & Terms
              </label>
              <textarea
                rows={2}
                placeholder="e.g. 50% token paid via draft, final payment at land revenue office..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-xs sm:text-sm outline-none transition-all resize-none"
              />
            </div>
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
                : "Create Deal"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
