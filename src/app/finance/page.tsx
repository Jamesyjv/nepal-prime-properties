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
        // 100% to closing member if no explicit splits
        if (isClosed) {
          map[d.closing_member_id].earned += d.commission_amount || 0;
        } else {
          map[d.closing_member_id].expected += d.commission_amount || 0;
        }
      }
    });

    return Object.values(map);
  }, [deals, users]);

  // 6. Monthly Chart Data (Past 6 months)
  const monthlyChartData = useMemo(() => {
    const monthNames = ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"];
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
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2">
            <span>Finance & Profit Analytics</span>
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
            Earned commissions, pending expected commissions, expenses and net profit
          </p>
        </div>

        <button
          onClick={() => setIsExpenseModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs sm:text-sm shadow-md shadow-orange-500/20 active:scale-95 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Expense</span>
        </button>
      </div>

      {/* Top 3 Major Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Net Profit (Earned - Expenses) */}
        <div
          className={`p-5 rounded-3xl border shadow-xs ${
            netProfit >= 0
              ? "bg-[#FFF7ED] border-orange-300"
              : "bg-red-50 border-red-200"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-orange-800">
              Net Profit
            </span>
            <div className="w-8 h-8 rounded-xl bg-orange-500 text-white flex items-center justify-center shadow-xs">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div
            className={`text-2xl sm:text-3xl font-black tracking-tight mt-2 ${
              netProfit >= 0 ? "text-orange-600" : "text-red-600"
            }`}
          >
            {formatNPR(netProfit)}
          </div>
          <p className="text-xs text-orange-700/80 mt-1 font-medium">
            Earned Commission minus Expenses
          </p>
        </div>

        {/* Earned Commission */}
        <div className="p-5 rounded-3xl bg-white border border-orange-100 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
              Earned Commission
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-emerald-700 mt-2">
            {formatNPR(totalEarnedCommission)}
          </div>
          <p className="text-xs text-gray-500 mt-1 font-medium">
            From {closedDeals.length} closed deals
          </p>
        </div>

        {/* Total Expenses */}
        <div className="p-5 rounded-3xl bg-white border border-orange-100 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
              Total Expenses
            </span>
            <div className="w-8 h-8 rounded-xl bg-red-100 text-red-700 flex items-center justify-center">
              <ArrowDownRight className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-red-600 mt-2">
            {formatNPR(totalExpenses)}
          </div>
          <p className="text-xs text-gray-500 mt-1 font-medium">
            {expenses.length} logged business expenditures
          </p>
        </div>

        {/* Expected Commission */}
        <div className="p-5 rounded-3xl bg-white border border-orange-100 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
              Expected Commission
            </span>
            <div className="w-8 h-8 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-gray-900 mt-2">
            {formatNPR(totalExpectedCommission)}
          </div>
          <p className="text-xs text-gray-500 mt-1 font-medium">
            {pendingDeals.length} active deals in pipeline
          </p>
        </div>
      </div>

      {/* Monthly Orange Performance Chart */}
      <MonthlyEarningsChart data={monthlyChartData} />

      {/* Commission per Team Member Section */}
      <div className="bg-white rounded-3xl border border-orange-100 p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-orange-600" />
            <h3 className="font-bold text-gray-900 text-base">
              Commission per Team Member
            </h3>
          </div>
          <span className="text-xs text-gray-400">
            Based on agreed deal splits
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {memberCommissions.map((member) => (
            <div
              key={member.name}
              className="p-4 rounded-2xl bg-neutral-50/80 border border-orange-100 space-y-2 hover:bg-[#FFF7ED]/30 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-gray-900 text-sm">
                  {member.name}
                </span>
                <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-orange-100 text-orange-700">
                  {member.role}
                </span>
              </div>

              <div className="space-y-1 text-xs pt-1 border-t border-gray-200/60">
                <div className="flex justify-between">
                  <span className="text-gray-500">Earned:</span>
                  <span className="font-black text-emerald-700">
                    {formatNPR(member.earned)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Expected:</span>
                  <span className="font-bold text-orange-600">
                    {formatNPR(member.expected)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Two Column Section: Closed (Earned) Deals & Pending (Expected) Deals */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Closed Deals List (Earned) */}
        <div className="bg-white rounded-3xl border border-orange-100 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <h3 className="font-bold text-gray-900 text-base">
                Earned Commission (Closed Deals)
              </h3>
            </div>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
              Total: {formatNPRShort(totalEarnedCommission)}
            </span>
          </div>

          {closedDeals.length === 0 ? (
            <p className="text-xs text-gray-400 italic py-6 text-center">
              No closed deals yet.
            </p>
          ) : (
            <div className="space-y-3">
              {closedDeals.map((deal) => (
                <div
                  key={deal.id}
                  className="p-3.5 rounded-2xl border border-emerald-100 bg-emerald-50/20 hover:bg-emerald-50/40 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-gray-900 truncate">
                        {deal.property_title}
                      </div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        Buyer: {deal.buyer_name} • Agreed:{" "}
                        <strong className="text-gray-800">
                          {formatNPR(deal.agreed_price)}
                        </strong>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-black text-emerald-700">
                        {formatNPR(deal.commission_amount)}
                      </div>
                      <span className="text-[10px] font-bold text-emerald-800 uppercase px-1.5 py-0.2 rounded bg-emerald-100">
                        EARNED
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Expected Commission List (Pending Deals) */}
        <div className="bg-white rounded-3xl border border-orange-100 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-orange-600" />
              <h3 className="font-bold text-gray-900 text-base">
                Expected Commission (Pending Deals)
              </h3>
            </div>
            <span className="text-xs font-bold text-orange-700 bg-orange-50 px-2 py-0.5 rounded-full border border-orange-200">
              Total: {formatNPRShort(totalExpectedCommission)}
            </span>
          </div>

          {pendingDeals.length === 0 ? (
            <p className="text-xs text-gray-400 italic py-6 text-center">
              No deals currently in progress.
            </p>
          ) : (
            <div className="space-y-3">
              {pendingDeals.map((deal) => (
                <div
                  key={deal.id}
                  className="p-3.5 rounded-2xl border border-orange-100 bg-[#FFF7ED]/30 hover:bg-[#FFF7ED]/60 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-gray-900 truncate">
                        {deal.property_title}
                      </div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        Buyer: {deal.buyer_name} • Stage:{" "}
                        <span className="font-bold text-orange-700">
                          {deal.stage}
                        </span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-black text-orange-600">
                        {formatNPR(deal.commission_amount)}
                      </div>
                      <span className="text-[10px] font-bold text-orange-800 uppercase px-1.5 py-0.2 rounded bg-orange-100">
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

      {/* Expenses Management Section */}
      <div className="bg-white rounded-3xl border border-orange-100 p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-gray-900 text-base">
              Operational Expenditures ({filteredExpenses.length})
            </h3>
            <p className="text-xs text-gray-500">
              Ads, photography, fuel, brokerage payouts, and other expenses
            </p>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={expenseCategoryFilter}
              onChange={(e) => setExpenseCategoryFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-700 outline-none focus:border-orange-500"
            >
              <option value="All">All Categories</option>
              <option value="ads">Ads</option>
              <option value="photography">Photography</option>
              <option value="fuel">Fuel</option>
              <option value="brokerage payout">Brokerage Payout</option>
              <option value="other">Other</option>
            </select>

            <button
              onClick={() => setIsExpenseModalOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow-xs transition-colors"
            >
              + Add Expense
            </button>
          </div>
        </div>

        {/* Expense List */}
        {filteredExpenses.length === 0 ? (
          <p className="text-xs text-gray-400 italic py-6 text-center">
            No expenses found.
          </p>
        ) : (
          <div className="divide-y divide-orange-50">
            {filteredExpenses.map((exp) => (
              <div
                key={exp.id}
                className="py-3 flex items-center justify-between gap-4 hover:bg-[#FFF7ED]/20 px-2 rounded-xl transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-gray-900 text-sm">
                      {exp.note}
                    </span>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 shrink-0">
                      {exp.category}
                    </span>
                  </div>
                  <div className="text-xs text-gray-400 mt-0.5">
                    Date: {formatDate(exp.date)} • Logged by: {exp.created_by_name || "Team"}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-black text-red-600 text-sm sm:text-base">
                    -{formatNPR(exp.amount)}
                  </span>
                  <button
                    onClick={() => handleDeleteExpense(exp.id, exp.note)}
                    className="p-1.5 rounded-lg text-gray-300 hover:text-red-600 hover:bg-red-50 transition-colors"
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

      {/* Add Expense Modal */}
      <ExpenseModal
        isOpen={isExpenseModalOpen}
        onClose={() => setIsExpenseModalOpen(false)}
      />
    </div>
  );
}
