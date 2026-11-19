"use client";

import React, { useState, useMemo } from "react";
import {
  Wallet,
  TrendingUp,
  CheckCircle2,
  DollarSign,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Filter,
  Trash2,
  Calendar,
  Users,
  Building2,
  FileText,
  Sparkles,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { ExpenseCategory } from "@/types";
import { formatNPR, formatNPRShort, formatDate } from "@/lib/formatters";
import { ExpenseModal } from "@/components/finance/ExpenseModal";
import { MonthlyEarningsChart } from "@/components/finance/MonthlyEarningsChart";

export default function FinancePage() {
  const { deals, expenses, users, deleteExpense } = useApp();

  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [expenseCategoryFilter, setExpenseCategoryFilter] = useState<string>("All");

  // 1. Earned Commission List (Closed deals only)
  const closedDeals = useMemo(() => {
    return deals.filter((d) => d.stage === "Closed");
  }, [deals]);

  const totalEarnedCommission = useMemo(() => {
    return closedDeals.reduce(
      (sum, d) => sum + (Number(d.commission_amount) || 0),
      0
    );
  }, [closedDeals]);

  // 2. Expected Commission List (Pending deals)
  const pendingDeals = useMemo(() => {
    return deals.filter(
      (d) => d.stage !== "Closed" && d.stage !== "Cancelled"
    );
  }, [deals]);

  const totalExpectedCommission = useMemo(() => {
    return pendingDeals.reduce(
      (sum, d) => sum + (Number(d.commission_amount) || 0),
      0
    );
  }, [pendingDeals]);

  // 3. Expenses List & Total
  const totalExpenses = useMemo(() => {
    return expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
  }, [expenses]);

  const filteredExpenses = useMemo(() => {
    if (expenseCategoryFilter === "All") return expenses;
    return expenses.filter((e) => e.category === expenseCategoryFilter);
  }, [expenses, expenseCategoryFilter]);

  // 4. Net Profit = Earned Commission - Expenses
  const netProfit = totalEarnedCommission - totalExpenses;

  // 5. Commission per team member summary
  const memberCommissions = useMemo(() => {
    const map: {
      [id: string]: {
        name: string;
        role: string;
        earned: number;
        expected: number;
      };
    } = {};

    users.forEach((u) => {
      map[u.id] = { name: u.name, role: u.role, earned: 0, expected: 0 };
    });

    deals.forEach((d) => {
      const isClosed = d.stage === "Closed";
      const isCancelled = d.stage === "Cancelled";
      if (isCancelled) return;

      if (d.commission_splits && d.commission_splits.length > 0) {
        d.commission_splits.forEach((split) => {
          if (!map[split.member_id]) {
            map[split.member_id] = {
              name: split.member_name,
              role: "member",
              earned: 0,
              expected: 0,
            };
          }
          if (isClosed) {
            map[split.member_id].earned += split.amount || 0;
          } else {
            map[split.member_id].expected += split.amount || 0;
          }
        });
      } else if (d.closing_member_id && map[d.closing_member_id]) {
        if (isClosed) {
          map[d.closing_member_id].earned += d.commission_amount || 0;
        } else {
          map[d.closing_member_id].expected += d.commission_amount || 0;
        }
      }
    });

    return Object.values(map);
  }, [deals, users]);

  // 6. Monthly Chart Data
  const monthlyChartData = useMemo(() => {
    return [
      { month: "Jun 2026", earned: 350000, expenses: 45000, net: 305000 },
      { month: "Jul 2026", earned: 420000, expenses: 62000, net: 358000 },
      { month: "Aug 2026", earned: 580000, expenses: 85000, net: 495000 },
      { month: "Sep 2026", earned: 740000, expenses: 95000, net: 645000 },
      { month: "Oct 2026", earned: 890000, expenses: 120000, net: 770000 },
      {
        month: "Nov 2026",
        earned: totalEarnedCommission || 620000,
        expenses: totalExpenses || 215000,
        net: (totalEarnedCommission || 620000) - (totalExpenses || 215000),
      },
    ];
  }, [totalEarnedCommission, totalExpenses]);

  const handleDeleteExpense = async (id: string, note: string) => {
    if (confirm(`Delete expense record "${note}"?`)) {
      await deleteExpense(id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-[#0B0F19] tracking-tight flex items-center gap-2.5">
            <span>Financial Performance & P&L</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Earned commissions, pending pipeline value, expenses, and net company profit
          </p>
        </div>

        <button
          onClick={() => setIsExpenseModalOpen(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-orange-500 via-orange-600 to-amber-600 text-white font-extrabold text-xs sm:text-sm shadow-md shadow-orange-500/25 active:scale-95 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Expense</span>
        </button>
      </div>

      {/* Top 4 Key Financial Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Net Profit (Luxury Deep Obsidian Tile with Gold-Orange Glow) */}
        <div className="relative overflow-hidden p-6 rounded-3xl bg-[#0B0F19] text-white border border-slate-800 shadow-2xl">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-widest text-orange-400">
              Net Profit
            </span>
            <div className="w-8 h-8 rounded-xl bg-orange-500 text-white flex items-center justify-center shadow-md shadow-orange-500/30">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div
            className={`text-2xl sm:text-3xl font-black tracking-tight mt-3 ${
              netProfit >= 0 ? "text-white" : "text-red-400"
            }`}
          >
            {formatNPR(netProfit)}
          </div>
          <p className="text-xs text-slate-400 mt-1 font-medium">
            Earned Commission minus Expenses
          </p>
        </div>

        {/* Earned Commission */}
        <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              Earned Commission
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-700 mt-3">
            {formatNPR(totalEarnedCommission)}
          </div>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            From {closedDeals.length} closed transactions
          </p>
        </div>

        {/* Total Expenses */}
        <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              Total Expenses
            </span>
            <div className="w-8 h-8 rounded-xl bg-red-100 text-red-700 flex items-center justify-center">
              <ArrowDownRight className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-red-600 mt-3">
            {formatNPR(totalExpenses)}
          </div>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            {expenses.length} logged business costs
          </p>
        </div>

        {/* Expected Commission */}
        <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              Expected Commission
            </span>
            <div className="w-8 h-8 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 mt-3">
            {formatNPR(totalExpectedCommission)}
          </div>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            {pendingDeals.length} pending pipeline deals
          </p>
        </div>
      </div>

      {/* Monthly Chart (Dark Luxury Theme) */}
      <MonthlyEarningsChart data={monthlyChartData} />

      {/* Commission per Team Member */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-orange-500/10 text-orange-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-base tracking-tight">
                Commission Splits per Team Member
              </h3>
              <p className="text-xs text-slate-400">
                Individual commission attribution across Nepal Prime Properties team
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {memberCommissions.map((member) => (
            <div
              key={member.name}
              className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2 hover:border-orange-300 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-slate-900 text-sm">
                  {member.name}
                </span>
                <span className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#0B0F19] text-white">
                  {member.role}
                </span>
              </div>

              <div className="space-y-1.5 text-xs pt-2 border-t border-slate-200">
                <div className="flex justify-between">
                  <span className="text-slate-400 font-semibold">Realized Earned:</span>
                  <span className="font-black text-emerald-700">
                    {formatNPR(member.earned)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-semibold">Pipeline Expected:</span>
                  <span className="font-black text-orange-600">
                    {formatNPR(member.expected)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Two Column Section: Closed vs Pending Deals */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Closed Deals */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <h3 className="font-extrabold text-slate-900 text-base">
                Earned Commission (Closed Deals)
              </h3>
            </div>
            <span className="text-xs font-black text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              {formatNPRShort(totalEarnedCommission)}
            </span>
          </div>

          {closedDeals.length === 0 ? (
            <p className="text-xs text-slate-400 italic py-6 text-center">
              No closed deals yet.
            </p>
          ) : (
            <div className="space-y-3">
              {closedDeals.map((deal) => (
                <div
                  key={deal.id}
                  className="p-4 rounded-2xl border border-emerald-200/70 bg-emerald-50/20 hover:bg-emerald-50/50 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 truncate">
                        {deal.property_title}
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        Buyer: {deal.buyer_name} • Agreed:{" "}
                        <strong className="text-slate-800">
                          {formatNPR(deal.agreed_price)}
                        </strong>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-base font-black text-emerald-700">
                        {formatNPR(deal.commission_amount)}
                      </div>
                      <span className="text-[9px] font-black text-emerald-800 uppercase px-2 py-0.5 rounded-full bg-emerald-100 border border-emerald-200">
                        EARNED
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Expected Deals */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-orange-600" />
              <h3 className="font-extrabold text-slate-900 text-base">
                Expected Commission (Pipeline)
              </h3>
            </div>
            <span className="text-xs font-black text-orange-700 bg-orange-50 px-3 py-1 rounded-full border border-orange-200">
              {formatNPRShort(totalExpectedCommission)}
            </span>
          </div>

          {pendingDeals.length === 0 ? (
            <p className="text-xs text-slate-400 italic py-6 text-center">
              No deals currently in progress.
            </p>
          ) : (
            <div className="space-y-3">
              {pendingDeals.map((deal) => (
                <div
                  key={deal.id}
                  className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 hover:bg-orange-50/20 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 truncate">
                        {deal.property_title}
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        Buyer: {deal.buyer_name} • Stage:{" "}
                        <span className="font-black text-slate-800">
                          {deal.stage}
                        </span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-base font-black text-orange-600">
                        {formatNPR(deal.commission_amount)}
                      </div>
                      <span className="text-[9px] font-black text-orange-800 uppercase px-2 py-0.5 rounded-full bg-orange-100 border border-orange-200">
                        EXPECTED
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Operational Expenditures */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-extrabold text-slate-900 text-base">
              Operational Expenditures ({filteredExpenses.length})
            </h3>
            <p className="text-xs text-slate-400">
              Marketing campaigns, professional media shoots, site logistics, and co-broker splits
            </p>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={expenseCategoryFilter}
              onChange={(e) => setExpenseCategoryFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 outline-none focus:border-orange-500"
            >
              <option value="All">All Categories</option>
              <option value="ads">Ads (Meta / Google)</option>
              <option value="photography">Photography & Drone</option>
              <option value="fuel">Fuel & Site Logistics</option>
              <option value="brokerage payout">Brokerage Payout</option>
              <option value="other">Other Operations</option>
            </select>

            <button
              onClick={() => setIsExpenseModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-[#0B0F19] hover:bg-slate-800 text-white font-bold text-xs shadow-xs transition-colors"
            >
              + Log Expense
            </button>
          </div>
        </div>

        {filteredExpenses.length === 0 ? (
          <p className="text-xs text-slate-400 italic py-6 text-center">
            No expenses found.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredExpenses.map((exp) => (
              <div
                key={exp.id}
                className="py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/60 px-3 rounded-2xl transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-sm">
                      {exp.note}
                    </span>
                    <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 shrink-0">
                      {exp.category}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    Date: {formatDate(exp.date)} • Logged by: {exp.created_by_name || "Team"}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-black text-red-600 text-base">
                    -{formatNPR(exp.amount)}
                  </span>
                  <button
                    onClick={() => handleDeleteExpense(exp.id, exp.note)}
                    className="p-2 rounded-xl text-slate-300 hover:text-red-600 hover:bg-red-50 transition-colors"
                    title="Delete expense"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ExpenseModal
        isOpen={isExpenseModalOpen}
        onClose={() => setIsExpenseModalOpen(false)}
      />
    </div>
  );
}
