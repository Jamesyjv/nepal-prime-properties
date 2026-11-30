"use client";

import React, { useState, useMemo } from "react";
import {
  X,
  Handshake,
  Upload,
  Camera,
  Trash2,
  Eye,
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

  // Form State - initialized from props; parent uses key={} to remount on target change
  const getDefaultPropertyId = () => dealToEdit?.property_id ?? properties.find((p) => p.status !== "Sold")?.id ?? "";
  const getDefaultAgreedPrice = () => {
    if (dealToEdit) return dealToEdit.agreed_price;
    const prop = properties.find((p) => p.status !== "Sold");
    return prop ? prop.asking_price : 10000000;
  };
  const [propertyId, setPropertyId] = useState(getDefaultPropertyId);
  const initialProp = properties.find((p) => p.id === getDefaultPropertyId());
  const [customPropertyTitle, setCustomPropertyTitle] = useState(
    () => dealToEdit?.property_title || (initialProp ? `${initialProp.code ? `[${initialProp.code}] ` : ""}${initialProp.title}` : "")
  );
  const [buyerId, setBuyerId] = useState(() => dealToEdit?.buyer_id ?? clients.find((c) => c.type === "Buyer")?.id ?? "");
  const [stage, setStage] = useState<DealStage>(() => dealToEdit?.stage ?? "Inquiry");
  const [agreedPrice, setAgreedPrice] = useState<number>(getDefaultAgreedPrice);
  const [tokenAmount, setTokenAmount] = useState<number>(() => dealToEdit?.token_amount ?? 0);
  const [commissionPercent, setCommissionPercent] = useState<number>(() => dealToEdit?.commission_percent ?? 2.0);
  const [closingMemberId, setClosingMemberId] = useState(() => dealToEdit?.closing_member_id ?? currentUser?.id ?? users[0]?.id ?? "");
  const [notes, setNotes] = useState(() => dealToEdit?.notes ?? "");

  // Document photos state
  const [documentPhotos, setDocumentPhotos] = useState<string[]>(
    () => dealToEdit?.document_photos ?? []
  );
  const [newPhotoUrl, setNewPhotoUrl] = useState("");
  const [previewPhoto, setPreviewPhoto] = useState<string | null>(null);

  // Checklist
  const [checklist, setChecklist] = useState<DealChecklist>(() => dealToEdit?.checklist ?? {
    lalpurja_copy: false,
    citizenship_copy: false,
    tax_clearance: false,
    trace_map: false,
    agreement: false,
  });

  // Commission splits state - initialized from props; parent uses key={} to remount
  const getInitialSplits = () => {
    if (dealToEdit?.commission_splits && dealToEdit.commission_splits.length > 0) {
      const splitMap: { [key: string]: number } = {};
      dealToEdit.commission_splits.forEach((s) => {
        splitMap[s.member_id] = s.percentage;
      });
      return splitMap;
    }
    const initialMap: { [key: string]: number } = {};
    const activeId = currentUser?.id || users[0]?.id;
    if (activeId) initialMap[activeId] = 100;
    return initialMap;
  };
  const [splits, setSplits] = useState<{ [memberId: string]: number }>(getInitialSplits);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Derived commission amount (no setState needed)
  const commissionAmount = useMemo(
    () => Math.round(((agreedPrice || 0) * (commissionPercent || 0)) / 100),
    [agreedPrice, commissionPercent]
  );

  // When selected property changes, set agreedPrice to its asking price & sync custom name
  const handlePropertyChange = (newPropId: string) => {
    setPropertyId(newPropId);
    if (newPropId === "custom") {
      setCustomPropertyTitle("");
      return;
    }
    const prop = properties.find((p) => p.id === newPropId);
    if (prop) {
      setCustomPropertyTitle(`${prop.code ? `[${prop.code}] ` : ""}${prop.title}`);
      if (!agreedPrice || agreedPrice === 0) {
        setAgreedPrice(prop.asking_price);
      }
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

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        if (result) {
          setDocumentPhotos((prev) => [...prev, result]);
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  };

  const handleAddPhotoUrl = () => {
    if (!newPhotoUrl.trim()) return;
    setDocumentPhotos((prev) => [...prev, newPhotoUrl.trim()]);
    setNewPhotoUrl("");
  };

  const handleRemovePhoto = (index: number) => {
    setDocumentPhotos((prev) => prev.filter((_, i) => i !== index));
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
      const effectivePropertyId = propertyId === "custom" || !propertyId ? (properties[0]?.id || "prop-1") : propertyId;
      const effectivePropertyTitle = customPropertyTitle.trim() || (properties.find((p) => p.id === propertyId)?.title || "Property Asset");

      const pendingDealObject: Deal = {
        id: dealToEdit?.id || `deal-${Date.now()}`,
        property_id: effectivePropertyId,
        property_title: effectivePropertyTitle,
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
        document_photos: documentPhotos,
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
      const effectivePropertyId = propertyId === "custom" || !propertyId ? (properties[0]?.id || "prop-1") : propertyId;
      const effectivePropertyTitle = customPropertyTitle.trim() || (properties.find((p) => p.id === propertyId)?.title || "Property Asset");

      const payload = {
        property_id: effectivePropertyId,
        property_title: effectivePropertyTitle,
        buyer_id: buyerId,
        stage,
        agreed_price: Number(agreedPrice),
        token_amount: Number(tokenAmount) || 0,
        commission_percent: Number(commissionPercent) || 2.0,
        commission_amount: Number(commissionAmount) || 0,
        commission_splits: commissionSplitsArray,
        closing_member_id: closingMemberId,
        checklist,
        document_photos: documentPhotos,
        notes: notes.trim(),
      };

      if (isEditing && dealToEdit) {
        await updateDeal(dealToEdit.id, payload);
      } else {
        await addDeal(payload);
      }

      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save deal");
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
                  Select Property Asset *
                </label>
                <select
                  value={propertyId}
                  onChange={(e) => handlePropertyChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-xs sm:text-sm font-semibold outline-none focus:border-orange-500 truncate"
                >
                  <option value="">Select listed property...</option>
                  {properties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.code ? `[${p.code}] ` : ""}{p.title} ({p.status}) — {formatNPR(p.asking_price)}
                    </option>
                  ))}
                  <option value="custom">✏️ Enter Custom Property Name (Not in Catalog)...</option>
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

            {/* Custom Property Title / Selected Property Name */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-gray-700">
                  Property Name / Custom Title (प्रोपर्टीको नाम) *
                </label>
                <span className="text-[10px] text-orange-600 font-semibold">
                  Customizable name for this deal
                </span>
              </div>
              <input
                type="text"
                required
                placeholder="e.g. [NPL001] Modern 4BHK Villa or Custom Property Description"
                value={customPropertyTitle}
                onChange={(e) => setCustomPropertyTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-orange-200 bg-orange-50/30 focus:bg-white text-xs sm:text-sm font-bold text-gray-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all"
              />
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
                Notice: If cancelled, property status immediately returns to &quot;Available&quot; and expected commission is zeroed out.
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

            {/* Document Photos & Scans Section */}
            <div className="p-4 rounded-2xl bg-[#FFF7ED] border border-orange-200 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-orange-500 text-white flex items-center justify-center shadow-xs">
                    <Camera className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-gray-900 uppercase tracking-wider">
                      Document Photos & Scans (कागजात फोटो / नक्सा)
                    </h4>
                    <p className="text-[11px] text-gray-500">
                      Upload or attach photo copies of Lalpurja, citizenship, tax receipts, or agreements
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700 border border-orange-300">
                  {documentPhotos.length} Attached
                </span>
              </div>

              {/* Upload Controls */}
              <div className="flex flex-wrap items-center gap-2">
                <label className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-extrabold shadow-sm active:scale-95 transition-all">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Photos</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>

                {/* Paste Link Input */}
                <div className="flex-1 flex items-center gap-2 min-w-[200px]">
                  <input
                    type="url"
                    placeholder="Or paste photo/drive image URL..."
                    value={newPhotoUrl}
                    onChange={(e) => setNewPhotoUrl(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs outline-none focus:border-orange-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddPhotoUrl}
                    className="px-3.5 py-2 rounded-xl bg-gray-900 text-white text-xs font-bold hover:bg-black transition-colors"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Photos Gallery Thumbnails */}
              {documentPhotos.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
                  {documentPhotos.map((url, idx) => (
                    <div
                      key={idx}
                      className="relative group rounded-xl overflow-hidden aspect-4/3 border border-orange-200 bg-gray-100 shadow-xs"
                    >
                      <img
                        src={url}
                        alt={`Document Scan ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => setPreviewPhoto(url)}
                          className="p-1.5 rounded-lg bg-white text-gray-900 hover:bg-orange-50"
                          title="View full size"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemovePhoto(idx)}
                          className="p-1.5 rounded-lg bg-red-600 text-white hover:bg-red-700"
                          title="Remove document"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-black/75 text-white">
                        Doc #{idx + 1}
                      </span>
                    </div>
                  ))}
                </div>
              )}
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

      {/* Full-Screen Document Lightbox Viewer */}
      {previewPhoto && (
        <div
          className="fixed inset-0 z-70 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={() => setPreviewPhoto(null)}
        >
          <div className="absolute top-5 right-5 flex items-center gap-3 z-80">
            <a
              href={previewPhoto}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="px-4 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-bold transition-colors"
            >
              Open Original
            </a>
            <button
              onClick={() => setPreviewPhoto(null)}
              className="p-2 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          <div
            className="max-h-[85vh] max-w-4xl p-2 flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={previewPhoto}
              alt="Document Scan Preview"
              className="max-h-[80vh] max-w-full rounded-2xl object-contain shadow-2xl border border-white/10"
            />
          </div>
          <p className="text-slate-400 text-xs mt-3">
            Click outside or tap X to close viewer
          </p>
        </div>
      )}
    </div>
  );
}
