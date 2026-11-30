"use client";

import React from "react";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { Deal } from "@/types";
import { formatNPR } from "@/lib/formatters";

interface DealClosedConfirmModalProps {
  deal: Deal | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function DealClosedConfirmModal({
  deal,
  isOpen,
  onClose,
  onConfirm,
}: DealClosedConfirmModalProps) {
  if (!isOpen || !deal) return null;

  return (
    <div className="fixed inset-0 z-60 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border-2 border-orange-500 overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="p-6 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center mx-auto shadow-sm">
            <AlertTriangle className="w-8 h-8 text-orange-600" />
          </div>

          <div>
            <span className="text-xs font-black uppercase tracking-wider text-orange-600 bg-orange-50 px-3 py-1 rounded-full border border-orange-200">
              Mandatory Deal Confirmation
            </span>
            <h3 className="text-xl font-black text-gray-900 mt-2">
              Move Deal to Closed?
            </h3>
            <p className="text-xs text-gray-600 mt-1">
              You are about to finalize this deal for:
            </p>
            <div className="p-3 my-2 rounded-xl bg-orange-50/70 border border-orange-100 text-xs font-bold text-gray-900">
              {deal.property_title}
            </div>
          </div>

          {/* Business Impact Box */}
          <div className="text-left bg-neutral-50 rounded-2xl p-4 border border-gray-200 text-xs space-y-2">
            <div className="font-bold text-gray-800">Upon confirmation:</div>
            <ul className="space-y-1.5 text-gray-600 list-disc list-inside">
              <li>
                Property status will update to{" "}
                <strong className="text-blue-700">&quot;SOLD&quot;</strong>.
              </li>
              <li>
                Commission of{" "}
                <strong className="text-emerald-700 font-extrabold">
                  {formatNPR(deal.commission_amount)}
                </strong>{" "}
                will permanently move from Expected to{" "}
                <strong className="text-emerald-700">EARNED COMMISSION</strong>.
              </li>
              <li>
                Lalpurja ownership transfer and financial settlements will be logged in the permanent audit trail.
              </li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 rounded-xl border border-gray-200 text-gray-700 font-bold text-sm hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onConfirm();
                onClose();
              }}
              className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-extrabold text-sm shadow-md shadow-orange-500/20 active:scale-95 transition-all flex items-center justify-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Confirm & Close</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
