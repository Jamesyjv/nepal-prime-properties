"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  Calendar as CalendarIcon,
  Plus,
  Clock,
  CheckCircle2,
  Circle,
  MapPin,
  Building2,
  User,
  Trash2,
  Edit2,
  RotateCcw,
} from "lucide-react";
import {
  WeeklyScheduleItem,
  DayOfWeek,
} from "@/types";
import { useApp } from "@/context/AppContext";
import {
  getWeekCycleInfo,
  getTimeUntilSaturdayReset,
  DAYS_ORDER,
} from "@/lib/scheduleHelpers";
import { ScheduleModal } from "@/components/schedule/ScheduleModal";

export default function SchedulePage() {
  const { schedules, toggleScheduleComplete, deleteSchedule, clearWeeklySchedule, users } = useApp();

  // Active Week Cycle state
  const [cycleInfo, setCycleInfo] = useState(() => getWeekCycleInfo());
  const [countdown, setCountdown] = useState(() => getTimeUntilSaturdayReset());

  // Update countdown every minute
  useEffect(() => {
    const timer = setInterval(() => {
      setCycleInfo(getWeekCycleInfo());
      setCountdown(getTimeUntilSaturdayReset());
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  // Filter State
  const [selectedCycleId, setSelectedCycleId] = useState(() => getWeekCycleInfo().cycleId);
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [memberFilter, setMemberFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [scheduleToEdit, setScheduleToEdit] = useState<WeeklyScheduleItem | null>(null);
  const [defaultDayForAdd, setDefaultDayForAdd] = useState<DayOfWeek>("Sunday");

  // All distinct cycles in database
  const availableCycles = useMemo(() => {
    const set = new Set<string>();
    set.add(cycleInfo.cycleId);
    schedules.forEach((s) => {
      if (s.week_cycle_id) set.add(s.week_cycle_id);
    });
    return Array.from(set).sort().reverse();
  }, [schedules, cycleInfo.cycleId]);

  // Current filtered schedules for the selected cycle
  const weekSchedules = useMemo(() => {
    return schedules.filter((s) => {
      // Must match cycle (automatically blank on Saturday 12 AM for new week!)
      if (s.week_cycle_id !== selectedCycleId) return false;

      // Category filter
      if (categoryFilter !== "All" && s.category !== categoryFilter) return false;

      // Member filter
      if (memberFilter !== "All" && s.assigned_to !== memberFilter) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matches =
          s.title.toLowerCase().includes(q) ||
          (s.property_title && s.property_title.toLowerCase().includes(q)) ||
          (s.property_code && s.property_code.toLowerCase().includes(q)) ||
          (s.client_name && s.client_name.toLowerCase().includes(q)) ||
          (s.location && s.location.toLowerCase().includes(q)) ||
          (s.assigned_to_name && s.assigned_to_name.toLowerCase().includes(q));
        if (!matches) return false;
      }

      return true;
    });
  }, [schedules, selectedCycleId, categoryFilter, memberFilter, searchQuery]);

  // Progress metrics
  const totalItems = weekSchedules.length;
  const completedItems = weekSchedules.filter((s) => s.completed).length;
  const siteVisitsCount = weekSchedules.filter((s) => s.category === "Site Visit").length;
  const malpotPassCount = weekSchedules.filter((s) => s.category === "Malpot Pass").length;
  const completionPercentage = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  // Schedules grouped by day
  const schedulesByDay = useMemo(() => {
    const map: Record<DayOfWeek, WeeklyScheduleItem[]> = {
      Sunday: [],
      Monday: [],
      Tuesday: [],
      Wednesday: [],
      Thursday: [],
      Friday: [],
      Saturday: [],
    };

    weekSchedules.forEach((item) => {
      if (map[item.day]) {
        map[item.day].push(item);
      }
    });

    return map;
  }, [weekSchedules]);

  // Handle open add modal for specific day
  const handleOpenAddForDay = (day: DayOfWeek) => {
    setScheduleToEdit(null);
    setDefaultDayForAdd(day);
    setIsModalOpen(true);
  };

  // Handle manual clear week
  const handleClearWeek = async () => {
    if (
      confirm(
        "Are you sure you want to clear this entire week's schedule to a blank canvas? This will wipe the active week plans immediately."
      )
    ) {
      await clearWeeklySchedule(selectedCycleId);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-800 border border-orange-200 flex items-center gap-1.5">
              <CalendarIcon className="w-3 h-3 text-orange-600" />
              <span>Weekly Real Estate Action Board</span>
            </span>

            {/* Saturday 12 AM Reset Pill */}
            <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#0B0F19] text-amber-400 border border-slate-800 flex items-center gap-1.5">
              <Clock className="w-3 h-3 text-amber-400" />
              <span>Auto-resets Saturday 12:00 AM • {countdown.formatted}</span>
            </span>
          </div>

          <h2 className="text-2xl font-black text-[#0B0F19] tracking-tight flex items-center gap-2">
            <span>Weekly Schedule & Plans</span>
            <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
              {cycleInfo.formattedRange}
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Coordinate client site visits, malpot registrations, shoots, and team deals across the week
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
          {totalItems > 0 && (
            <button
              onClick={handleClearWeek}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-white border border-slate-200 hover:border-red-300 hover:text-red-600 text-slate-700 font-bold text-xs sm:text-sm transition-all shadow-xs"
              title="Manually clear the active week to blank slate immediately"
            >
              <RotateCcw className="w-4 h-4 text-slate-400" />
              <span>Reset Board</span>
            </button>
          )}

          <button
            onClick={() => {
              setScheduleToEdit(null);
              setDefaultDayForAdd("Sunday");
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-orange-500 via-orange-600 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-extrabold text-xs sm:text-sm shadow-md shadow-orange-500/25 active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>+ Log Schedule / Plan</span>
          </button>
        </div>
      </div>

      {/* Week Metrics & Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {/* Metric 1: Total Plans */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-[0_2px_10px_-2px_rgba(15,23,42,0.04)] flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-500 font-bold">
            <span>Total Week Plans</span>
            <span className="w-2 h-2 rounded-full bg-orange-500" />
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">
            {totalItems}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Sunday – Friday cycle
          </div>
        </div>

        {/* Metric 2: Completion Rate */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-[0_2px_10px_-2px_rgba(15,23,42,0.04)] flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-500 font-bold">
            <span>Completed Actions</span>
            <span className="text-emerald-600 font-black">{completionPercentage}%</span>
          </div>
          <div className="text-2xl font-black text-emerald-600 mt-2">
            {completedItems} <span className="text-xs text-slate-400 font-medium">/ {totalItems}</span>
          </div>
          {/* Mini progress bar */}
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all duration-300"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
        </div>

        {/* Metric 3: Site Visits */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-[0_2px_10px_-2px_rgba(15,23,42,0.04)] flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-500 font-bold">
            <span>Site Visits (भिजिट)</span>
            <span>📍</span>
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">
            {siteVisitsCount}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Client on-site inspections
          </div>
        </div>

        {/* Metric 4: Malpot & Agreements */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-[0_2px_10px_-2px_rgba(15,23,42,0.04)] flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-500 font-bold">
            <span>Malpot Passes (पास)</span>
            <span>🏛️</span>
          </div>
          <div className="text-2xl font-black text-purple-600 mt-2">
            {malpotPassCount}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Deed transfer & verification
          </div>
        </div>
      </div>

      {/* Filter and Cycle Selector Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-3.5 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[280px]">
          {/* Search bar */}
          <input
            type="text"
            placeholder="Search plans, client, property code..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs sm:text-sm outline-none focus:border-orange-500 flex-1 min-w-[180px]"
          />

          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 outline-none focus:border-orange-500"
          >
            <option value="All">All Categories</option>
            <option value="Site Visit">📍 Site Visit</option>
            <option value="Client Meeting">🤝 Client Meeting</option>
            <option value="Malpot Pass">🏛️ Malpot Pass</option>
            <option value="Listing Shoot">📸 Listing Shoot</option>
            <option value="Token & Agreement">📝 Token & Agreement</option>
            <option value="Weekly Goal">🎯 Weekly Goal</option>
          </select>

          {/* Team Member Filter */}
          <select
            value={memberFilter}
            onChange={(e) => setMemberFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 outline-none focus:border-orange-500"
          >
            <option value="All">All Team Members</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
        </div>

        {/* Cycle Switcher (Active Week vs Previous Weeks Archive) */}
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold text-slate-400">Week Cycle:</span>
          <select
            value={selectedCycleId}
            onChange={(e) => setSelectedCycleId(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-orange-200 bg-orange-50/50 text-xs font-black text-orange-800 outline-none focus:border-orange-500"
          >
            {availableCycles.map((cycle) => (
              <option key={cycle} value={cycle}>
                {cycle === cycleInfo.cycleId ? `Current Week (${cycleInfo.formattedRange})` : `Archived Week of ${cycle}`}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 7-DAY CALENDAR GRID VIEW */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-3.5 items-start">
        {DAYS_ORDER.map(({ dayName, nepaliName }) => {
          const dayPlans = schedulesByDay[dayName];
          const dayInfo = cycleInfo.days.find((d) => d.dayName === dayName);
          const isToday = dayInfo?.isToday;
          const isSaturday = dayName === "Saturday";

          return (
            <div
              key={dayName}
              className={`rounded-2xl border flex flex-col min-h-[380px] transition-all overflow-hidden ${
                isToday
                  ? "bg-orange-50/20 border-orange-300 shadow-md ring-2 ring-orange-500/20"
                  : isSaturday
                  ? "bg-slate-50/70 border-dashed border-slate-300"
                  : "bg-white border-slate-200/90 shadow-[0_2px_10px_-2px_rgba(15,23,42,0.03)]"
              }`}
            >
              {/* Day Column Header with Real-Time Calendar Date */}
              <div
                className={`p-3 border-b flex items-center justify-between ${
                  isToday
                    ? "bg-orange-500 text-white border-orange-600"
                    : isSaturday
                    ? "bg-slate-100/90 text-slate-600 border-slate-200"
                    : "bg-[#0B0F19] text-white border-slate-800"
                }`}
              >
                <div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-black text-xs uppercase tracking-wider">{dayName}</span>
                    <span
                      className={`text-[10px] font-black px-1.5 py-0.5 rounded-md ${
                        isToday
                          ? "bg-white text-orange-800 shadow-xs"
                          : isSaturday
                          ? "bg-slate-200 text-slate-800"
                          : "bg-white/20 text-amber-300"
                      }`}
                    >
                      {dayInfo?.formattedShort}
                    </span>
                    {isToday && (
                      <span className="text-[9px] font-black uppercase tracking-widest px-1.5 py-0.2 rounded-full bg-emerald-400 text-slate-900">
                        Today
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] opacity-80 mt-0.5">
                    {nepaliName}
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <span
                    className={`text-[10px] font-black px-1.5 py-0.5 rounded-md ${
                      isToday
                        ? "bg-orange-700/60 text-white"
                        : "bg-white/10 text-slate-300"
                    }`}
                  >
                    {dayPlans.length}
                  </span>

                  <button
                    onClick={() => handleOpenAddForDay(dayName)}
                    className={`p-1 rounded-lg transition-colors ${
                      isToday
                        ? "hover:bg-white/20 text-white"
                        : "hover:bg-white/20 text-slate-300 hover:text-white"
                    }`}
                    title={`Add plan to ${dayName}`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Saturday Reset Notice Banner in Column */}
              {isSaturday && (
                <div className="p-2 bg-amber-50 border-b border-amber-200 text-amber-900 text-[10px] font-bold text-center">
                  ⚠️ Resets 12:00 AM • Blank next cycle
                </div>
              )}

              {/* Day Plans Container */}
              <div className="p-2.5 space-y-2.5 flex-1 overflow-y-auto">
                {dayPlans.length === 0 ? (
                  <div
                    onClick={() => handleOpenAddForDay(dayName)}
                    className="h-32 border-2 border-dashed border-slate-200 hover:border-orange-300 rounded-xl flex flex-col items-center justify-center p-3 text-center cursor-pointer transition-colors group"
                  >
                    <Plus className="w-4 h-4 text-slate-300 group-hover:text-orange-500 transition-colors" />
                    <span className="text-[11px] font-bold text-slate-400 group-hover:text-slate-600 mt-1">
                      No plans
                    </span>
                    <span className="text-[9px] text-slate-300 group-hover:text-orange-500">
                      Click to add
                    </span>
                  </div>
                ) : (
                  dayPlans.map((item) => {
                    const isSiteVisit = item.category === "Site Visit";
                    const isMalpot = item.category === "Malpot Pass";
                    const isMeeting = item.category === "Client Meeting";
                    const isAgreement = item.category === "Token & Agreement";
                    const isShoot = item.category === "Listing Shoot";

                    const badgeColor = isSiteVisit
                      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                      : isMalpot
                      ? "bg-purple-50 text-purple-800 border-purple-200"
                      : isMeeting
                      ? "bg-blue-50 text-blue-800 border-blue-200"
                      : isAgreement
                      ? "bg-orange-50 text-orange-800 border-orange-200"
                      : isShoot
                      ? "bg-amber-50 text-amber-800 border-amber-200"
                      : "bg-slate-100 text-slate-800 border-slate-200";

                    return (
                      <div
                        key={item.id}
                        className={`p-3 rounded-xl border transition-all text-xs space-y-2 group relative ${
                          item.completed
                            ? "bg-slate-50/80 border-slate-200 opacity-65"
                            : "bg-white border-slate-200/90 hover:border-orange-300 hover:shadow-md"
                        }`}
                      >
                        {/* Top: Category, Date & Time */}
                        <div className="flex items-center justify-between gap-1.5 flex-wrap">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border ${badgeColor}`}
                          >
                            {item.category}
                          </span>

                          <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500">
                            <span className="text-orange-600 font-black bg-orange-50 px-1.5 py-0.5 rounded border border-orange-200">
                              {item.date ? item.date.slice(5) : dayInfo?.formattedShort}
                            </span>
                            {item.time && (
                              <span className="flex items-center gap-0.5">
                                <Clock className="w-2.5 h-2.5 text-slate-400" />
                                <span>{item.time}</span>
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Title with checkbox */}
                        <div className="flex items-start gap-2">
                          <button
                            type="button"
                            onClick={() => toggleScheduleComplete(item.id)}
                            className="mt-0.5 shrink-0 text-slate-400 hover:text-emerald-600 transition-colors"
                            title={item.completed ? "Mark incomplete" : "Mark completed"}
                          >
                            {item.completed ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            ) : (
                              <Circle className="w-4 h-4 hover:text-orange-500" />
                            )}
                          </button>

                          <div className="flex-1 min-w-0">
                            <h4
                              className={`font-black text-slate-900 leading-snug break-words ${
                                item.completed ? "line-through text-slate-400" : ""
                              }`}
                            >
                              {item.title}
                            </h4>
                          </div>
                        </div>

                        {/* Associated Property (with Unique Code!) */}
                        {item.property_title && (
                          <div className="flex items-center gap-1.5 text-[10px] bg-slate-50 p-1.5 rounded-lg border border-slate-100 text-slate-700 font-semibold truncate">
                            <Building2 className="w-3 h-3 text-orange-500 shrink-0" />
                            <span className="text-orange-600 font-black">
                              [{item.property_code || "NPL001"}]
                            </span>
                            <span className="truncate">{item.property_title}</span>
                          </div>
                        )}

                        {/* Client & Location */}
                        <div className="space-y-1 text-[10px] text-slate-500">
                          {item.client_name && (
                            <div className="flex items-center gap-1 truncate font-medium">
                              <User className="w-3 h-3 text-slate-400 shrink-0" />
                              <span className="truncate">{item.client_name}</span>
                            </div>
                          )}

                          {item.location && (
                            <div className="flex items-center gap-1 truncate font-medium">
                              <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                              <span className="truncate">{item.location}</span>
                            </div>
                          )}
                        </div>

                        {/* Card Footer: Agent & Quick Actions */}
                        <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                          <span className="font-bold text-slate-600 truncate max-w-[90px]">
                            {item.assigned_to_name?.split(" ")[0] || "Agent"}
                          </span>

                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => {
                                setScheduleToEdit(item);
                                setIsModalOpen(true);
                              }}
                              className="p-1 hover:text-orange-600 hover:bg-orange-50 rounded transition-colors"
                              title="Edit plan"
                            >
                              <Edit2 className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => deleteSchedule(item.id)}
                              className="p-1 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                              title="Delete plan"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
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

      {/* Modal for Add / Edit */}
      <ScheduleModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setScheduleToEdit(null);
        }}
        scheduleToEdit={scheduleToEdit}
        defaultDay={defaultDayForAdd}
      />
    </div>
  );
}
