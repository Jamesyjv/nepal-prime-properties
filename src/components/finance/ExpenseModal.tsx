"use client";

import React, { useState } from "react";
import { X, DollarSign, Calendar, Tag, FileText } from "lucide-react";
import { ExpenseCategory } from "@/types";
import { useApp } from "@/context/AppContext";
import { formatNPR } from "@/lib/formatters";

interface ExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ExpenseModal({ isOpen, onClose }: ExpenseModalProps) {
  const { addExpense } = useApp();

  const [category, setCategory] = useState<ExpenseCategory>("ads");
  const [amount, setAmount] = useState<number>(0);
  const [date, setDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!amount || amount <= 0) {
      setError("Please enter a valid expense amount in NPR.");
      return;
    }
    if (!note.trim()) {
      setError("Please describe the expense in the note field.");
      return;
    }

    setIsSubmitting(true);

    try {
      await addExpense({
        category,
        amount: Number(amount),
        date,
        note: note.trim(),
      });
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to log expense");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-orange-100 overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-5 border-b border-orange-100 bg-[#FFF7ED]/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-orange-500 text-white flex items-center justify-center shadow-sm">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Record Operational Expense</h2>
              <p className="text-xs text-gray-500">Ads, Photography, Fuel, Brokerage Payouts</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Expense Category *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-semibold outline-none focus:border-orange-500"
            >
              <option value="ads">Ads (Facebook, Meta, Google campaigns)</option>
              <option value="photography">Photography & Drone Shoots</option>
              <option value="fuel">Fuel & Site Visit Travel</option>
              <option value="brokerage payout">Brokerage Payout (Co-broker splits)</option>
              <option value="other">Other Operations</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Amount (NPR) *
            </label>
            <input
              type="number"
              min="100"
              step="100"
              required
              placeholder="e.g. 15000"
              value={amount || ""}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-sm font-black outline-none transition-all"
            />
            {amount > 0 && (
              <p className="text-[11px] text-orange-600 font-bold mt-1">
                {formatNPR(amount)}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Date *
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-sm outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Description / Receipt Note *
            </label>
            <textarea
              rows={3}
              required
              placeholder="e.g. Paid Meta Ads bill for Bhaisepati & Sanepa listings..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-sm outline-none transition-all resize-none"
            />
          </div>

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
              {isSubmitting ? "Saving..." : "Record Expense"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
