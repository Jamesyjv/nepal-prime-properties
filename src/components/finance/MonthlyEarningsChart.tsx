"use client";

import React, { useState } from "react";
import { formatNPR, formatNPRShort } from "@/lib/formatters";

interface MonthlyData {
  month: string;
  earned: number;
  expenses: number;
  net: number;
}

interface MonthlyEarningsChartProps {
  data: MonthlyData[];
}

export function MonthlyEarningsChart({ data }: MonthlyEarningsChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const maxVal = Math.max(
    ...data.map((d) => Math.max(d.earned, d.expenses)),
    100000
  );

  return (
    <div className="bg-white rounded-3xl border border-orange-100 p-5 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="font-bold text-gray-900 text-base">Monthly Financial Performance</h3>
          <p className="text-xs text-gray-500">
            Earned commission vs operational expenses across months
          </p>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 text-xs font-semibold">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-md bg-orange-500" />
            <span className="text-gray-700">Earned Commission</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-md bg-orange-200" />
            <span className="text-gray-500">Expenses</span>
          </div>
        </div>
      </div>

      {/* SVG Responsive Bar Chart */}
      <div className="pt-6 pb-2">
        <div className="grid grid-cols-6 gap-2 sm:gap-4 items-end h-52 border-b border-orange-100 px-2 sm:px-6">
          {data.map((item, idx) => {
            const earnedHeight = Math.max(
              Math.round((item.earned / maxVal) * 100),
              4
            );
            const expenseHeight = Math.max(
              Math.round((item.expenses / maxVal) * 100),
              4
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
                  <div className="absolute -top-16 z-20 bg-gray-900 text-white text-[11px] font-bold p-2.5 rounded-xl shadow-xl pointer-events-none whitespace-nowrap animate-in fade-in duration-150">
                    <div className="text-orange-400 font-extrabold">{item.month}</div>
                    <div>Earned: {formatNPR(item.earned)}</div>
                    <div className="text-gray-300">Expenses: {formatNPR(item.expenses)}</div>
                    <div className="text-emerald-400 border-t border-gray-700 mt-1 pt-1">
                      Net: {formatNPR(item.net)}
                    </div>
                  </div>
                )}

                {/* Bars Pair */}
                <div className="flex items-end gap-1 sm:gap-2 w-full justify-center">
                  {/* Earned Bar */}
                  <div
                    style={{ height: `${earnedHeight}%` }}
                    className={`w-4 sm:w-8 rounded-t-lg bg-orange-500 transition-all duration-300 ${
                      isHovered ? "bg-orange-600 shadow-md shadow-orange-500/30" : ""
                    }`}
                  />
                  {/* Expense Bar */}
                  <div
                    style={{ height: `${expenseHeight}%` }}
                    className={`w-3 sm:w-6 rounded-t-lg bg-orange-200 transition-all duration-300 ${
                      isHovered ? "bg-orange-300" : ""
                    }`}
                  />
                </div>

                {/* Month Label */}
                <span className="text-[11px] font-bold text-gray-500 mt-2 truncate w-full text-center">
                  {item.month}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
