"use client";

import React, { useState, useMemo } from "react";
import {
  Building2,
  Plus,
  Search,
  LayoutGrid,
  List,
  MapPin,
  ChevronDown,
  Phone,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { Property, PropertyStatus, ListingPurpose } from "@/types";
import {
  formatNPR,
  formatAreaDisplay,
  formatDate,
} from "@/lib/formatters";
import { PropertyModal } from "@/components/properties/PropertyModal";
import { PropertyDetailModal } from "@/components/properties/PropertyDetailModal";

export default function PropertiesPage() {
  const { properties, users, updateProperty } = useApp();

  // View state: 'grid' or 'table'
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [purposeFilter, setPurposeFilter] = useState<string>("All");
  const [typeFilter, setTypeFilter] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [priceFilter, setPriceFilter] = useState<string>("All");
  const [userFilter, setUserFilter] = useState<string>("All");
  const [areaUnit, setAreaUnit] = useState<"rapd" | "sqft">("rapd");

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);

  // Keep modal in sync with any live status/property changes
  const activeSelectedProperty = useMemo(() => {
    if (!selectedProperty) return null;
    return properties.find((p) => p.id === selectedProperty.id) || selectedProperty;
  }, [properties, selectedProperty]);

  // Filter properties
  const filteredProperties = useMemo(() => {
    return properties.filter((p) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        (p.code && p.code.toLowerCase().includes(q)) ||
        p.title.toLowerCase().includes(q) ||
        p.municipality.toLowerCase().includes(q) ||
        p.ward.toLowerCase().includes(q) ||
        p.kitta_number.toLowerCase().includes(q) ||
        (p.owner_name && p.owner_name.toLowerCase().includes(q));

      if (!matchesSearch) return false;
      if (purposeFilter !== "All" && (p.purpose || "Sale") !== purposeFilter) return false;
      if (typeFilter !== "All" && p.type !== typeFilter) return false;
      if (statusFilter !== "All" && p.status !== statusFilter) return false;
      if (userFilter !== "All" && p.created_by !== userFilter) return false;

      if (priceFilter !== "All") {
        if (priceFilter === "under-1cr" && p.asking_price >= 10000000) return false;
        if (priceFilter === "1cr-3cr" && (p.asking_price < 10000000 || p.asking_price > 30000000)) return false;
        if (priceFilter === "3cr-6cr" && (p.asking_price < 30000000 || p.asking_price > 60000000)) return false;
        if (priceFilter === "6cr-plus" && p.asking_price < 60000000) return false;
      }

      return true;
    });
  }, [properties, searchQuery, purposeFilter, typeFilter, statusFilter, priceFilter, userFilter]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-[#0B0F19] tracking-tight flex items-center gap-2.5">
            <span>Property Asset Portfolio</span>
            <span className="text-xs font-black px-3 py-1 rounded-full bg-[#0B0F19] text-orange-400 border border-slate-800">
              {filteredProperties.length} of {properties.length} Active
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Verified luxury land, residential houses, penthouses, and commercial assets
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Unit Toggle */}
          <button
            onClick={() => setAreaUnit((prev) => (prev === "rapd" ? "sqft" : "rapd"))}
            className="px-3.5 py-2.5 rounded-2xl bg-white border border-slate-200 text-slate-800 font-bold text-xs hover:border-orange-300 hover:text-orange-600 transition-all shadow-xs"
            title="Toggle between Nepali R-A-P-D and Sq. Ft."
          >
            Unit: <span className="text-orange-600 font-black">{areaUnit.toUpperCase()}</span>
          </button>

          {/* View toggle (desktop only) */}
          <div className="hidden sm:inline-flex rounded-2xl p-1 bg-white border border-slate-200 text-slate-500 shadow-xs">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded-xl transition-all ${
                viewMode === "grid"
                  ? "bg-[#0B0F19] text-white shadow-xs"
                  : "hover:text-slate-900"
              }`}
              title="Card View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("table")}
              className={`p-2 rounded-xl transition-all ${
                viewMode === "table"
                  ? "bg-[#0B0F19] text-white shadow-xs"
                  : "hover:text-slate-900"
              }`}
              title="Table View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          {/* Add Property Button */}
          <button
            onClick={() => {
              setEditingProperty(null);
              setIsAddModalOpen(true);
            }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-orange-500 via-orange-600 to-amber-600 text-white font-extrabold text-xs sm:text-sm shadow-md shadow-orange-500/25 active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Property</span>
          </button>
        </div>
      </div>

      {/* Quick Category & Type Pill Tabs (Always visible, one-click filtering) */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { value: "All", label: "All Properties", icon: "🏢" },
          { value: "House", label: "House (घर)", icon: "🏡" },
          { value: "Land", label: "Land (जग्गा)", icon: "🌿" },
          { value: "Residential", label: "Residential (आवासीय)", icon: "🏘️" },
          { value: "Commercial", label: "Commercial (व्यापारिक)", icon: "🏢" },
          { value: "Apartment", label: "Apartment", icon: "🏬" },
        ].map((tab) => {
          const count =
            tab.value === "All"
              ? properties.length
              : properties.filter((p) => p.type === tab.value).length;

          return (
            <button
              key={tab.value}
              onClick={() => setTypeFilter(tab.value)}
              className={`px-4 py-2 rounded-2xl text-xs font-black transition-all flex items-center gap-2 shadow-xs active:scale-95 ${
                typeFilter === tab.value
                  ? "bg-[#0B0F19] text-white shadow-md shadow-slate-900/15"
                  : "bg-white text-slate-700 border border-slate-200/90 hover:border-orange-300 hover:text-orange-600"
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  typeFilter === tab.value
                    ? "bg-orange-500 text-white"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-4 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search Bar */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search assets by title, municipality, ward, kitta number, owner..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-xs sm:text-sm outline-none transition-all"
            />
          </div>

          {/* Filters Bar */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
            <select
              value={purposeFilter}
              onChange={(e) => setPurposeFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-800 outline-none focus:border-orange-500"
            >
              <option value="All">All Categories (Sale & Lease)</option>
              <option value="Sale">🏷️ For Sale (बिक्रीमा)</option>
              <option value="Lease">📜 For Lease (लीजमा)</option>
            </select>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 outline-none focus:border-orange-500"
            >
              <option value="All">All Property Types</option>
              <option value="House">House (घर)</option>
              <option value="Land">Land (जग्गा)</option>
              <option value="Residential">Residential (आवासीय)</option>
              <option value="Commercial">Commercial (व्यापारिक)</option>
              <option value="Apartment">Apartment (अपार्टमेन्ट)</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 outline-none focus:border-orange-500"
            >
              <option value="All">All Statuses</option>
              <option value="Available">Available</option>
              <option value="In Progress">In Progress</option>
              <option value="Sold">Sold</option>
            </select>

            <select
              value={priceFilter}
              onChange={(e) => setPriceFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 outline-none focus:border-orange-500"
            >
              <option value="All">Any Asking Price</option>
              <option value="under-1cr">Under NPR 1 Cr</option>
              <option value="1cr-3cr">NPR 1 Cr – 3 Cr</option>
              <option value="3cr-6cr">NPR 3 Cr – 6 Cr</option>
              <option value="6cr-plus">NPR 6 Cr+</option>
            </select>

            <select
              value={userFilter}
              onChange={(e) => setUserFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 outline-none focus:border-orange-500 hidden md:block"
            >
              <option value="All">Added By: All</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Property Cards / Table Rendering */}
      {filteredProperties.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center mx-auto mb-3">
            <Building2 className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900">No properties matched</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Try adjusting your search criteria or register a new property listing.
          </p>
        </div>
      ) : viewMode === "grid" ? (
        /* GRID VIEW (Luxury Editorial Cards) */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProperties.map((prop) => {
            const thumbnail =
              prop.photos && prop.photos.length > 0
                ? prop.photos[0]
                : "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=600&auto=format&fit=crop&q=80";

            return (
              <div
                key={prop.id}
                onClick={() => setSelectedProperty(prop)}
                className="bg-white rounded-3xl border border-slate-200/90 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.05)] hover:border-orange-400 hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col justify-between cursor-pointer group"
              >
                <div>
                  {/* Image Cover with Dark Gradient Overlay */}
                  <div className="relative aspect-video w-full bg-slate-900 overflow-hidden">
                    <img
                      src={thumbnail}
                      alt={prop.title}
                      className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500 opacity-90"
                    />

                    {/* Top Status & Type Badges */}
                    <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 z-10" onClick={(e) => e.stopPropagation()}>
                      {/* Unique Property Code */}
                      <span className="px-2.5 py-1 rounded-full bg-[#0B0F19] text-amber-400 border border-amber-400/50 text-[10px] font-black tracking-wider shadow-md backdrop-blur-md">
                        {prop.code || `NPL${String(filteredProperties.indexOf(prop) + 1).padStart(3, "0")}`}
                      </span>

                      {/* Interactive Purpose / Category Selector Dropdown (Sale, Lease) */}
                      <div className="relative inline-block">
                        <select
                          value={prop.purpose === "Lease" ? "Lease" : "Sale"}
                          onChange={(e) => {
                            e.stopPropagation();
                            updateProperty(prop.id, { purpose: e.target.value as ListingPurpose });
                          }}
                          onClick={(e) => e.stopPropagation()}
                          className={`cursor-pointer appearance-none pl-2.5 pr-6 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shadow-md backdrop-blur-md border outline-none transition-all ${
                            prop.purpose === "Lease"
                              ? "bg-purple-600/95 hover:bg-purple-500 text-white border-purple-400/40"
                              : "bg-orange-600/95 hover:bg-orange-500 text-white border-orange-400/40"
                          }`}
                          title="Click to change category: For Sale or For Lease"
                        >
                          <option value="Sale" className="bg-[#0B0F19] text-white">🏷️ For Sale</option>
                          <option value="Lease" className="bg-[#0B0F19] text-white">📜 For Lease</option>
                        </select>
                        <ChevronDown className="w-3 h-3 text-white pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2" />
                      </div>

                      {/* Interactive Quick Status Selector */}
                      <div className="relative inline-block">
                        <select
                          value={prop.status}
                          onChange={(e) => {
                            e.stopPropagation();
                            updateProperty(prop.id, { status: e.target.value as PropertyStatus });
                          }}
                          onClick={(e) => e.stopPropagation()}
                          className={`cursor-pointer appearance-none pl-2.5 pr-6 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shadow-md backdrop-blur-md border outline-none transition-all ${
                            prop.status === "Available"
                              ? "bg-emerald-600/95 hover:bg-emerald-500 text-white border-emerald-400/40"
                              : prop.status === "In Progress"
                              ? "bg-amber-600/95 hover:bg-amber-500 text-white border-amber-400/40"
                              : "bg-[#0B0F19]/95 hover:bg-slate-800 text-white border-slate-700"
                          }`}
                          title="Click to update status"
                        >
                          <option value="Available" className="bg-[#0B0F19] text-white">🟢 Available</option>
                          <option value="In Progress" className="bg-[#0B0F19] text-white">🟠 In Progress</option>
                          <option value="Sold" className="bg-[#0B0F19] text-white">🔵 Sold</option>
                        </select>
                        <ChevronDown className="w-3 h-3 text-white pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2" />
                      </div>
                    </div>

                    <div className="absolute top-3 right-3">
                      <span className="px-2.5 py-1 rounded-xl bg-[#0B0F19]/80 backdrop-blur-md text-white border border-white/10 text-[10px] font-extrabold uppercase tracking-wider">
                        {prop.type}
                      </span>
                    </div>

                    {/* Bottom Price Banner in Luxury Obsidian Pill */}
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                      <div className="px-3.5 py-1.5 rounded-xl bg-[#0B0F19]/90 backdrop-blur-md border border-slate-700/80 text-white shadow-lg">
                        <span className="text-[10px] text-slate-400 font-bold mr-1">
                          {prop.purpose === "Lease" ? "LEASE" : "ASKING"}
                        </span>
                        <span className="text-base font-black text-orange-400">
                          {formatNPR(prop.asking_price)}
                        </span>
                        {prop.purpose === "Lease" && (
                          <span className="text-[10px] text-purple-300 font-bold ml-1">/ lease</span>
                        )}
                      </div>

                      {prop.google_maps_link && (
                        <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-md text-white flex items-center justify-center">
                          <MapPin className="w-4 h-4 text-orange-400" />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Body Details */}
                  <div className="p-5 space-y-3">
                    {/* Always-visible Label & Code Badges */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-orange-600 font-black text-xs tracking-wider shrink-0 bg-orange-50 border border-orange-200 px-2 py-0.5 rounded-lg">
                        {prop.code || `NPL${String(filteredProperties.indexOf(prop) + 1).padStart(3, "0")}`}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider shrink-0 ${
                        prop.type === "House"
                          ? "bg-amber-100 text-amber-900 border border-amber-300"
                          : prop.type === "Land"
                          ? "bg-emerald-100 text-emerald-900 border border-emerald-300"
                          : prop.type === "Residential"
                          ? "bg-blue-100 text-blue-900 border border-blue-300"
                          : "bg-slate-100 text-slate-800 border border-slate-300"
                      }`}>
                        🏷️ {prop.type}
                      </span>
                      <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider shrink-0 ${
                        prop.purpose === "Lease"
                          ? "bg-purple-100 text-purple-800 border border-purple-200"
                          : "bg-orange-100 text-orange-800 border border-orange-200"
                      }`}>
                        {prop.purpose === "Lease" ? "For Lease" : "For Sale"}
                      </span>
                    </div>

                    {/* Full Topic / Title — NO TRUNCATION, FULL TOPIC VISIBLE */}
                    <h3 className="font-extrabold text-slate-900 text-base group-hover:text-orange-600 transition-colors break-words leading-snug">
                      {prop.title}
                    </h3>

                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                      <span className="truncate">
                        {prop.municipality}, Ward {prop.ward} • Kitta {prop.kitta_number}
                      </span>
                    </div>

                    {/* Dimensions & Facing */}
                    <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
                      <div>
                        <span className="text-slate-400 font-bold block text-[10px] uppercase tracking-wider">
                          Area ({areaUnit.toUpperCase()})
                        </span>
                        <span className="text-slate-900 font-black text-sm">
                          {formatAreaDisplay(
                            areaUnit,
                            prop.area_ropani,
                            prop.area_aana,
                            prop.area_paisa,
                            prop.area_daam,
                            prop.area_sqft
                          )}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-slate-400 font-bold block text-[10px] uppercase tracking-wider">
                          Facing
                        </span>
                        <span className="text-slate-800 font-bold text-xs">
                          {prop.facing}
                        </span>
                      </div>
                    </div>

                    {/* Owner & Lalpurja Status */}
                    <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100 gap-2">
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="text-slate-400">Owner:</span>
                        <strong className="text-slate-800 truncate">{prop.owner_name || "Direct"}</strong>
                        {prop.owner_phone && (
                          <a
                            href={`tel:${prop.owner_phone}`}
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-orange-600 hover:text-orange-700 hover:underline shrink-0"
                            title="Call owner"
                          >
                            <Phone className="w-3 h-3" />
                            <span>{prop.owner_phone}</span>
                          </a>
                        )}
                      </div>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-black text-slate-700 shrink-0">
                        {prop.lalpurja_status}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="px-5 py-2.5 bg-slate-50 border-t border-slate-100 text-[11px] text-slate-400 flex items-center justify-between">
                  <span>Added by {prop.created_by_name?.split(" ")[0] || "Team"}</span>
                  <span>{formatDate(prop.updated_at || prop.created_at)}</span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* TABLE VIEW (Desktop Table + Mobile Cards fallback) */
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] overflow-hidden">
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0B0F19] text-white uppercase text-[10px] font-black tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">Property Asset</th>
                  <th className="py-3.5 px-3">Purpose</th>
                  <th className="py-3.5 px-3">Type</th>
                  <th className="py-3.5 px-3">Location & Kitta</th>
                  <th className="py-3.5 px-3">Area ({areaUnit.toUpperCase()})</th>
                  <th className="py-3.5 px-3">Asking / Rent Price</th>
                  <th className="py-3.5 px-3">Status</th>
                  <th className="py-3.5 px-3">Owner Contact</th>
                  <th className="py-3.5 px-3">Lalpurja</th>
                  <th className="py-3.5 px-4 text-right">Added By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProperties.map((prop) => (
                  <tr
                    key={prop.id}
                    onClick={() => setSelectedProperty(prop)}
                    className="hover:bg-orange-50/30 cursor-pointer transition-colors"
                  >
                    <td className="py-4 px-4 font-bold text-slate-900 min-w-[220px]">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded-md bg-orange-100 text-orange-900 border border-orange-200 text-[10px] font-black shrink-0 tracking-wider">
                            {prop.code || `NPL${String(filteredProperties.indexOf(prop) + 1).padStart(3, "0")}`}
                          </span>
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase shrink-0 ${
                            prop.type === "House"
                              ? "bg-amber-100 text-amber-900 border border-amber-300"
                              : prop.type === "Land"
                              ? "bg-emerald-100 text-emerald-900 border border-emerald-300"
                              : prop.type === "Residential"
                              ? "bg-blue-100 text-blue-900 border border-blue-300"
                              : "bg-slate-100 text-slate-800"
                          }`}>
                            {prop.type}
                          </span>
                        </div>
                        <div className="text-slate-900 font-extrabold break-words leading-snug">
                          {prop.title}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-3" onClick={(e) => e.stopPropagation()}>
                      {/* Interactive Purpose Selector in Table */}
                      <div className="relative inline-block">
                        <select
                          value={prop.purpose === "Lease" ? "Lease" : "Sale"}
                          onChange={(e) => {
                            e.stopPropagation();
                            updateProperty(prop.id, { purpose: e.target.value as ListingPurpose });
                          }}
                          className={`cursor-pointer appearance-none pl-2.5 pr-6 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border outline-none transition-all ${
                            prop.purpose === "Lease"
                              ? "bg-purple-50 text-purple-800 border-purple-300 hover:bg-purple-100"
                              : "bg-orange-50 text-orange-800 border-orange-300 hover:bg-orange-100"
                          }`}
                          title="Click to switch category: For Sale or For Lease"
                        >
                          <option value="Sale" className="bg-white text-slate-900">🏷️ Sale</option>
                          <option value="Lease" className="bg-white text-slate-900">📜 Lease</option>
                        </select>
                        <ChevronDown className="w-3 h-3 text-slate-400 pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2" />
                      </div>
                    </td>
                    <td className="py-4 px-3">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 font-bold text-slate-800 text-[11px]">
                        {prop.type}
                      </span>
                    </td>
                    <td className="py-4 px-3 text-slate-600 truncate">
                      {prop.municipality} - W{prop.ward} (Kitta {prop.kitta_number})
                    </td>
                    <td className="py-4 px-3 font-bold text-orange-600">
                      {formatAreaDisplay(
                        areaUnit,
                        prop.area_ropani,
                        prop.area_aana,
                        prop.area_paisa,
                        prop.area_daam,
                        prop.area_sqft
                      )}
                    </td>
                    <td className="py-4 px-3 font-black text-slate-900 text-sm">
                      {formatNPR(prop.asking_price)}
                      {prop.purpose === "Lease" && (
                        <span className="text-[10px] font-semibold text-purple-600 block">/ lease</span>
                      )}
                    </td>
                    <td className="py-4 px-3" onClick={(e) => e.stopPropagation()}>
                      {/* Interactive Status Selector in Table */}
                      <div className="relative inline-block">
                        <select
                          value={prop.status}
                          onChange={(e) => {
                            e.stopPropagation();
                            updateProperty(prop.id, { status: e.target.value as PropertyStatus });
                          }}
                          className={`cursor-pointer appearance-none pl-2.5 pr-6 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border outline-none transition-all ${
                            prop.status === "Available"
                              ? "bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100"
                              : prop.status === "In Progress"
                              ? "bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100"
                              : "bg-[#0B0F19] text-white border-slate-700 hover:bg-slate-800"
                          }`}
                          title="Click to change status"
                        >
                          <option value="Available" className="bg-white text-slate-900">🟢 Available</option>
                          <option value="In Progress" className="bg-white text-slate-900">🟠 In Progress</option>
                          <option value="Sold" className="bg-white text-slate-900">🔵 Sold</option>
                        </select>
                        <ChevronDown className="w-3 h-3 text-slate-400 pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2" />
                      </div>
                    </td>
                    <td className="py-4 px-3 text-slate-700">
                      <div className="font-bold text-slate-900 truncate max-w-[120px]">
                        {prop.owner_name || "Direct"}
                      </div>
                      {prop.owner_phone && (
                        <a
                          href={`tel:${prop.owner_phone}`}
                          onClick={(e) => e.stopPropagation()}
                          className="text-[11px] text-orange-600 hover:underline flex items-center gap-1 font-semibold"
                        >
                          <Phone className="w-2.5 h-2.5" />
                          {prop.owner_phone}
                        </a>
                      )}
                    </td>
                    <td className="py-4 px-3 text-slate-500 font-semibold">
                      {prop.lalpurja_status}
                    </td>
                    <td className="py-4 px-4 text-right text-slate-500">
                      <span className="block font-bold text-slate-800">
                        {prop.created_by_name?.split(" ")[0]}
                      </span>
                      <span className="text-[10px]">{formatDate(prop.created_at)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Fallback */}
          <div className="md:hidden divide-y divide-slate-100">
            {filteredProperties.map((prop) => (
              <div
                key={prop.id}
                onClick={() => setSelectedProperty(prop)}
                className="p-4 space-y-2 hover:bg-orange-50/30 cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5 flex-1 min-w-0">
                    {/* Unique Property Code */}
                    <span className="px-1.5 py-0.5 rounded-md bg-orange-100 text-orange-900 text-[9px] font-black border border-orange-200 shrink-0">
                      {prop.code || `NPL${String(filteredProperties.indexOf(prop) + 1).padStart(3, "0")}`}
                    </span>

                    {/* Interactive Purpose Selector on Mobile */}
                    <div className="relative inline-block shrink-0" onClick={(e) => e.stopPropagation()}>
                      <select
                        value={prop.purpose === "Lease" ? "Lease" : "Sale"}
                        onChange={(e) => {
                          e.stopPropagation();
                          updateProperty(prop.id, { purpose: e.target.value as ListingPurpose });
                        }}
                        className={`cursor-pointer appearance-none pl-2 pr-5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border outline-none ${
                          prop.purpose === "Lease"
                            ? "bg-purple-100 text-purple-800 border-purple-300"
                            : "bg-orange-100 text-orange-800 border-orange-300"
                        }`}
                      >
                        <option value="Sale">Sale</option>
                        <option value="Lease">Lease</option>
                      </select>
                      <ChevronDown className="w-2.5 h-2.5 text-slate-400 pointer-events-none absolute right-1 top-1/2 -translate-y-1/2" />
                    </div>

                    <h4 className="font-bold text-slate-900 text-sm line-clamp-1">
                      {prop.title}
                    </h4>
                  </div>

                  {/* Interactive Status Selector on Mobile */}
                  <div className="relative inline-block shrink-0" onClick={(e) => e.stopPropagation()}>
                    <select
                      value={prop.status}
                      onChange={(e) => {
                        e.stopPropagation();
                        updateProperty(prop.id, { status: e.target.value as PropertyStatus });
                      }}
                      className={`cursor-pointer appearance-none pl-2 pr-5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border outline-none ${
                        prop.status === "Available"
                          ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                          : prop.status === "In Progress"
                          ? "bg-amber-50 text-amber-800 border-amber-300"
                          : "bg-[#0B0F19] text-white border-slate-700"
                      }`}
                    >
                      <option value="Available">🟢 Available</option>
                      <option value="In Progress">🟠 In Progress</option>
                      <option value="Sold">🔵 Sold</option>
                    </select>
                    <ChevronDown className="w-2.5 h-2.5 text-slate-400 pointer-events-none absolute right-1 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                <div className="text-xs text-slate-500 truncate">
                  {prop.municipality}, Ward {prop.ward} • Kitta {prop.kitta_number}
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="font-black text-orange-600">
                    {formatNPR(prop.asking_price)}{" "}
                    {prop.purpose === "Lease" ? "/ lease" : ""}
                  </span>
                  <span className="font-medium text-slate-700">
                    {formatAreaDisplay(
                      areaUnit,
                      prop.area_ropani,
                      prop.area_aana,
                      prop.area_paisa,
                      prop.area_daam,
                      prop.area_sqft
                    )}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modals */}
      <PropertyModal
        key={editingProperty?.id ?? "new"}
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingProperty(null);
        }}
        propertyToEdit={editingProperty}
      />

      <PropertyDetailModal
        property={activeSelectedProperty}
        onClose={() => setSelectedProperty(null)}
        onEdit={(prop) => {
          setSelectedProperty(null);
          setEditingProperty(prop);
          setIsAddModalOpen(true);
        }}
      />
    </div>
  );
}
