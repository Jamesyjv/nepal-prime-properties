"use client";

import React, { useState, useMemo } from "react";
import {
  Building2,
  Plus,
  Search,
  Filter,
  LayoutGrid,
  List,
  MapPin,
  ExternalLink,
  Video,
  FileCheck,
  Compass,
  ArrowUpDown,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { Property, PropertyType, PropertyStatus } from "@/types";
import {
  formatNPR,
  formatAreaDisplay,
  formatDate,
} from "@/lib/formatters";
import { PropertyModal } from "@/components/properties/PropertyModal";
import { PropertyDetailModal } from "@/components/properties/PropertyDetailModal";

export default function PropertiesPage() {
  const { properties, users } = useApp();

  // View state: 'grid' or 'table'
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [priceFilter, setPriceFilter] = useState<string>("All");
  const [userFilter, setUserFilter] = useState<string>("All");
  const [areaUnit, setAreaUnit] = useState<"rapd" | "sqft">("rapd");

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);

  // Filter properties
  const filteredProperties = useMemo(() => {
    return properties.filter((p) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.municipality.toLowerCase().includes(q) ||
        p.ward.toLowerCase().includes(q) ||
        p.kitta_number.toLowerCase().includes(q) ||
        (p.owner_name && p.owner_name.toLowerCase().includes(q));

      if (!matchesSearch) return false;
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
  }, [properties, searchQuery, typeFilter, statusFilter, priceFilter, userFilter]);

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
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 outline-none focus:border-orange-500"
            >
              <option value="All">All Property Types</option>
              <option value="Land">Land (जग्गा)</option>
              <option value="House">House (घर)</option>
              <option value="Apartment">Apartment</option>
              <option value="Commercial">Commercial</option>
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
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span
                        className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shadow-md backdrop-blur-xs ${
                          prop.status === "Available"
                            ? "bg-emerald-500 text-white"
                            : prop.status === "In Progress"
                            ? "bg-orange-500 text-white"
                            : "bg-[#0B0F19] text-white border border-slate-700"
                        }`}
                      >
                        {prop.status}
                      </span>
                    </div>

                    <div className="absolute top-3 right-3">
                      <span className="px-2.5 py-1 rounded-xl bg-[#0B0F19]/80 backdrop-blur-md text-white border border-white/10 text-[10px] font-extrabold uppercase tracking-wider">
                        {prop.type}
                      </span>
                    </div>

                    {/* Bottom Price Banner in Luxury Obsidian Pill */}
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                      <div className="px-3.5 py-1.5 rounded-xl bg-[#0B0F19]/90 backdrop-blur-md border border-slate-700/80 text-white shadow-lg">
                        <span className="text-[11px] text-slate-400 font-bold mr-1">ASKING</span>
                        <span className="text-base font-black text-orange-400">
                          {formatNPR(prop.asking_price)}
                        </span>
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
                    <h3 className="font-extrabold text-slate-900 text-base line-clamp-1 group-hover:text-orange-600 transition-colors">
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
                    <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
                      <span>Owner: <strong className="text-slate-800">{prop.owner_name || "Direct"}</strong></span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-black text-slate-700">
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
                  <th className="py-3.5 px-3">Type</th>
                  <th className="py-3.5 px-3">Location & Kitta</th>
                  <th className="py-3.5 px-3">Area ({areaUnit.toUpperCase()})</th>
                  <th className="py-3.5 px-3">Asking Price</th>
                  <th className="py-3.5 px-3">Status</th>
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
                    <td className="py-4 px-4 font-bold text-slate-900 max-w-xs truncate">
                      {prop.title}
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
                    </td>
                    <td className="py-4 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                          prop.status === "Available"
                            ? "bg-emerald-100 text-emerald-800"
                            : prop.status === "In Progress"
                            ? "bg-orange-100 text-orange-800"
                            : "bg-[#0B0F19] text-white"
                        }`}
                      >
                        {prop.status}
                      </span>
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
                  <h4 className="font-bold text-slate-900 text-sm line-clamp-1">
                    {prop.title}
                  </h4>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase shrink-0 ${
                      prop.status === "Available"
                        ? "bg-emerald-100 text-emerald-800"
                        : prop.status === "In Progress"
                        ? "bg-orange-100 text-orange-800"
                        : "bg-[#0B0F19] text-white"
                    }`}
                  >
                    {prop.status}
                  </span>
                </div>

                <div className="text-xs text-slate-500 truncate">
                  {prop.municipality}, Ward {prop.ward} • Kitta {prop.kitta_number}
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="font-black text-orange-600">
                    {formatNPR(prop.asking_price)}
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
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingProperty(null);
        }}
        propertyToEdit={editingProperty}
      />

      <PropertyDetailModal
        property={selectedProperty}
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
