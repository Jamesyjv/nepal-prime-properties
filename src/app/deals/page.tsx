"use client";

import React, { useState, useMemo } from "react";
import {
  Handshake,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  TrendingUp,
  FileCheck2,
  ChevronRight,
  ArrowRight,
  User,
  Building2,
  AlertTriangle,
  XCircle,
  LayoutGrid,
  List,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { Deal, DealStage } from "@/types";
import { formatNPR, formatNPRShort, formatDate } from "@/lib/formatters";
import { DealModal } from "@/components/deals/DealModal";
import { DealClosedConfirmModal } from "@/components/deals/DealClosedConfirmModal";

const PIPELINE_STAGES: { stage: DealStage; label: string; color: string }[] = [
  { stage: "Inquiry", label: "Inquiry", color: "border-gray-300 text-gray-700 bg-gray-50" },
  { stage: "Site Visit", label: "Site Visit", color: "border-blue-300 text-blue-700 bg-blue-50" },
  { stage: "Negotiation", label: "Negotiation", color: "border-purple-300 text-purple-700 bg-purple-50" },
  { stage: "Token Received", label: "Token Received", color: "border-amber-300 text-amber-700 bg-amber-50" },
  { stage: "Agreement Signed", label: "Agreement Signed", color: "border-orange-300 text-orange-700 bg-orange-50" },
  { stage: "Lalpurja Transfer", label: "Lalpurja Transfer", color: "border-indigo-300 text-indigo-700 bg-indigo-50" },
  { stage: "Closed", label: "Closed (Sold)", color: "border-emerald-300 text-emerald-800 bg-emerald-50" },
  { stage: "Cancelled", label: "Cancelled", color: "border-red-300 text-red-700 bg-red-50" },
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
          <h2 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2">
            <span>Deals Pipeline</span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700">
              {activeDeals.length} Active • {closedDeals.length} Closed
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
            Track inquiries, token deposits, agreements, Lalpurja transfers and closed commissions
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* View Toggle */}
          <div className="hidden sm:inline-flex rounded-xl p-1 bg-white border border-orange-100 text-gray-500">
            <button
              onClick={() => setViewMode("kanban")}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === "kanban"
                  ? "bg-[#FFF7ED] text-orange-600 font-semibold"
                  : "hover:text-gray-900"
              }`}
              title="Kanban Pipeline Board"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("table")}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === "table"
                  ? "bg-[#FFF7ED] text-orange-600 font-semibold"
                  : "hover:text-gray-900"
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
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs sm:text-sm shadow-md shadow-orange-500/20 active:scale-95 transition-all self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Create Deal</span>
          </button>
        </div>
      </div>

      {/* Financial Pipeline Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-[#FFF7ED] border border-orange-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-orange-700 uppercase tracking-wider">
              Expected Commission (Pending)
            </span>
            <TrendingUp className="w-4 h-4 text-orange-600" />
          </div>
          <div className="text-2xl font-black text-orange-600 mt-1">
            {formatNPR(expectedCommission)}
          </div>
          <p className="text-xs text-orange-700/80 mt-0.5">
            From {activeDeals.length} active deals in negotiation / transfer
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-orange-100 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              Earned Commission (Closed Deals)
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-700 mt-1">
            {formatNPR(earnedCommission)}
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            Property marked Sold upon deal closure
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-orange-100 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              Pipeline Conversion
            </span>
            <Handshake className="w-4 h-4 text-orange-500" />
          </div>
          <div className="text-2xl font-black text-gray-900 mt-1">
            {deals.length > 0
              ? `${Math.round((closedDeals.length / deals.length) * 100)}%`
              : "0%"}
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            {closedDeals.length} closed of {deals.length} total deals
          </p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white rounded-2xl border border-orange-100 p-4 shadow-xs flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-gray-400" />
          <input
            type="text"
            placeholder="Search deals by property, buyer, closing member..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-xs sm:text-sm outline-none transition-all"
          />
        </div>

        <select
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-700 outline-none focus:border-orange-500"
        >
          <option value="All">All Stages</option>
          {PIPELINE_STAGES.map((s) => (
            <option key={s.stage} value={s.stage}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      {/* Kanban Board View */}
      {viewMode === "kanban" ? (
        <div className="overflow-x-auto pb-4">
          <div className="flex gap-4 min-w-[1280px]">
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
                  className="w-80 shrink-0 bg-neutral-50/80 rounded-3xl border border-orange-100 flex flex-col max-h-[75vh]"
                >
                  {/* Column Header */}
                  <div className="p-3.5 border-b border-orange-100 bg-white rounded-t-3xl flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-orange-500" />
                      <h4 className="font-bold text-xs text-gray-900 tracking-tight">
                        {col.label}
                      </h4>
                    </div>
                    <span className="text-xs font-black px-2 py-0.5 rounded-full bg-orange-100 text-orange-700">
                      {stageDeals.length}
                    </span>
                  </div>

                  {/* Column Sub-stat */}
                  <div className="px-3.5 py-1.5 bg-[#FFF7ED]/50 border-b border-orange-100/60 text-[11px] font-bold text-orange-700 flex items-center justify-between">
                    <span>{col.stage === "Closed" ? "Earned:" : "Expected:"}</span>
                    <span>{formatNPRShort(stageComm)}</span>
                  </div>

                  {/* Deals in this column */}
                  <div className="p-3 space-y-3 overflow-y-auto flex-1">
                    {stageDeals.length === 0 ? (
                      <div className="text-center py-6 text-gray-400 text-xs">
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
                            className="p-3.5 rounded-2xl bg-white border border-orange-100 shadow-xs hover:border-orange-300 hover:shadow-md transition-all cursor-pointer space-y-2.5 group"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <h5 className="font-bold text-gray-900 text-xs line-clamp-2 group-hover:text-orange-600 transition-colors">
                                {deal.property_title}
                              </h5>
                            </div>

                            <div className="text-xs text-gray-600">
                              Buyer: <strong className="text-gray-900">{deal.buyer_name}</strong>
                            </div>

                            <div className="p-2 rounded-xl bg-orange-50/60 border border-orange-100 text-[11px] space-y-1">
                              <div className="flex justify-between">
                                <span className="text-gray-500">Agreed Price:</span>
                                <span className="font-bold text-gray-900">
                                  {formatNPRShort(deal.agreed_price)}
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-500">
                                  Comm ({deal.commission_percent}%):
                                </span>
                                <span className="font-black text-orange-600">
                                  {formatNPRShort(deal.commission_amount)}
                                </span>
                              </div>
                            </div>

                            {/* Checklist mini indicator */}
                            <div className="flex items-center justify-between text-[11px] text-gray-500 pt-1 border-t border-orange-50">
                              <span className="flex items-center gap-1">
                                <FileCheck2 className="w-3.5 h-3.5 text-emerald-600" />
                                <span>Docs: {verifiedDocs}/5</span>
                              </span>
                              <span className="text-[10px] text-gray-400">
                                {deal.closing_member_name?.split(" ")[0]}
                              </span>
                            </div>

                            {/* Quick Advance Stage Dropdown */}
                            <div
                              className="pt-2 border-t border-orange-50"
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
                                className="w-full px-2 py-1.5 rounded-lg border border-gray-200 bg-white text-[11px] font-bold text-gray-700 outline-none focus:border-orange-500"
                              >
                                {PIPELINE_STAGES.map((s) => (
                                  <option key={s.stage} value={s.stage}>
                                    Move to: {s.label}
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
        <div className="bg-white rounded-3xl border border-orange-100 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FFF7ED]/70 border-b border-orange-100 text-gray-600 uppercase text-[11px] font-bold">
                <tr>
                  <th className="py-3 px-4">Property</th>
                  <th className="py-3 px-3">Buyer</th>
                  <th className="py-3 px-3">Stage</th>
                  <th className="py-3 px-3">Agreed Price</th>
                  <th className="py-3 px-3">Token</th>
                  <th className="py-3 px-3">Commission</th>
                  <th className="py-3 px-3">Docs</th>
                  <th className="py-3 px-4 text-right">Lead Member</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-orange-50">
                {filteredDeals.map((deal) => (
                  <tr
                    key={deal.id}
                    onClick={() => {
                      setEditingDeal(deal);
                      setIsAddModalOpen(true);
                    }}
                    className="hover:bg-[#FFF7ED]/40 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-4 font-bold text-gray-900 max-w-xs truncate">
                      {deal.property_title}
                    </td>
                    <td className="py-3.5 px-3 font-semibold text-gray-800">
                      {deal.buyer_name}
                    </td>
                    <td className="py-3.5 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          deal.stage === "Closed"
                            ? "bg-emerald-100 text-emerald-800"
                            : deal.stage === "Cancelled"
                            ? "bg-red-100 text-red-800"
                            : "bg-orange-100 text-orange-800"
                        }`}
                      >
                        {deal.stage}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 font-bold text-gray-900">
                      {formatNPR(deal.agreed_price)}
                    </td>
                    <td className="py-3.5 px-3 text-gray-600">
                      {formatNPR(deal.token_amount)}
                    </td>
                    <td className="py-3.5 px-3 font-black text-orange-600">
                      {formatNPR(deal.commission_amount)}
                    </td>
                    <td className="py-3.5 px-3 text-gray-500 font-medium">
                      {Object.values(deal.checklist || {}).filter(Boolean).length}/5
                    </td>
                    <td className="py-3.5 px-4 text-right font-semibold text-gray-700">
                      {deal.closing_member_name}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Deal Modal */}
      <DealModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingDeal(null);
        }}
        dealToEdit={editingDeal}
        onRequireClosedConfirm={(deal) => setConfirmCloseDeal(deal)}
      />

      {/* Mandatory Closed Confirmation Modal */}
      <DealClosedConfirmModal
        deal={confirmCloseDeal}
        isOpen={Boolean(confirmCloseDeal)}
        onClose={() => setConfirmCloseDeal(null)}
        onConfirm={handleConfirmClose}
      />
    </div>
  );
}
