"use client";

import React, { useState } from "react";
import {
  X,
  MapPin,
  Video,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Edit2,
  Trash2,
  Calendar,
  User,
  FileCheck,
  Maximize2,
  Phone,
  ChevronDown,
} from "lucide-react";
import { Property, PropertyStatus, ListingPurpose } from "@/types";
import {
  formatNPR,
  formatAreaDisplay,
  formatDateTime,
  formatDate,
} from "@/lib/formatters";
import { useApp } from "@/context/AppContext";

interface PropertyDetailModalProps {
  property: Property | null;
  onClose: () => void;
  onEdit: (property: Property) => void;
}

export function PropertyDetailModal({
  property,
  onClose,
  onEdit,
}: PropertyDetailModalProps) {
  const { deleteProperty, updateProperty, clients } = useApp();
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [isFullScreenGallery, setIsFullScreenGallery] = useState(false);
  const [areaUnitToggle, setAreaUnitToggle] = useState<"rapd" | "sqft">("rapd");

  if (!property) return null;

  const owner = clients.find((c) => c.id === property.owner_id);
  const photos = property.photos && property.photos.length > 0
    ? property.photos
    : ["https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1000&auto=format&fit=crop&q=80"];

  const handleDelete = async () => {
    if (confirm(`Are you sure you want to delete "${property.title}"? This action will be recorded in the activity log.`)) {
      await deleteProperty(property.id);
      onClose();
    }
  };

  return (
    <>
      {/* Full-screen Photo Gallery Lightbox */}
      {isFullScreenGallery && (
        <div
          className="fixed inset-0 z-60 bg-black/95 flex flex-col justify-between p-4"
          onClick={() => setIsFullScreenGallery(false)}
        >
          <div className="flex items-center justify-between text-white p-2">
            <div className="text-sm font-semibold">
              {property.title} — Photo {activePhotoIdx + 1} of {photos.length}
            </div>
            <button
              onClick={() => setIsFullScreenGallery(false)}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div
            className="flex-1 flex items-center justify-center relative p-2"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={photos[activePhotoIdx]}
              alt={`Full preview ${activePhotoIdx}`}
              className="max-h-[80vh] max-w-full object-contain rounded-lg shadow-2xl"
            />

            {photos.length > 1 && (
              <>
                <button
                  onClick={() =>
                    setActivePhotoIdx((prev) =>
                      prev === 0 ? photos.length - 1 : prev - 1
                    )
                  }
                  className="absolute left-4 p-3 rounded-full bg-black/50 text-white hover:bg-black/80"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  onClick={() =>
                    setActivePhotoIdx((prev) =>
                      prev === photos.length - 1 ? 0 : prev + 1
                    )
                  }
                  className="absolute right-4 p-3 rounded-full bg-black/50 text-white hover:bg-black/80"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}
          </div>

          {/* Bottom Thumbnails */}
          <div
            className="flex items-center justify-center gap-2 overflow-x-auto py-2"
            onClick={(e) => e.stopPropagation()}
          >
            {photos.map((src, idx) => (
              <button
                key={idx}
                onClick={() => setActivePhotoIdx(idx)}
                className={`w-14 h-14 rounded-lg overflow-hidden border-2 transition-all ${
                  activePhotoIdx === idx
                    ? "border-orange-500 scale-105"
                    : "border-transparent opacity-60"
                }`}
              >
                <img
                  src={src}
                  alt={`Thumb ${idx}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Details Modal */}
      <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
        <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl border border-orange-100 overflow-hidden my-6 animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
          {/* Header */}
          <div className="p-4 sm:p-6 border-b border-orange-100 bg-white sticky top-0 z-10 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                {/* Unique Property Code */}
                <span className="px-3 py-1 rounded-xl bg-orange-100 text-orange-900 border border-orange-200 text-xs font-black tracking-wider shadow-xs shrink-0">
                  {property.code || "NPL001"}
                </span>

                {/* Property Type Label: House, Land, Residential */}
                <span className={`px-3 py-1 rounded-xl text-xs font-black uppercase tracking-wider shadow-xs shrink-0 ${
                  property.type === "House"
                    ? "bg-amber-100 text-amber-900 border border-amber-300"
                    : property.type === "Land"
                    ? "bg-emerald-100 text-emerald-900 border border-emerald-300"
                    : property.type === "Residential"
                    ? "bg-blue-100 text-blue-900 border border-blue-300"
                    : "bg-slate-100 text-slate-800 border border-slate-300"
                }`}>
                  🏷️ {property.type}
                </span>

                {/* Interactive Purpose / Category Selector Dropdown */}
                <div className="relative inline-block shrink-0">
                  <select
                    value={property.purpose === "Lease" ? "Lease" : "Sale"}
                    onChange={async (e) => {
                      await updateProperty(property.id, { purpose: e.target.value as ListingPurpose });
                    }}
                    className={`cursor-pointer appearance-none pl-3 pr-7 py-1 rounded-xl text-xs font-black uppercase tracking-wider shadow-xs border outline-none transition-all ${
                      property.purpose === "Lease"
                        ? "bg-purple-600 text-white border-purple-700 hover:bg-purple-700"
                        : "bg-orange-600 text-white border-orange-700 hover:bg-orange-700"
                    }`}
                    title="Click to switch category: For Sale or For Lease"
                  >
                    <option value="Sale" className="bg-[#0B0F19] text-white">🏷️ For Sale (बिक्री)</option>
                    <option value="Lease" className="bg-[#0B0F19] text-white">📜 For Lease (लीज)</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-white pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" />
                </div>

                {/* Direct Status Switcher */}
                <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/80 shrink-0">
                  {(["Available", "In Progress", "Sold"] as PropertyStatus[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={async () => {
                        if (property.status === st) return;
                        await updateProperty(property.id, { status: st });
                      }}
                      className={`px-2.5 py-1 rounded-lg text-xs font-black transition-all ${
                        property.status === st
                          ? st === "Available"
                            ? "bg-emerald-600 text-white shadow-xs"
                            : st === "In Progress"
                            ? "bg-amber-500 text-white shadow-xs"
                            : "bg-[#0B0F19] text-white shadow-xs"
                          : "text-slate-600 hover:text-slate-900 hover:bg-white/80"
                      }`}
                      title={`Click to set status to ${st}`}
                    >
                      {st === "Available" ? "🟢 Available" : st === "In Progress" ? "🟠 In Progress" : "🔵 Sold"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => {
                    onClose();
                    onEdit(property);
                  }}
                  className="p-2 rounded-xl text-gray-600 hover:text-orange-600 hover:bg-orange-50 transition-colors"
                  title="Edit property"
                >
                  <Edit2 className="w-5 h-5" />
                </button>
                <button
                  onClick={handleDelete}
                  className="p-2 rounded-xl text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                  title="Delete property"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
                <button
                  onClick={onClose}
                  className="p-2 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* FULL TOPIC / TITLE (NO TRUNCATION, FULL TOPIC VISIBLE) */}
            <div className="pt-1">
              <h2 className="text-xl sm:text-2xl font-black text-gray-900 leading-snug break-words">
                {property.title}
              </h2>
              <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-1.5 font-medium">
                <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                <span>
                  {property.municipality}, Ward {property.ward} • Kitta {property.kitta_number}
                </span>
              </div>
            </div>
          </div>

          {/* Modal Scroll Content */}
          <div className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1">
            {/* Gallery Section */}
            <div className="relative rounded-2xl overflow-hidden aspect-video bg-gray-900 shadow-inner group">
              <img
                src={photos[activePhotoIdx]}
                alt={property.title}
                className="w-full h-full object-cover cursor-pointer"
                onClick={() => setIsFullScreenGallery(true)}
              />

              <div className="absolute top-3 right-3 flex items-center gap-2">
                <button
                  onClick={() => setIsFullScreenGallery(true)}
                  className="px-3 py-1.5 rounded-lg bg-black/60 hover:bg-black/80 text-white text-xs font-semibold backdrop-blur-xs flex items-center gap-1.5 transition-colors"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Full Screen ({activePhotoIdx + 1}/{photos.length})</span>
                </button>
              </div>

              {photos.length > 1 && (
                <>
                  <button
                    onClick={() =>
                      setActivePhotoIdx((prev) =>
                        prev === 0 ? photos.length - 1 : prev - 1
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/50 hover:bg-black/80 text-white"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() =>
                      setActivePhotoIdx((prev) =>
                        prev === photos.length - 1 ? 0 : prev + 1
                      )
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/50 hover:bg-black/80 text-white"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnail Strip */}
            {photos.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {photos.map((url, i) => (
                  <button
                    key={i}
                    onClick={() => setActivePhotoIdx(i)}
                    className={`w-16 h-16 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                      activePhotoIdx === i
                        ? "border-orange-500 scale-105"
                        : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={url}
                      alt={`Thumb ${i}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Media & External Links Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              {property.google_maps_link && (
                <a
                  href={property.google_maps_link}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-500 text-white hover:bg-orange-600 font-bold text-xs transition-colors shadow-xs active:scale-95"
                >
                  <MapPin className="w-4 h-4" />
                  <span>Open in Maps</span>
                </a>
              )}

              {property.video_link && (
                <a
                  href={property.video_link}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 text-white hover:bg-red-700 font-bold text-xs transition-colors shadow-xs active:scale-95"
                >
                  <Video className="w-4 h-4" />
                  <span>Open Video</span>
                </a>
              )}

              {property.photo_links && (
                <a
                  href={property.photo_links}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 font-bold text-xs transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Photo Album Link</span>
                </a>
              )}
            </div>

            {/* Price & Primary Specs Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-[#FFF7ED] border border-orange-200">
                <div className="text-xs font-bold text-orange-700 uppercase tracking-wider">
                  {property.purpose === "Lease" ? "Lease Rate" : "Asking Price"}
                </div>
                <div className="text-2xl font-black text-orange-600 mt-1">
                  {formatNPR(property.asking_price)}{" "}
                  {property.purpose === "Lease" ? "/ lease" : ""}
                </div>
                <div className="text-xs text-orange-700/80 font-medium mt-0.5">
                  {property.purpose === "Lease"
                    ? "Commercial lease agreement terms"
                    : "Nepali currency formatted"}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-orange-100">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Area
                  </div>
                  <button
                    onClick={() =>
                      setAreaUnitToggle((prev) =>
                        prev === "rapd" ? "sqft" : "rapd"
                      )
                    }
                    className="text-[10px] font-bold text-orange-600 uppercase bg-orange-50 px-2 py-0.5 rounded border border-orange-200"
                  >
                    Toggle: {areaUnitToggle.toUpperCase()}
                  </button>
                </div>
                <div className="text-lg font-bold text-gray-900 mt-1">
                  {formatAreaDisplay(
                    areaUnitToggle,
                    property.area_ropani,
                    property.area_aana,
                    property.area_paisa,
                    property.area_daam,
                    property.area_sqft
                  )}
                </div>
                <div className="text-xs text-gray-400 mt-0.5">
                  {property.area_sqft?.toLocaleString()} total sq. ft.
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-orange-100">
                <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Lalpurja Status
                </div>
                <div className="text-base font-bold text-gray-900 mt-1 flex items-center gap-1.5">
                  <FileCheck className="w-4 h-4 text-orange-500" />
                  <span>{property.lalpurja_status}</span>
                </div>
                <div className="text-xs text-gray-400 mt-0.5">
                  Kitta No. {property.kitta_number}
                </div>
              </div>
            </div>

            {/* Technical Specifications Grid */}
            <div className="p-4 rounded-2xl bg-neutral-50/70 border border-gray-100 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div>
                <span className="text-gray-400 font-semibold block">Type</span>
                <span className="font-bold text-gray-800 text-sm">{property.type}</span>
              </div>
              <div>
                <span className="text-gray-400 font-semibold block">Location</span>
                <span className="font-bold text-gray-800 text-sm">
                  {property.municipality}, Ward {property.ward}
                </span>
              </div>
              <div>
                <span className="text-gray-400 font-semibold block">Road Access</span>
                <span className="font-bold text-gray-800 text-sm">{property.road_width}</span>
              </div>
              <div>
                <span className="text-gray-400 font-semibold block">Facing Direction</span>
                <span className="font-bold text-gray-800 text-sm">{property.facing}</span>
              </div>
            </div>

            {/* Owner Details Card */}
            <div className="p-4 rounded-2xl bg-white border border-orange-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
                  Property Owner & Direct Contacts
                </span>
                <div className="font-extrabold text-gray-900 text-sm mt-0.5">
                  {property.owner_name || owner?.name || "Direct Owner"}
                </div>
                <div className="flex flex-wrap gap-2 mt-1 text-xs text-gray-500">
                  {owner && <span>Registered Client ({owner.lead_source})</span>}
                  {property.owner_phone && <span>Primary: {property.owner_phone}</span>}
                  {property.owner_alternate_phone && <span>Alt: {property.owner_alternate_phone}</span>}
                </div>
              </div>

              <div className="flex flex-wrap gap-2 shrink-0">
                {(property.owner_phone || owner?.phone) && (
                  <a
                    href={`tel:${property.owner_phone || owner?.phone}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange-50 border border-orange-200 text-orange-700 font-bold text-xs hover:bg-orange-100 transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-orange-600" />
                    <span>Call ({property.owner_phone || owner?.phone})</span>
                  </a>
                )}
                {property.owner_alternate_phone && (
                  <a
                    href={`tel:${property.owner_alternate_phone}`}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-100 transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-slate-500" />
                    <span>Alt ({property.owner_alternate_phone})</span>
                  </a>
                )}
              </div>
            </div>

            {/* Notes */}
            {property.notes && (
              <div className="p-4 rounded-2xl bg-white border border-gray-200/80">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">
                  Internal Notes & Description
                </span>
                <p className="text-sm text-gray-700 whitespace-pre-line">
                  {property.notes}
                </p>
              </div>
            )}

            {/* Created & Edited Audit Trail */}
            <div className="pt-4 border-t border-orange-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-gray-500">
              <div className="flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-orange-500" />
                <span>
                  Added by{" "}
                  <strong className="text-gray-700">
                    {property.created_by_name || "Team Member"}
                  </strong>{" "}
                  on {formatDate(property.created_at)}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-orange-500" />
                <span>
                  Last edited by{" "}
                  <strong className="text-gray-700">
                    {property.updated_by_name || "Team Member"}
                  </strong>{" "}
                  on {formatDateTime(property.updated_at)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
