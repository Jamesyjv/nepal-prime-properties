"use client";

import React, { useState } from "react";
import { X, ArrowDownRight, ArrowUpRight, Building2, User } from "lucide-react";
import { FinanceAccount, TransactionType } from "@/types";
import { useApp } from "@/context/AppContext";
import { formatNPR } from "@/lib/formatters";

interface ExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialAccount?: FinanceAccount;
  initialType?: TransactionType;
}

export function ExpenseModal({
  isOpen,
  onClose,
  initialAccount = "company",
  initialType = "expense",
}: ExpenseModalProps) {
  const { addExpense, deals } = useApp();

  const [account, setAccount] = useState<FinanceAccount>(initialAccount);
  const [type, setType] = useState<TransactionType>(initialType);
  const [category, setCategory] = useState<string>(
    initialType === "income" ? "deal commission" : "ads"
  );
  const [amount, setAmount] = useState<number>(0);
  const [date, setDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );
  const [paymentMethod, setPaymentMethod] = useState<
    "Bank Transfer" | "eSewa" | "Khalti" | "Cash" | "Cheque" | "Other"
  >("Bank Transfer");
  const [dealId, setDealId] = useState<string>("");
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  // Change category options based on account & transaction type
  const handleTypeChange = (newType: TransactionType) => {
    setType(newType);
    if (newType === "income") {
      setCategory(account === "company" ? "deal commission" : "founder salary");
    } else {
      setCategory(account === "company" ? "ads" : "personal living");
    }
  };

  const handleAccountChange = (newAccount: FinanceAccount) => {
    setAccount(newAccount);
    if (type === "income") {
      setCategory(newAccount === "company" ? "deal commission" : "founder salary");
    } else {
      setCategory(newAccount === "company" ? "ads" : "personal living");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!amount || amount <= 0) {
      setError("Please enter a valid transaction amount in NPR.");
      return;
    }
    if (!note.trim()) {
      setError("Please describe the transaction in the note field.");
      return;
    }

    setIsSubmitting(true);

    try {
      const selectedDeal = dealId ? deals.find((d) => d.id === dealId) : null;

      await addExpense({
        type,
        account,
        category,
        amount: Number(amount),
        date,
        payment_method: paymentMethod,
        deal_id: dealId || undefined,
        deal_title: selectedDeal?.property_title || undefined,
        note: note.trim(),
      });
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to record transaction");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200 my-4 max-h-[92vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center shadow-md ${
                type === "income"
                  ? "bg-emerald-600 text-white shadow-emerald-500/20"
                  : "bg-red-600 text-white shadow-red-500/20"
              }`}
            >
              {type === "income" ? (
                <ArrowUpRight className="w-5 h-5" />
              ) : (
                <ArrowDownRight className="w-5 h-5" />
              )}
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-900">
                {type === "income" ? "Log Income / Revenue" : "Log Expense / Cost"}
              </h2>
              <p className="text-xs text-slate-500">
                {account === "company"
                  ? "Nepal Prime Properties (Company P&L)"
                  : "Personal Executive Ledger"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
              {error}
            </div>
          )}

          {/* 1. Account Scope Selector (Company NPP vs Personal) */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-slate-600 mb-1.5">
              Target Entity / Account *
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleAccountChange("company")}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl border-2 text-xs font-black transition-all ${
                  account === "company"
                    ? "bg-[#0B0F19] text-white border-slate-900 shadow-md shadow-slate-900/20"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                }`}
              >
                <Building2 className="w-4 h-4 text-orange-400" />
                <span>🏢 Nepal Prime Properties</span>
              </button>
              <button
                type="button"
                onClick={() => handleAccountChange("personal")}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl border-2 text-xs font-black transition-all ${
                  account === "personal"
                    ? "bg-orange-500 text-white border-orange-600 shadow-md shadow-orange-500/20"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                }`}
              >
                <User className="w-4 h-4 text-white" />
                <span>👤 Personal Account</span>
              </button>
            </div>
          </div>

          {/* 2. Flow Toggle: Income vs Expense */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-slate-600 mb-1.5">
              Transaction Flow *
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleTypeChange("expense")}
                className={`flex items-center justify-center gap-2 py-2 px-3 rounded-xl border text-xs font-extrabold transition-all ${
                  type === "expense"
                    ? "bg-red-50 text-red-700 border-red-300 ring-2 ring-red-200"
                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-red-500" />
                <span>Expense / Outflow (खर्च)</span>
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange("income")}
                className={`flex items-center justify-center gap-2 py-2 px-3 rounded-xl border text-xs font-extrabold transition-all ${
                  type === "income"
                    ? "bg-emerald-50 text-emerald-800 border-emerald-300 ring-2 ring-emerald-200"
                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Income / Inflow (आम्दानी)</span>
              </button>
            </div>
          </div>

          {/* 3. Category Dropdown (Context-aware) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-semibold outline-none focus:border-orange-500"
              >
                {account === "company" && type === "expense" && (
                  <>
                    <option value="ads">Marketing & Meta/Google Ads</option>
                    <option value="photography">Photography & Drone Media</option>
                    <option value="fuel">Fuel & Site Logistics Travel</option>
                    <option value="office rent">Office Rent & Utilities</option>
                    <option value="brokerage payout">Brokerage Referral Payout</option>
                    <option value="staff & payouts">Staff & Team Commission Payout</option>
                    <option value="legal & documentation">Legal, Taxes & Documentation</option>
                    <option value="software & tech">Software & Tech Subscriptions</option>
                    <option value="other">Other Operations Cost</option>
                  </>
                )}

                {account === "company" && type === "income" && (
                  <>
                    <option value="deal commission">Direct Deal Commission</option>
                    <option value="consultancy">Property Consultancy Fee</option>
                    <option value="valuation & docs">Valuation & Documentation</option>
                    <option value="listing fee">Premium Listing Retainer</option>
                    <option value="marketing retainer">Marketing Retainer Fee</option>
                    <option value="other">Other Company Income</option>
                  </>
                )}

                {account === "personal" && type === "expense" && (
                  <>
                    <option value="personal living">Living & Home Maintenance</option>
                    <option value="personal food">Food, Dining & Groceries</option>
                    <option value="personal vehicle">Personal Vehicle Fuel & Care</option>
                    <option value="personal family">Family & Personal Support</option>
                    <option value="personal health">Health, Medical & Wellness</option>
                    <option value="personal investment">Personal Savings & Investment</option>
                    <option value="other">Other Personal Expense</option>
                  </>
                )}

                {account === "personal" && type === "income" && (
                  <>
                    <option value="founder salary">Founder Salary & Executive Draw</option>
                    <option value="deal commission">Personal Commission Share</option>
                    <option value="investment return">Investment & Interest Return</option>
                    <option value="other">Other Personal Inflow</option>
                  </>
                )}
              </select>
            </div>

            {/* Payment Method */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Payment Channel *
              </label>
              <select
                value={paymentMethod}
                onChange={(e) =>
                  setPaymentMethod(
                    e.target.value as "Bank Transfer" | "eSewa" | "Khalti" | "Cash" | "Cheque" | "Other"
                  )
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-semibold outline-none focus:border-orange-500"
              >
                <option value="Bank Transfer">Bank Transfer (Nabil, Global, etc.)</option>
                <option value="eSewa">eSewa Wallet</option>
                <option value="Khalti">Khalti Wallet</option>
                <option value="Cash">Cash (नगद)</option>
                <option value="Cheque">Bank Cheque</option>
                <option value="Other">Other Mode</option>
              </select>
            </div>
          </div>

          {/* 4. Amount (NPR) & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Amount (NPR) *
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-2.5 text-xs font-black text-slate-400">
                  NPR
                </span>
                <input
                  type="number"
                  min="100"
                  step="100"
                  required
                  placeholder="e.g. 25000"
                  value={amount || ""}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full pl-13 pr-3.5 py-2 rounded-xl border border-slate-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-sm font-black outline-none transition-all"
                />
              </div>
              {amount > 0 && (
                <p className="text-[11px] text-orange-600 font-bold mt-1">
                  Formatted: {formatNPR(amount)}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Date *
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-sm outline-none transition-all"
              />
            </div>
          </div>

          {/* 5. Optional Deal Association (Company only) */}
          {account === "company" && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Linked Deal / Property Asset (Optional)
              </label>
              <select
                value={dealId}
                onChange={(e) => setDealId(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium outline-none focus:border-orange-500"
              >
                <option value="">-- General NPP Operations (No Specific Deal) --</option>
                {deals.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.property_title} ({d.buyer_name} • {d.stage})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* 6. Description / Note */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Description / Memo *
            </label>
            <textarea
              rows={2}
              required
              placeholder={
                type === "income"
                  ? "e.g. Received consultancy fee for Bhaisepati commercial land valuation..."
                  : "e.g. Paid Meta Ads campaign bill for Budhanilkantha Villa listings..."
              }
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-xs sm:text-sm outline-none transition-all resize-none"
            />
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs sm:text-sm hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className={`px-6 py-2.5 rounded-xl text-white font-extrabold text-xs sm:text-sm shadow-md active:scale-95 transition-all disabled:opacity-50 ${
                type === "income"
                  ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/25"
                  : "bg-red-600 hover:bg-red-700 shadow-red-600/25"
              }`}
            >
              {isSubmitting
                ? "Recording..."
                : type === "income"
                ? "Record Income (+)"
                : "Record Expense (-)"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
