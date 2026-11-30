"use client";

import React, { useState } from "react";
import {
  X,
  Calendar,
  Clock,
  MapPin,
  Building2,
  User,
  AlertCircle,
  Flag,
} from "lucide-react";
import {
  WeeklyScheduleItem,
  DayOfWeek,
  ScheduleCategory,
} from "@/types";
import { useApp } from "@/context/AppContext";
import { DAYS_ORDER, getDateForDay } from "@/lib/scheduleHelpers";
import { getTodayDateString } from "@/lib/formatters";

interface ScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  scheduleToEdit?: WeeklyScheduleItem | null;
  defaultDay?: DayOfWeek;
}

const CATEGORY_OPTIONS: { value: ScheduleCategory; label: string; icon: string; color: string }[] = [
  { value: "Site Visit", label: "📍 Site Visit (साइट भिजिट)", icon: "📍", color: "text-emerald-700 bg-emerald-50 border-emerald-200" },
  { value: "Client Meeting", label: "🤝 Client Meeting (ग्राहक बैठक)", icon: "🤝", color: "text-blue-700 bg-blue-50 border-blue-200" },
  { value: "Malpot Pass", label: "🏛️ Malpot Pass (मालपोत पास / नक्सा)", icon: "🏛️", color: "text-purple-700 bg-purple-50 border-purple-200" },
  { value: "Listing Shoot", label: "📸 Listing Shoot (फोटो / भिडियो सुट)", icon: "📸", color: "text-amber-700 bg-amber-50 border-amber-200" },
  { value: "Token & Agreement", label: "📝 Token & Agreement (बयाना / सम्झौता)", icon: "📝", color: "text-orange-700 bg-orange-50 border-orange-200" },
  { value: "Weekly Goal", label: "🎯 Weekly Goal (हप्ताको लक्ष्य)", icon: "🎯", color: "text-slate-700 bg-slate-50 border-slate-200" },
];

export function ScheduleModal({
  isOpen,
  onClose,
  scheduleToEdit,
  defaultDay,
}: ScheduleModalProps) {
  const { users, properties, clients, addSchedule, updateSchedule, currentUser } = useApp();
  const isEditing = Boolean(scheduleToEdit);

  // Form State
  const [day, setDay] = useState<DayOfWeek>(() => scheduleToEdit?.day || defaultDay || "Sunday");
  const [date, setDate] = useState<string>(() => scheduleToEdit?.date || getDateForDay(scheduleToEdit?.day || defaultDay || "Sunday"));
  const [category, setCategory] = useState<ScheduleCategory>(() => scheduleToEdit?.category || "Site Visit");
  const [title, setTitle] = useState(() => scheduleToEdit?.title || "");
  const [time, setTime] = useState(() => scheduleToEdit?.time || "11:00 AM");
  const [propertyId, setPropertyId] = useState(() => scheduleToEdit?.property_id || "");
  const [customPropertyTitle, setCustomPropertyTitle] = useState(() => (scheduleToEdit?.property_id ? "" : scheduleToEdit?.property_title || ""));
  const [clientId, setClientId] = useState(() => scheduleToEdit?.client_id || "");
  const [assignedTo, setAssignedTo] = useState(() => scheduleToEdit?.assigned_to || currentUser?.id || users[0]?.id || "");
  const [location, setLocation] = useState(() => scheduleToEdit?.location || "");
  const [priority, setPriority] = useState<"low" | "medium" | "high">(() => scheduleToEdit?.priority || "medium");
  const [notes, setNotes] = useState(() => scheduleToEdit?.notes || "");
  const [completed, setCompleted] = useState(() => scheduleToEdit?.completed || false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError("Please provide a title for this schedule plan.");
      return;
    }

    const todayStr = getTodayDateString();
    if (date && date < todayStr) {
      setError("Schedule date cannot be in the past. Only today or forward dates are allowed.");
      return;
    }

    setIsSubmitting(true);
    try {
      const selectedProp = properties.find((p) => p.id === propertyId);
      const selectedClient = clients.find((c) => c.id === clientId);
      const selectedUser = users.find((u) => u.id === assignedTo);

      const resolvedPropertyTitle =
        propertyId === "custom"
          ? customPropertyTitle.trim()
          : selectedProp?.title || undefined;

      const resolvedPropertyCode =
        propertyId === "custom"
          ? "CUSTOM"
          : selectedProp?.code || undefined;

      const payload = {
        title: title.trim(),
        day,
        date: date || getDateForDay(day),
        time: time.trim(),
        category,
        assigned_to: assignedTo,
        assigned_to_name: selectedUser?.name || "Team Member",
        property_id: propertyId && propertyId !== "custom" ? propertyId : undefined,
        property_code: resolvedPropertyCode,
        property_title: resolvedPropertyTitle,
        client_id: clientId || undefined,
        client_name: selectedClient?.name || undefined,
        location: location.trim() || undefined,
        notes: notes.trim() || undefined,
        priority,
        completed,
      };

      if (isEditing && scheduleToEdit) {
        await updateSchedule(scheduleToEdit.id, payload);
      } else {
        await addSchedule(payload);
      }

      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save schedule");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-xl rounded-3xl shadow-2xl border border-orange-100 overflow-hidden my-6 animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-orange-100 bg-[#FFF7ED]/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-600 text-white flex items-center justify-center shadow-md shadow-orange-500/25">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-gray-900 tracking-tight">
                {isEditing ? "Edit Weekly Schedule" : "Log Weekly Schedule & Plan"}
              </h2>
              <p className="text-xs text-gray-500">
                Resets every Saturday at 12:00 AM • Active until weekend
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* 1. Day of Week Selection (Sunday to Saturday) */}
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1.5">
              Select Day of the Week (दिन) *
            </label>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
              {DAYS_ORDER.map(({ dayName, nepaliName }) => {
                const isSelected = day === dayName;
                const isSat = dayName === "Saturday";
                const dayDate = getDateForDay(dayName);
                const dayDateShort = dayDate ? dayDate.slice(5) : "";
                return (
                  <button
                    key={dayName}
                    type="button"
                    onClick={() => {
                      setDay(dayName);
                      setDate(getDateForDay(dayName));
                    }}
                    className={`py-2 px-1.5 rounded-xl text-center border text-xs font-bold transition-all ${
                      isSelected
                        ? "bg-[#0B0F19] text-white border-slate-900 shadow-sm"
                        : isSat
                        ? "bg-slate-50 text-slate-500 border-dashed border-slate-200 hover:bg-slate-100"
                        : "bg-white text-gray-700 border-gray-200 hover:bg-orange-50 hover:border-orange-200"
                    }`}
                  >
                    <div className="text-[11px] font-black">{dayName.slice(0, 3)}</div>
                    <div className="text-[9px] font-bold text-orange-600">{dayDateShort}</div>
                    <div className="text-[8px] opacity-75 truncate">{nepaliName.slice(0, 3)}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Category */}
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1.5">
              Plan Category (प्रकार) *
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {CATEGORY_OPTIONS.map((cat) => {
                const isSelected = category === cat.value;
                return (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => setCategory(cat.value)}
                    className={`p-2.5 rounded-xl border text-left text-xs font-bold transition-all flex items-center gap-2 ${
                      isSelected
                        ? "bg-orange-500 text-white border-orange-600 shadow-md shadow-orange-500/20"
                        : "bg-white text-gray-700 border-gray-200 hover:bg-orange-50/50"
                    }`}
                  >
                    <span>{cat.icon}</span>
                    <span className="truncate">{cat.value}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Title */}
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Plan Title / Description (विवरण) *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Site Visit at Bhaisepati with Dr. Nabin Joshi"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-xs sm:text-sm font-semibold outline-none transition-all"
            />
          </div>

          {/* 4. Real-time Date, Time & Priority */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-orange-500" />
                <span>Date (मिति) *</span>
              </label>
              <input
                type="date"
                required
                min={getTodayDateString()}
                value={date}
                onChange={(e) => {
                  const val = e.target.value;
                  const todayStr = getTodayDateString();
                  if (val && val < todayStr) {
                    setError("Schedule date cannot be in the past. Only today or forward dates are allowed.");
                    return;
                  }
                  setError(null);
                  setDate(val);
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 text-xs sm:text-sm font-semibold outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-orange-500" />
                <span>Time (समय)</span>
              </label>
              <input
                type="text"
                placeholder="e.g. 11:30 AM"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 text-xs sm:text-sm font-semibold outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1">
                <Flag className="w-3.5 h-3.5 text-orange-500" />
                <span>Priority (प्राथमिकता)</span>
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as "low" | "medium" | "high")}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-xs sm:text-sm font-semibold outline-none focus:border-orange-500"
              >
                <option value="high">🔴 High</option>
                <option value="medium">🟡 Medium</option>
                <option value="low">🟢 Low</option>
              </select>
            </div>
          </div>

          {/* 5. Link to Listed Property or Enter Custom Property */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5 text-orange-500" />
              <span>Associated Property Asset (सम्बन्धित प्रोपर्टी)</span>
            </label>
            <select
              value={propertyId}
              onChange={(e) => setPropertyId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-xs sm:text-sm font-semibold outline-none focus:border-orange-500 truncate"
            >
              <option value="">No specific property linked</option>
              {properties.map((p) => (
                <option key={p.id} value={p.id}>
                  [{p.code || "NPL001"}] {p.title} ({p.status})
                </option>
              ))}
              <option value="custom">✏️ Enter Custom Property Title (Not in Catalog)...</option>
            </select>

            {propertyId === "custom" && (
              <div className="pt-1">
                <input
                  type="text"
                  required
                  placeholder="Enter custom property title or location (e.g. 5 Aana Commercial Land at New Baneshwor)..."
                  value={customPropertyTitle}
                  onChange={(e) => setCustomPropertyTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-orange-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-xs sm:text-sm font-semibold outline-none bg-orange-50/30"
                />
              </div>
            )}
          </div>

          {/* 6. Client & Assigned Team Member */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-orange-500" />
                <span>Client Contact</span>
              </label>
              <select
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-xs sm:text-sm font-semibold outline-none focus:border-orange-500 truncate"
              >
                <option value="">No specific client</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.type} • {c.phone})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-orange-500" />
                <span>Assigned Agent *</span>
              </label>
              <select
                required
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-xs sm:text-sm font-semibold outline-none focus:border-orange-500"
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.role})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 7. Location */}
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-orange-500" />
              <span>Location / Meeting Venue</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Dillibazar Malpot, Bhaisepati site, or Client Office"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm font-semibold outline-none focus:border-orange-500"
            />
          </div>

          {/* 8. Notes */}
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Additional Notes / Checklist
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Bring Lalpurja photocopy, token receipt, and brochure..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm outline-none focus:border-orange-500"
            />
          </div>

          {/* 9. Completed Toggle */}
          <div className="pt-2">
            <label className="flex items-center gap-2 cursor-pointer p-3 rounded-xl bg-slate-50 border border-slate-200/80 hover:bg-slate-100/80 transition-colors">
              <input
                type="checkbox"
                checked={completed}
                onChange={(e) => setCompleted(e.target.checked)}
                className="w-4 h-4 rounded text-orange-600 focus:ring-orange-500"
              />
              <span className="text-xs font-bold text-slate-800">
                Mark this schedule plan as Completed (सम्पन्न)
              </span>
            </label>
          </div>

          {/* Submit Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-gray-600 hover:bg-gray-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-600 text-white text-xs sm:text-sm font-extrabold shadow-md shadow-orange-500/25 hover:from-orange-600 hover:to-amber-700 active:scale-95 transition-all disabled:opacity-50"
            >
              {isSubmitting ? "Saving..." : isEditing ? "Update Plan" : "Add to Schedule"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
