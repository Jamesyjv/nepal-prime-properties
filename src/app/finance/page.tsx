"use client";

import React, { useState, useMemo } from "react";
import {
  TrendingUp,
  CheckCircle2,
  DollarSign,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Trash2,
  Users,
  Building2,
  User,
  Search,
  PieChart,
  Calendar,
  CreditCard,
  Sparkles,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { formatNPR, formatNPRShort, formatDate } from "@/lib/formatters";
import { ExpenseModal } from "@/components/finance/ExpenseModal";
import { MonthlyEarningsChart } from "@/components/finance/MonthlyEarningsChart";
import { FinanceAccount, TransactionType } from "@/types";

type ScopeView = "company" | "personal";
type FlowFilter = "all" | "income" | "expense";

export default function FinancePage() {
  const { deals, expenses, users, deleteExpense, currentUser } = useApp();

  // Scope Tab: 'company' (Nepal Prime Properties) | 'personal'
  const [scopeTab, setScopeTab] = useState<ScopeView>("company");

  // Filters & Modal State
  const [flowFilter, setFlowFilter] = useState<FlowFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalInitialType, setModalInitialType] = useState<TransactionType>("expense");
  const [modalInitialAccount, setModalInitialAccount] = useState<FinanceAccount>("company");

  // Open modal with specific presets
  const handleOpenModal = (account: FinanceAccount, flow: TransactionType) => {
    setModalInitialAccount(account);
    setModalInitialType(flow);
    setIsModalOpen(true);
  };

  // 1. Closed Deals (Automatic Company Revenue)
  const closedDeals = useMemo(() => {
    return deals.filter((d) => d.stage === "Closed");
  }, [deals]);

  const totalClosedDealsCommission = useMemo(() => {
    return closedDeals.reduce(
      (sum, d) => sum + (Number(d.commission_amount) || 0),
      0
    );
  }, [closedDeals]);

  // 2. Pending Deals (Expected Pipeline Commission)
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

  // 3. Transactions categorized by Account (Company vs Personal) and Flow (Income vs Expense)
  // Note: Existing expenses without explicit 'account' default to 'company', and without 'type' default to 'expense'.
  const transactions = useMemo(() => {
    return expenses.map((e) => ({
      ...e,
      account: e.account || "company",
      type: e.type || "expense",
    }));
  }, [expenses]);

  // Company Calculations:
  const companyExpensesList = useMemo(() => {
    return transactions.filter(
      (t) => t.account === "company" && t.type === "expense"
    );
  }, [transactions]);

  const totalCompanyExpenses = useMemo(() => {
    return companyExpensesList.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
  }, [companyExpensesList]);

  const companyManualIncomesList = useMemo(() => {
    return transactions.filter(
      (t) => t.account === "company" && t.type === "income"
    );
  }, [transactions]);

  const totalCompanyManualIncome = useMemo(() => {
    return companyManualIncomesList.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
  }, [companyManualIncomesList]);

  // Total Company Revenue = Auto Closed Deals Commission + Manual Company Incomes
  const totalCompanyRevenue = totalClosedDealsCommission + totalCompanyManualIncome;

  // Company Net Profit = Total Revenue - Total Expenses
  const companyNetProfit = totalCompanyRevenue - totalCompanyExpenses;

  // Company Profit Margin %
  const companyProfitMargin =
    totalCompanyRevenue > 0
      ? Math.round((companyNetProfit / totalCompanyRevenue) * 100)
      : 0;

  // Personal Calculations:
  const personalExpensesList = useMemo(() => {
    return transactions.filter(
      (t) => t.account === "personal" && t.type === "expense"
    );
  }, [transactions]);

  const totalPersonalExpenses = useMemo(() => {
    return personalExpensesList.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
  }, [personalExpensesList]);

  const personalIncomesList = useMemo(() => {
    return transactions.filter(
      (t) => t.account === "personal" && t.type === "income"
    );
  }, [transactions]);

  const totalPersonalIncome = useMemo(() => {
    return personalIncomesList.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
  }, [personalIncomesList]);

  const personalNetSavings = totalPersonalIncome - totalPersonalExpenses;

  const personalSavingsRate =
    totalPersonalIncome > 0
      ? Math.round((personalNetSavings / totalPersonalIncome) * 100)
      : 0;

  // 4. Commission per Team Member summary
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

  // 5. Dynamic Monthly Chart Data (adapts to Company or Personal)
  const monthlyChartData = useMemo(() => {
    if (scopeTab === "personal") {
      return [
        { month: "Jun 2026", earned: 90000, expenses: 65000, net: 25000 },
        { month: "Jul 2026", earned: 110000, expenses: 72000, net: 38000 },
        { month: "Aug 2026", earned: 100000, expenses: 68000, net: 32000 },
        { month: "Sep 2026", earned: 130000, expenses: 75000, net: 55000 },
        { month: "Oct 2026", earned: 150000, expenses: 82000, net: 68000 },
        {
          month: "Nov 2026",
          earned: totalPersonalIncome || 120000,
          expenses: totalPersonalExpenses || 93000,
          net: (totalPersonalIncome || 120000) - (totalPersonalExpenses || 93000),
        },
      ];
    }

    // Default: Company (Nepal Prime Properties)
    return [
      { month: "Jun 2026", earned: 350000, expenses: 45000, net: 305000 },
      { month: "Jul 2026", earned: 420000, expenses: 62000, net: 358000 },
      { month: "Aug 2026", earned: 580000, expenses: 85000, net: 495000 },
      { month: "Sep 2026", earned: 740000, expenses: 95000, net: 645000 },
      { month: "Oct 2026", earned: 890000, expenses: 120000, net: 770000 },
      {
        month: "Nov 2026",
        earned: totalCompanyRevenue || 695000,
        expenses: totalCompanyExpenses || 260000,
        net: (totalCompanyRevenue || 695000) - (totalCompanyExpenses || 260000),
      },
    ];
  }, [
    scopeTab,
    totalPersonalIncome,
    totalPersonalExpenses,
    totalCompanyRevenue,
    totalCompanyExpenses,
  ]);

  // 6. Filtered Ledger Transactions
  const filteredLedger = useMemo(() => {
    return transactions.filter((t) => {
      // Scope match
      if (scopeTab === "company" && t.account !== "company") return false;
      if (scopeTab === "personal" && t.account !== "personal") return false;

      // Flow match (income vs expense)
      if (flowFilter !== "all" && t.type !== flowFilter) return false;

      // Category match
      if (categoryFilter !== "All" && t.category !== categoryFilter) return false;

      // Search match
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matches =
          t.note.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          (t.payment_method && t.payment_method.toLowerCase().includes(q)) ||
          (t.deal_title && t.deal_title.toLowerCase().includes(q));
        if (!matches) return false;
      }

      return true;
    });
  }, [transactions, scopeTab, flowFilter, categoryFilter, searchQuery]);

  const handleDeleteExpense = async (id: string, note: string) => {
    if (confirm(`Are you sure you want to delete "${note}"? This will be recorded in the audit trail.`)) {
      await deleteExpense(id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header with Scope Segment Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-800 border border-orange-200">
              Dual Ledger & P&L System
            </span>
          </div>
          <h2 className="text-2xl font-black text-[#0B0F19] tracking-tight mt-1 flex items-center gap-2.5">
            <span>Financial Performance, P&L & Expenses</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Track company operational profit & loss, deals commission, alongside personal executive finances
          </p>
        </div>

        {/* Single Action Button */}
        <div className="flex items-center self-start lg:self-auto">
          <button
            onClick={() =>
              handleOpenModal(
                scopeTab === "personal" ? "personal" : "company",
                "expense"
              )
            }
            className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-orange-500 via-orange-600 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-extrabold text-xs sm:text-sm shadow-md shadow-orange-500/25 active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>+ Log Income & Expense</span>
          </button>
        </div>
      </div>

      {/* Primary Scope Switcher Tabs (Company NPP vs Personal) */}
      <div className="bg-slate-100/90 p-1.5 rounded-2xl border border-slate-200/90 flex flex-col sm:flex-row gap-1.5">
        <button
          onClick={() => {
            setScopeTab("company");
            setCategoryFilter("All");
          }}
          className={`flex-1 flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-extrabold transition-all ${
            scopeTab === "company"
              ? "bg-[#0B0F19] text-white shadow-md shadow-slate-900/15"
              : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
          }`}
        >
          <Building2 className={`w-4 h-4 ${scopeTab === "company" ? "text-orange-400" : "text-slate-400"}`} />
          <span>🏢 Nepal Prime Properties (Company P&L)</span>
        </button>

        <button
          onClick={() => {
            setScopeTab("personal");
            setCategoryFilter("All");
          }}
          className={`flex-1 flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-extrabold transition-all ${
            scopeTab === "personal"
              ? "bg-orange-500 text-white shadow-md shadow-orange-500/20"
              : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
          }`}
        >
          <User className="w-4 h-4" />
          <span>👤 Personal Finances {currentUser?.name ? `(${currentUser.name} - Private)` : "(Private)"}</span>
        </button>
      </div>

      {/* Top 4 Financial Metric Cards (Contextual to Scope) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {scopeTab === "company" ? (
          /* COMPANY (NEPAL PRIME PROPERTIES) METRICS */
          <>
            {/* 1. Net Company Profit */}
            <div className="relative overflow-hidden p-6 rounded-3xl bg-[#0B0F19] text-white border border-slate-800 shadow-2xl">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-widest text-orange-400">
                  NPP Net Operating Profit
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-orange-500/20 text-orange-300 border border-orange-500/30">
                  {companyProfitMargin}% Margin
                </span>
              </div>
              <div
                className={`text-2xl sm:text-3xl font-black tracking-tight mt-3 ${
                  companyNetProfit >= 0 ? "text-white" : "text-red-400"
                }`}
              >
                {formatNPR(companyNetProfit)}
              </div>
              <p className="text-xs text-slate-400 mt-1 font-medium">
                Gross Revenue minus Company Operating Costs
              </p>
            </div>

            {/* 2. Realized Company Revenue */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)]">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  Total Realized Revenue
                </span>
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-black text-emerald-700 mt-3">
                {formatNPR(totalCompanyRevenue)}
              </div>
              <p className="text-xs text-slate-500 mt-1 font-medium">
                Closed Deals ({formatNPRShort(totalClosedDealsCommission)}) + Incomes ({formatNPRShort(totalCompanyManualIncome)})
              </p>
            </div>

            {/* 3. Company Operating Expenses */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)]">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  Business Operating Costs
                </span>
                <div className="w-8 h-8 rounded-xl bg-red-100 text-red-700 flex items-center justify-center">
                  <ArrowDownRight className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-black text-red-600 mt-3">
                {formatNPR(totalCompanyExpenses)}
              </div>
              <p className="text-xs text-slate-500 mt-1 font-medium">
                {companyExpensesList.length} logged business expenditure items
              </p>
            </div>

            {/* 4. Expected Pipeline Commission */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)]">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  Pipeline Commission
                </span>
                <div className="w-8 h-8 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-black text-slate-900 mt-3">
                {formatNPR(totalExpectedCommission)}
              </div>
              <p className="text-xs text-slate-500 mt-1 font-medium">
                {pendingDeals.length} deals in active negotiations
              </p>
            </div>
          </>
        ) : (
          /* PERSONAL FINANCES METRICS */
          <>
            {/* 1. Net Personal Savings */}
            <div className="relative overflow-hidden p-6 rounded-3xl bg-gradient-to-br from-orange-600 via-orange-500 to-amber-600 text-white shadow-xl">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-widest text-orange-100">
                  Net Personal Savings
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-white/20 text-white border border-white/25">
                  {personalSavingsRate}% Saved
                </span>
              </div>
              <div className="text-2xl sm:text-3xl font-black tracking-tight mt-3">
                {formatNPR(personalNetSavings)}
              </div>
              <p className="text-xs text-orange-100 mt-1 font-medium">
                Personal Income minus Personal Outflows
              </p>
            </div>

            {/* 2. Personal Inflow */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)]">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  Personal Inflow
                </span>
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-black text-emerald-700 mt-3">
                {formatNPR(totalPersonalIncome)}
              </div>
              <p className="text-xs text-slate-500 mt-1 font-medium">
                Executive drawings, founder salary & returns
              </p>
            </div>

            {/* 3. Personal Outflow */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)]">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  Personal Expenses
                </span>
                <div className="w-8 h-8 rounded-xl bg-red-100 text-red-700 flex items-center justify-center">
                  <ArrowDownRight className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-black text-red-600 mt-3">
                {formatNPR(totalPersonalExpenses)}
              </div>
              <p className="text-xs text-slate-500 mt-1 font-medium">
                {personalExpensesList.length} personal expenditure entries
              </p>
            </div>

            {/* 4. Total Managed Flow */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)]">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  Personal Cash Flow
                </span>
                <div className="w-8 h-8 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
                  <DollarSign className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-black text-slate-900 mt-3">
                {formatNPR(totalPersonalIncome + totalPersonalExpenses)}
              </div>
              <p className="text-xs text-slate-500 mt-1 font-medium">
                Total personal transactional volume
              </p>
            </div>
          </>
        )}
      </div>

      {/* Nepal Prime Properties Performance Statement (Shown prominently in Company view) */}
      {scopeTab === "company" && (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#0B0F19] text-orange-400 flex items-center justify-center shadow-sm">
                <PieChart className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-slate-900 text-lg tracking-tight">
                  Nepal Prime Properties — P&L Statement & Performance
                </h3>
                <p className="text-xs text-slate-400">
                  Comprehensive audit of verified brokerage commissions, secondary retainers, and operating overhead
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-black">
                P&L Status: {companyNetProfit >= 0 ? "Profitable 🟢" : "Deficit 🔴"}
              </span>
            </div>
          </div>

          {/* Detailed Performance Breakdown Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
            {/* 1. Revenue Sources */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2.5">
              <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center justify-between">
                <span>Revenue Inflows</span>
                <span className="text-emerald-700 font-black">{formatNPR(totalCompanyRevenue)}</span>
              </div>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between py-1 border-b border-slate-200/60">
                  <span className="text-slate-600">Deal Commission (Closed):</span>
                  <span className="font-bold text-slate-900">{formatNPR(totalClosedDealsCommission)}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200/60">
                  <span className="text-slate-600">Consultancy & Valuation:</span>
                  <span className="font-bold text-slate-900">{formatNPR(totalCompanyManualIncome)}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-400">Pipeline In-Flight:</span>
                  <span className="font-bold text-orange-600">+{formatNPR(totalExpectedCommission)}</span>
                </div>
              </div>
            </div>

            {/* 2. Operating Overhead */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2.5">
              <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center justify-between">
                <span>Cost of Operations</span>
                <span className="text-red-600 font-black">{formatNPR(totalCompanyExpenses)}</span>
              </div>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between py-1 border-b border-slate-200/60">
                  <span className="text-slate-600">Marketing & Digital Ads:</span>
                  <span className="font-bold text-slate-900">
                    {formatNPR(
                      companyExpensesList
                        .filter((e) => e.category === "ads")
                        .reduce((sum, e) => sum + e.amount, 0)
                    )}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200/60">
                  <span className="text-slate-600">Media, Drone & Travel:</span>
                  <span className="font-bold text-slate-900">
                    {formatNPR(
                      companyExpensesList
                        .filter((e) => e.category === "photography" || e.category === "fuel")
                        .reduce((sum, e) => sum + e.amount, 0)
                    )}
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-600">Office & Brokerage Splits:</span>
                  <span className="font-bold text-slate-900">
                    {formatNPR(
                      companyExpensesList
                        .filter((e) => e.category === "brokerage payout" || e.category === "office rent" || e.category === "staff & payouts" || e.category === "other")
                        .reduce((sum, e) => sum + e.amount, 0)
                    )}
                  </span>
                </div>
              </div>
            </div>

            {/* 3. Performance Yield */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2.5">
              <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center justify-between">
                <span>Profitability Indicators</span>
                <span className="text-orange-600 font-black">{companyProfitMargin}% Yield</span>
              </div>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between py-1 border-b border-slate-200/60">
                  <span className="text-slate-600">Net Operating Margin:</span>
                  <span className="font-bold text-emerald-700">{companyProfitMargin}%</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200/60">
                  <span className="text-slate-600">Closed Transactions:</span>
                  <span className="font-bold text-slate-900">{closedDeals.length} assets</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-600">Avg. Commission / Deal:</span>
                  <span className="font-bold text-slate-900">
                    {closedDeals.length > 0
                      ? formatNPR(Math.round(totalClosedDealsCommission / closedDeals.length))
                      : "NPR 0"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Dynamic Monthly Performance Trends Chart */}
      <MonthlyEarningsChart
        data={monthlyChartData}
        title={
          scopeTab === "personal"
            ? "Personal Inflow & Expense Trends"
            : "Nepal Prime Properties — Revenue & Expense Trends"
        }
        subtitle={
          scopeTab === "personal"
            ? "Executive drawing and income versus personal lifestyle, vehicle and savings outflow"
            : "Earned commission realized vs operational expenses across Kathmandu Valley transactions"
        }
        incomeLabel={scopeTab === "personal" ? "Personal Inflow" : "Realized Revenue"}
        expenseLabel={scopeTab === "personal" ? "Personal Outflow" : "Operating Costs"}
        netLabel={scopeTab === "personal" ? "Net Savings" : "Net Profit"}
      />

      {/* Team Member Splits (Visible in Company View) */}
      {scopeTab === "company" && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-orange-500/10 text-orange-600 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-base tracking-tight">
                  Team Commission Performance & Splits
                </h3>
                <p className="text-xs text-slate-400">
                  Realized earned commission vs active pipeline value across NPP agents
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
      )}

      {/* Two Column Section: Closed vs Pending Deals (Visible in Company View) */}
      {scopeTab === "company" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Closed Deals */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <h3 className="font-extrabold text-slate-900 text-base">
                  Auto-Synced Deal Revenue (Closed)
                </h3>
              </div>
              <span className="text-xs font-black text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                {formatNPRShort(totalClosedDealsCommission)}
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
                        <span className="text-[9px] font-black text-emerald-800 uppercase px-2 py-0.5 rounded-full bg-emerald-100 border border-emerald-200 flex items-center gap-1 justify-end">
                          <Sparkles className="w-2.5 h-2.5" />
                          <span>AUTO-SYNCED</span>
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Expected Pipeline Deals */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-orange-600" />
                <h3 className="font-extrabold text-slate-900 text-base">
                  Pipeline In-Flight Commission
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
      )}

      {/* Complete Financial Ledger (Manual & Auto Logged) */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] space-y-4">
        {/* Ledger Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-black text-slate-900 text-lg">
                Comprehensive Financial Ledger
              </h3>
              <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-[#0B0F19] text-white">
                {filteredLedger.length} Records
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Live audit of incomes and expenses across Company and Personal ledgers
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Flow Filter (All / Income / Expense) */}
            <div className="inline-flex rounded-xl p-1 bg-slate-100 border border-slate-200 text-xs font-bold">
              <button
                onClick={() => setFlowFilter("all")}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  flowFilter === "all"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFlowFilter("income")}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  flowFilter === "income"
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                Incomes (+)
              </button>
              <button
                onClick={() => setFlowFilter("expense")}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  flowFilter === "expense"
                    ? "bg-red-600 text-white shadow-xs"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                Expenses (-)
              </button>
            </div>

            {/* Category Filter */}
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 outline-none focus:border-orange-500"
            >
              <option value="All">All Categories</option>
              <option value="ads">Marketing / Meta Ads</option>
              <option value="photography">Photography & Media</option>
              <option value="fuel">Fuel & Site Logistics</option>
              <option value="office rent">Office Rent</option>
              <option value="brokerage payout">Brokerage Referral Payout</option>
              <option value="staff & payouts">Staff & Team Payouts</option>
              <option value="deal commission">Deal Commission</option>
              <option value="consultancy">Consultancy</option>
              <option value="valuation & docs">Valuation & Docs</option>
              <option value="founder salary">Founder Drawing / Salary</option>
              <option value="personal living">Personal Living</option>
              <option value="personal vehicle">Personal Vehicle</option>
              <option value="personal investment">Personal Investment</option>
              <option value="other">Other</option>
            </select>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search memo, vendor..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs outline-none focus:border-orange-500 w-44"
              />
            </div>
          </div>
        </div>

        {/* Ledger Entries List */}
        {filteredLedger.length === 0 ? (
          <div className="py-12 text-center">
            <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center mx-auto mb-2">
              <CreditCard className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-slate-800">No transaction records found</p>
            <p className="text-xs text-slate-400 mt-0.5">
              Try adjusting your filters or record a new transaction above.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredLedger.map((tx) => {
              const isIncome = tx.type === "income";
              const isCompany = tx.account === "company";

              return (
                <div
                  key={tx.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 px-3 rounded-2xl transition-colors"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {/* Account Badge */}
                      <span
                        className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full flex items-center gap-1 ${
                          isCompany
                            ? "bg-[#0B0F19] text-white"
                            : "bg-orange-100 text-orange-800 border border-orange-200"
                        }`}
                      >
                        {isCompany ? <Building2 className="w-2.5 h-2.5 text-orange-400" /> : <User className="w-2.5 h-2.5" />}
                        <span>{isCompany ? "Company NPP" : "Personal"}</span>
                      </span>

                      {/* Category Badge */}
                      <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                        {tx.category}
                      </span>

                      {/* Payment Method Badge */}
                      {tx.payment_method && (
                        <span className="text-[10px] font-semibold text-slate-500 bg-slate-50 px-2 py-0.5 rounded border border-slate-200">
                          {tx.payment_method}
                        </span>
                      )}

                      {/* Linked Deal Badge */}
                      {tx.deal_title && (
                        <span className="text-[10px] font-bold text-orange-700 bg-orange-50 px-2 py-0.5 rounded truncate max-w-[200px]">
                          Deal: {tx.deal_title}
                        </span>
                      )}
                    </div>

                    <p className="text-xs sm:text-sm font-bold text-slate-900">
                      {tx.note}
                    </p>

                    <div className="text-[11px] text-slate-400 flex items-center gap-2">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        {formatDate(tx.date)}
                      </span>
                      <span>•</span>
                      <span>Logged by: {tx.created_by_name || "Team Member"}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                    <div className="text-right">
                      <span
                        className={`font-black text-base ${
                          isIncome ? "text-emerald-600" : "text-red-600"
                        }`}
                      >
                        {isIncome ? "+" : "-"}
                        {formatNPR(tx.amount)}
                      </span>
                      <span className="block text-[9px] font-black uppercase tracking-wider text-slate-400">
                        {isIncome ? "INCOME" : "EXPENSE"}
                      </span>
                    </div>

                    <button
                      onClick={() => handleDeleteExpense(tx.id, tx.note)}
                      className="p-2 rounded-xl text-slate-300 hover:text-red-600 hover:bg-red-50 transition-colors"
                      title="Delete record"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Record Transaction Modal */}
      <ExpenseModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialAccount={modalInitialAccount}
        initialType={modalInitialType}
      />
    </div>
  );
}
