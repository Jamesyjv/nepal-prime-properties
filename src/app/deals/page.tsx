"use client";

import React, { useState, useMemo } from "react";
import {
  Handshake,
  Plus,
  Search,
  CheckCircle2,
  TrendingUp,
  FileCheck2,
  LayoutGrid,
  List,
  Camera,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { Deal, DealStage } from "@/types";
import { formatNPR, formatNPRShort } from "@/lib/formatters";
import { DealModal } from "@/components/deals/DealModal";
import { DealClosedConfirmModal } from "@/components/deals/DealClosedConfirmModal";

const PIPELINE_STAGES: { stage: DealStage; label: string; num: string }[] = [
  { stage: "Inquiry", label: "Inquiry", num: "01" },
  { stage: "Site Visit", label: "Site Visit", num: "02" },
  { stage: "Negotiation", label: "Negotiation", num: "03" },
  { stage: "Token Received", label: "Token Received", num: "04" },
  { stage: "Agreement Signed", label: "Agreement Signed", num: "05" },
  { stage: "Lalpurja Transfer", label: "Lalpurja Transfer", num: "06" },
  { stage: "Closed", label: "Closed (Realized)", num: "07" },
  { stage: "Cancelled", label: "Cancelled", num: "08" },
];

export default function DealsPage() {
  const { deals, changeDealStage } = useApp();

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState("");
  const [stageFilter, setStageFilter] = useState<string>("All");
  const [viewMode, setViewMode] = useState<"kanban" | "table">("kanban");

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingDeal, setEditingDeal] = useState<Deal | null>(null);
  const [confirmCloseDeal, setConfirmCloseDeal] = useState<Deal | null>(null);

  // Financial Stats
  const activeDeals = deals.filter(
    (d) => d.stage !== "Closed" && d.stage !== "Cancelled"
  );
  const expectedCommission = activeDeals.reduce(
    (sum, d) => sum + (Number(d.commission_amount) || 0),
    0
  );
  const closedDeals = deals.filter((d) => d.stage === "Closed");
  const earnedCommission = closedDeals.reduce(
    (sum, d) => sum + (Number(d.commission_amount) || 0),
    0
  );

  // Filtered deals
  const filteredDeals = useMemo(() => {
    return deals.filter((d) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        (d.property_title && d.property_title.toLowerCase().includes(q)) ||
        (d.buyer_name && d.buyer_name.toLowerCase().includes(q)) ||
        (d.closing_member_name && d.closing_member_name.toLowerCase().includes(q));

      if (!matchesSearch) return false;
      if (stageFilter !== "All" && d.stage !== stageFilter) return false;

      return true;
    });
  }, [deals, searchQuery, stageFilter]);

  const handleStageChangeRequest = (deal: Deal, newStage: DealStage) => {
    if (newStage === "Closed") {
      setConfirmCloseDeal(deal);
    } else {
      changeDealStage(deal.id, newStage);
    }
  };

  const handleConfirmClose = async () => {
    if (confirmCloseDeal) {
      await changeDealStage(confirmCloseDeal.id, "Closed");
      setConfirmCloseDeal(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-[#0B0F19] tracking-tight flex items-center gap-2.5">
            <span>Deals Pipeline</span>
            <span className="text-xs font-black px-3 py-1 rounded-full bg-[#0B0F19] text-orange-400 border border-slate-800">
              {activeDeals.length} Active Deals
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Track inquiries, token deposits, agreements, Lalpurja transfers, and closed commissions
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* View Toggle */}
          <div className="hidden sm:inline-flex rounded-2xl p-1 bg-white border border-slate-200 text-slate-500 shadow-xs">
            <button
              onClick={() => setViewMode("kanban")}
              className={`p-2 rounded-xl transition-all ${
                viewMode === "kanban"
                  ? "bg-[#0B0F19] text-white shadow-xs"
                  : "hover:text-slate-900"
              }`}
              title="Kanban Pipeline Board"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("table")}
              className={`p-2 rounded-xl transition-all ${
                viewMode === "table"
                  ? "bg-[#0B0F19] text-white shadow-xs"
                  : "hover:text-slate-900"
              }`}
              title="Table View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => {
              setEditingDeal(null);
              setIsAddModalOpen(true);
            }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-orange-500 via-orange-600 to-amber-600 text-white font-extrabold text-xs sm:text-sm shadow-md shadow-orange-500/25 active:scale-95 transition-all self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Create Deal</span>
          </button>
        </div>
      </div>

      {/* Financial Pipeline Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Expected Commission */}
        <div className="p-5 rounded-3xl bg-white border border-slate-200/90 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black text-orange-700 uppercase tracking-widest">
              Expected Commission (Pending)
            </span>
            <div className="w-8 h-8 rounded-xl bg-orange-500/10 text-orange-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-orange-600 mt-2">
            {formatNPR(expectedCommission)}
          </div>
          <p className="text-xs text-slate-500 mt-1.5 font-medium">
            Across {activeDeals.length} active deals in negotiation / transfer
          </p>
        </div>

        {/* Earned Commission (Closed) */}
        <div className="p-5 rounded-3xl bg-[#0B0F19] border border-slate-800 text-white shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
              Earned Commission (Closed Deals)
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white mt-2">
            {formatNPR(earnedCommission)}
          </div>
          <p className="text-xs text-slate-400 mt-1.5">
            Property marked Sold upon deal closure
          </p>
        </div>

        {/* Pipeline Conversion */}
        <div className="p-5 rounded-3xl bg-white border border-slate-200/90 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
              Pipeline Conversion Rate
            </span>
            <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
              <Handshake className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
            {deals.length > 0
              ? `${Math.round((closedDeals.length / deals.length) * 100)}%`
              : "0%"}
          </div>
          <p className="text-xs text-slate-500 mt-1.5 font-medium">
            {closedDeals.length} closed of {deals.length} total records
          </p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-4 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search deals by property, buyer, closing member..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-xs sm:text-sm outline-none transition-all"
          />
        </div>

        <select
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 outline-none focus:border-orange-500"
        >
          <option value="All">All 8 Pipeline Stages</option>
          {PIPELINE_STAGES.map((s) => (
            <option key={s.stage} value={s.stage}>
              {s.num}. {s.label}
            </option>
          ))}
        </select>
      </div>

      {/* Kanban Board View */}
      {viewMode === "kanban" ? (
        <div className="overflow-x-auto pb-4">
          <div className="flex gap-4 min-w-[1300px]">
            {PIPELINE_STAGES.map((col) => {
              const stageDeals = filteredDeals.filter(
                (d) => d.stage === col.stage
              );
              const stageComm = stageDeals.reduce(
                (acc, cur) => acc + (Number(cur.commission_amount) || 0),
                0
              );

              return (
                <div
                  key={col.stage}
                  className="w-80 shrink-0 bg-slate-100/70 rounded-3xl border border-slate-200/90 flex flex-col max-h-[75vh] shadow-xs"
                >
                  {/* Luxury Obsidian Column Header */}
                  <div className="p-3.5 border-b border-slate-800 bg-[#0B0F19] text-white rounded-t-3xl flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black text-orange-400 font-mono">
                        {col.num}
                      </span>
                      <h4 className="font-extrabold text-xs tracking-tight">
                        {col.label}
                      </h4>
                    </div>
                    <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-white/10 text-orange-300 border border-white/10">
                      {stageDeals.length}
                    </span>
                  </div>

                  {/* Sub-stat bar */}
                  <div className="px-3.5 py-1.5 bg-slate-200/50 border-b border-slate-200 text-[10px] font-black uppercase tracking-wider text-slate-600 flex items-center justify-between">
                    <span>{col.stage === "Closed" ? "Realized:" : "Expected:"}</span>
                    <span className="text-slate-900 font-mono">{formatNPRShort(stageComm)}</span>
                  </div>

                  {/* Deals in this column */}
                  <div className="p-3 space-y-3 overflow-y-auto flex-1">
                    {stageDeals.length === 0 ? (
                      <div className="text-center py-8 text-slate-400 text-xs font-medium">
                        No deals in this stage
                      </div>
                    ) : (
                      stageDeals.map((deal) => {
                        const verifiedDocs = Object.values(
                          deal.checklist || {}
                        ).filter(Boolean).length;

                        return (
                          <div
                            key={deal.id}
                            onClick={() => {
                              setEditingDeal(deal);
                              setIsAddModalOpen(true);
                            }}
                            className="p-4 rounded-2xl bg-white border border-slate-200 shadow-[0_2px_10px_-2px_rgba(15,23,42,0.06)] hover:border-orange-400 hover:shadow-lg transition-all cursor-pointer space-y-3 group"
                          >
                            <h5 className="font-extrabold text-slate-900 text-xs line-clamp-2 group-hover:text-orange-600 transition-colors">
                              {deal.property_title}
                            </h5>

                            <div className="text-xs text-slate-600">
                              Buyer: <strong className="text-slate-900">{deal.buyer_name}</strong>
                            </div>

                            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-[11px] space-y-1">
                              <div className="flex justify-between">
                                <span className="text-slate-400 font-semibold">Agreed Price:</span>
                                <span className="font-bold text-slate-900">
                                  {formatNPRShort(deal.agreed_price)}
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-400 font-semibold">
                                  Comm ({deal.commission_percent}%):
                                </span>
                                <span className="font-black text-orange-600">
                                  {formatNPRShort(deal.commission_amount)}
                                </span>
                              </div>
                            </div>

                            {/* Checklist & Document Photos indicator */}
                            <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                              <div className="flex items-center gap-2">
                                <span className="flex items-center gap-1 font-semibold text-slate-700">
                                  <FileCheck2 className="w-3.5 h-3.5 text-emerald-600" />
                                  <span>Docs: {verifiedDocs}/5</span>
                                </span>
                                {deal.document_photos && deal.document_photos.length > 0 && (
                                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200 text-[10px] font-bold">
                                    <Camera className="w-3 h-3 text-orange-600" />
                                    <span>{deal.document_photos.length}</span>
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] text-slate-400 font-bold">
                                {deal.closing_member_name?.split(" ")[0]}
                              </span>
                            </div>

                            {/* Quick Stage Mover */}
                            <div
                              className="pt-2 border-t border-slate-100"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <select
                                value={deal.stage}
                                onChange={(e) =>
                                  handleStageChangeRequest(
                                    deal,
                                    e.target.value as DealStage
                                  )
                                }
                                className="w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-[10px] font-bold text-slate-800 outline-none focus:border-orange-500"
                              >
                                {PIPELINE_STAGES.map((s) => (
                                  <option key={s.stage} value={s.stage}>
                                    Move to: {s.num}. {s.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Table View */
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0B0F19] text-white uppercase text-[10px] font-black tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">Property</th>
                  <th className="py-3.5 px-3">Buyer</th>
                  <th className="py-3.5 px-3">Stage</th>
                  <th className="py-3.5 px-3">Agreed Price</th>
                  <th className="py-3.5 px-3">Token</th>
                  <th className="py-3.5 px-3">Commission</th>
                  <th className="py-3.5 px-3">Docs</th>
                  <th className="py-3.5 px-4 text-right">Lead Member</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredDeals.map((deal) => (
                  <tr
                    key={deal.id}
                    onClick={() => {
                      setEditingDeal(deal);
                      setIsAddModalOpen(true);
                    }}
                    className="hover:bg-orange-50/30 cursor-pointer transition-colors"
                  >
                    <td className="py-4 px-4 font-bold text-slate-900 max-w-xs truncate">
                      {deal.property_title}
                    </td>
                    <td className="py-4 px-3 font-semibold text-slate-800">
                      {deal.buyer_name}
                    </td>
                    <td className="py-4 px-3">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                          deal.stage === "Closed"
                            ? "bg-emerald-100 text-emerald-800"
                            : deal.stage === "Cancelled"
                            ? "bg-red-100 text-red-800"
                            : "bg-[#0B0F19] text-white"
                        }`}
                      >
                        {deal.stage}
                      </span>
                    </td>
                    <td className="py-4 px-3 font-black text-slate-900 text-sm">
                      {formatNPR(deal.agreed_price)}
                    </td>
                    <td className="py-4 px-3 text-slate-600 font-semibold">
                      {formatNPR(deal.token_amount)}
                    </td>
                    <td className="py-4 px-3 font-black text-orange-600 text-sm">
                      {formatNPR(deal.commission_amount)}
                    </td>
                    <td className="py-4 px-3 text-slate-600 font-bold">
                      <div className="flex items-center gap-1.5">
                        <span>{Object.values(deal.checklist || {}).filter(Boolean).length}/5</span>
                        {deal.document_photos && deal.document_photos.length > 0 && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200 text-[10px] font-bold">
                            <Camera className="w-3 h-3 text-orange-600" />
                            <span>{deal.document_photos.length}</span>
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-4 text-right font-bold text-slate-800">
                      {deal.closing_member_name}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modals */}
      <DealModal
        key={editingDeal?.id ?? "new"}
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingDeal(null);
        }}
        dealToEdit={editingDeal}
        onRequireClosedConfirm={(deal) => setConfirmCloseDeal(deal)}
      />

      <DealClosedConfirmModal
        deal={confirmCloseDeal}
        isOpen={Boolean(confirmCloseDeal)}
        onClose={() => setConfirmCloseDeal(null)}
        onConfirm={handleConfirmClose}
      />
    </div>
  );
}
