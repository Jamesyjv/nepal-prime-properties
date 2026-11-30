"use client";

import React, { useState } from "react";
import { formatNPR } from "@/lib/formatters";

interface MonthlyData {
  month: string;
  earned: number;
  expenses: number;
  net: number;
}

interface MonthlyEarningsChartProps {
  data: MonthlyData[];
  title?: string;
  subtitle?: string;
  incomeLabel?: string;
  expenseLabel?: string;
  netLabel?: string;
}

export function MonthlyEarningsChart({
  data,
  title = "Monthly Revenue & Expenditure Trends",
  subtitle = "Earned commission realized vs operational expenses across Kathmandu Valley transactions",
  incomeLabel = "Revenue / Inflow",
  expenseLabel = "Expenses",
  netLabel = "Net Profit / Flow",
}: MonthlyEarningsChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const maxVal = Math.max(
    ...data.map((d) => Math.max(d.earned, d.expenses)),
    100000
  );

  return (
    <div className="bg-[#0B0F19] text-white rounded-3xl border border-slate-800 p-6 sm:p-7 shadow-2xl space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="text-[10px] font-black uppercase tracking-widest text-orange-400">
            Performance Analytics
          </div>
          <h3 className="font-black text-white text-lg tracking-tight mt-0.5">
            {title}
          </h3>
          <p className="text-xs text-slate-400">
            {subtitle}
          </p>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 text-xs font-bold bg-slate-900/90 border border-slate-800 px-3.5 py-1.5 rounded-full self-start sm:self-auto">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500 shadow-sm shadow-orange-500/50" />
            <span className="text-slate-200">{incomeLabel}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-600" />
            <span className="text-slate-400">{expenseLabel}</span>
          </div>
        </div>
      </div>

      {/* SVG Responsive Bar Chart */}
      <div className="pt-6 pb-2">
        <div className="grid grid-cols-6 gap-2 sm:gap-6 items-end h-56 border-b border-slate-800 px-2 sm:px-6">
          {data.map((item, idx) => {
            const earnedHeight = Math.max(
              Math.round((item.earned / maxVal) * 100),
              6
            );
            const expenseHeight = Math.max(
              Math.round((item.expenses / maxVal) * 100),
              6
            );

            const isHovered = hoveredIdx === idx;

            return (
              <div
                key={item.month}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="flex flex-col items-center justify-end h-full relative group cursor-pointer"
              >
                {/* Floating Tooltip */}
                {isHovered && (
                  <div className="absolute -top-20 z-20 bg-slate-900 border border-slate-700 text-white text-[11px] font-bold p-3 rounded-2xl shadow-2xl pointer-events-none whitespace-nowrap animate-in fade-in zoom-in-95 duration-150">
                    <div className="text-orange-400 font-black">{item.month}</div>
                    <div className="mt-1">{incomeLabel}: <span className="font-mono text-white">{formatNPR(item.earned)}</span></div>
                    <div className="text-slate-400">{expenseLabel}: <span className="font-mono">{formatNPR(item.expenses)}</span></div>
                    <div className="text-emerald-400 border-t border-slate-700 mt-1.5 pt-1.5 flex justify-between gap-3">
                      <span>{netLabel}:</span>
                      <span className="font-mono font-black">{formatNPR(item.net)}</span>
                    </div>
                  </div>
                )}

                {/* Bars Pair */}
                <div className="flex items-end gap-1.5 sm:gap-2.5 w-full justify-center">
                  {/* Earned Bar */}
                  <div
                    style={{ height: `${earnedHeight}%` }}
                    className={`w-4 sm:w-9 rounded-t-lg bg-gradient-to-t from-orange-600 to-orange-400 transition-all duration-300 ${
                      isHovered
                        ? "from-orange-500 to-amber-300 shadow-lg shadow-orange-500/50 scale-y-105"
                        : "opacity-90"
                    }`}
                  />
                  {/* Expense Bar */}
                  <div
                    style={{ height: `${expenseHeight}%` }}
                    className={`w-3 sm:w-7 rounded-t-lg bg-slate-700 transition-all duration-300 ${
                      isHovered ? "bg-slate-500 scale-y-105" : "opacity-75"
                    }`}
                  />
                </div>

                {/* Month Label */}
                <span className="text-[11px] font-bold text-slate-400 mt-3 truncate w-full text-center group-hover:text-white transition-colors">
                  {item.month.split(" ")[0]}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
