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

  // View state: 'grid' or 'table' (on mobile always cards)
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
      // Search
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.municipality.toLowerCase().includes(q) ||
        p.ward.toLowerCase().includes(q) ||
        p.kitta_number.toLowerCase().includes(q) ||
        (p.owner_name && p.owner_name.toLowerCase().includes(q));

      if (!matchesSearch) return false;

      // Type filter
      if (typeFilter !== "All" && p.type !== typeFilter) return false;

      // Status filter
      if (statusFilter !== "All" && p.status !== statusFilter) return false;

      // User filter
      if (userFilter !== "All" && p.created_by !== userFilter) return false;

      // Price filter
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
          <h2 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2">
            <span>Property Inventory</span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700">
              {filteredProperties.length} of {properties.length}
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
            Manage land, houses, apartments, and commercial listings in Nepal
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Unit Toggle */}
          <button
            onClick={() => setAreaUnit((prev) => (prev === "rapd" ? "sqft" : "rapd"))}
            className="px-3 py-2 rounded-xl bg-orange-50 border border-orange-200 text-orange-700 font-bold text-xs hover:bg-orange-100 transition-colors"
            title="Toggle between Nepali R-A-P-D and Sq. Ft."
          >
            Unit: {areaUnit.toUpperCase()}
          </button>

          {/* View toggle (desktop only) */}
          <div className="hidden sm:inline-flex rounded-xl p-1 bg-white border border-orange-100 text-gray-500">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === "grid"
                  ? "bg-[#FFF7ED] text-orange-600 font-semibold"
                  : "hover:text-gray-900"
              }`}
              title="Card View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("table")}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === "table"
                  ? "bg-[#FFF7ED] text-orange-600 font-semibold"
                  : "hover:text-gray-900"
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
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs sm:text-sm shadow-md shadow-orange-500/20 active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Property</span>
          </button>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white rounded-2xl border border-orange-100 p-4 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search Bar */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search by title, municipality, ward, kitta number, owner..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-xs sm:text-sm outline-none transition-all"
            />
          </div>

          {/* Filters Bar */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-700 outline-none focus:border-orange-500"
            >
              <option value="All">All Types</option>
              <option value="Land">Land</option>
              <option value="House">House</option>
              <option value="Apartment">Apartment</option>
              <option value="Commercial">Commercial</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-700 outline-none focus:border-orange-500"
            >
              <option value="All">All Statuses</option>
              <option value="Available">Available</option>
              <option value="In Progress">In Progress</option>
              <option value="Sold">Sold</option>
            </select>

            <select
              value={priceFilter}
              onChange={(e) => setPriceFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-700 outline-none focus:border-orange-500"
            >
              <option value="All">Any Price</option>
              <option value="under-1cr">Under NPR 1 Cr</option>
              <option value="1cr-3cr">NPR 1 Cr – 3 Cr</option>
              <option value="3cr-6cr">NPR 3 Cr – 6 Cr</option>
              <option value="6cr-plus">NPR 6 Cr+</option>
            </select>

            <select
              value={userFilter}
              onChange={(e) => setUserFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-700 outline-none focus:border-orange-500 hidden md:block"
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
        <div className="bg-white rounded-3xl border border-orange-100 p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center mx-auto mb-3">
            <Building2 className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-gray-900">No properties matched</h3>
          <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
            Try adjusting your search query or filters, or add a new property listing.
          </p>
          <button
            onClick={() => {
              setSearchQuery("");
              setTypeFilter("All");
              setStatusFilter("All");
              setPriceFilter("All");
              setUserFilter("All");
            }}
            className="mt-4 px-4 py-2 rounded-xl bg-orange-50 text-orange-600 font-semibold text-xs hover:bg-orange-100"
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === "grid" ? (
        /* GRID VIEW (Auto-cards on mobile and desktop) */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProperties.map((prop) => {
            const thumbnail =
              prop.photos && prop.photos.length > 0
                ? prop.photos[0]
                : "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=600&auto=format&fit=crop&q=80";

            return (
              <div
                key={prop.id}
                onClick={() => setSelectedProperty(prop)}
                className="bg-white rounded-3xl border border-orange-100 shadow-xs hover:border-orange-300 hover:shadow-md transition-all overflow-hidden flex flex-col justify-between cursor-pointer group"
              >
                <div>
                  {/* Image Cover & Badges */}
                  <div className="relative aspect-video w-full bg-gray-100 overflow-hidden">
                    <img
                      src={thumbnail}
                      alt={prop.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />

                    {/* Status badge */}
                    <div className="absolute top-3 left-3">
                      <span
                        className={`px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider shadow-sm ${
                          prop.status === "Available"
                            ? "bg-emerald-500 text-white"
                            : prop.status === "In Progress"
                            ? "bg-orange-500 text-white"
                            : "bg-blue-600 text-white"
                        }`}
                      >
                        {prop.status}
                      </span>
                    </div>

                    {/* Type badge */}
                    <div className="absolute top-3 right-3">
                      <span className="px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-xs text-white text-[11px] font-bold">
                        {prop.type}
                      </span>
                    </div>

                    {/* Price banner */}
                    <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-3 pt-6 text-white">
                      <div className="text-xl font-black">
                        {formatNPR(prop.asking_price)}
                      </div>
                    </div>
                  </div>

                  {/* Body Details */}
                  <div className="p-4 space-y-2.5">
                    <h3 className="font-bold text-gray-900 text-base line-clamp-1 group-hover:text-orange-600 transition-colors">
                      {prop.title}
                    </h3>

                    <div className="flex items-center gap-1.5 text-xs text-gray-500">
                      <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                      <span className="truncate">
                        {prop.municipality}, Ward {prop.ward} • Kitta {prop.kitta_number}
                      </span>
                    </div>

                    {/* Dimensions & Facing */}
                    <div className="flex items-center justify-between text-xs pt-1 border-t border-orange-50">
                      <div className="font-bold text-gray-800">
                        Area:{" "}
                        <span className="text-orange-600 font-extrabold">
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
                      <span className="text-gray-500">{prop.facing} Facing</span>
                    </div>

                    {/* Owner & Lalpurja Status */}
                    <div className="flex items-center justify-between text-xs text-gray-500 pt-1">
                      <span>Owner: {prop.owner_name || "Direct"}</span>
                      <span className="px-1.5 py-0.5 rounded bg-gray-100 text-[10px] font-bold text-gray-700">
                        {prop.lalpurja_status}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Footer: Audit Trail */}
                <div className="px-4 py-2.5 bg-[#FFF7ED]/40 border-t border-orange-100 text-[11px] text-gray-500 flex items-center justify-between">
                  <span>Added by {prop.created_by_name?.split(" ")[0] || "Team"}</span>
                  <span>{formatDate(prop.updated_at || prop.created_at)}</span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* TABLE VIEW (Auto falls back to cards on mobile via hidden md:block) */
        <div className="bg-white rounded-3xl border border-orange-100 shadow-xs overflow-hidden">
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FFF7ED]/70 border-b border-orange-100 text-gray-600 uppercase text-[11px] font-bold">
                <tr>
                  <th className="py-3 px-4">Property</th>
                  <th className="py-3 px-3">Type</th>
                  <th className="py-3 px-3">Location & Kitta</th>
                  <th className="py-3 px-3">Area ({areaUnit.toUpperCase()})</th>
                  <th className="py-3 px-3">Asking Price</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Lalpurja</th>
                  <th className="py-3 px-4 text-right">Added By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-orange-50">
                {filteredProperties.map((prop) => (
                  <tr
                    key={prop.id}
                    onClick={() => setSelectedProperty(prop)}
                    className="hover:bg-[#FFF7ED]/40 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-4 font-bold text-gray-900 max-w-xs truncate">
                      {prop.title}
                    </td>
                    <td className="py-3.5 px-3">
                      <span className="px-2 py-0.5 rounded bg-gray-100 font-semibold text-gray-700">
                        {prop.type}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-gray-600 truncate">
                      {prop.municipality} - W{prop.ward} (Kitta {prop.kitta_number})
                    </td>
                    <td className="py-3.5 px-3 font-semibold text-orange-600">
                      {formatAreaDisplay(
                        areaUnit,
                        prop.area_ropani,
                        prop.area_aana,
                        prop.area_paisa,
                        prop.area_daam,
                        prop.area_sqft
                      )}
                    </td>
                    <td className="py-3.5 px-3 font-black text-gray-900">
                      {formatNPR(prop.asking_price)}
                    </td>
                    <td className="py-3.5 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          prop.status === "Available"
                            ? "bg-emerald-100 text-emerald-800"
                            : prop.status === "In Progress"
                            ? "bg-orange-100 text-orange-800"
                            : "bg-blue-100 text-blue-800"
                        }`}
                      >
                        {prop.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-gray-500 font-medium">
                      {prop.lalpurja_status}
                    </td>
                    <td className="py-3.5 px-4 text-right text-gray-500">
                      <span className="block font-semibold text-gray-700">
                        {prop.created_by_name?.split(" ")[0]}
                      </span>
                      <span className="text-[10px]">{formatDate(prop.created_at)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card fallback */}
          <div className="md:hidden divide-y divide-orange-100">
            {filteredProperties.map((prop) => (
              <div
                key={prop.id}
                onClick={() => setSelectedProperty(prop)}
                className="p-4 space-y-2 hover:bg-orange-50/50 cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <h4 className="font-bold text-gray-900 text-sm line-clamp-1">
                    {prop.title}
                  </h4>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase shrink-0 ${
                      prop.status === "Available"
                        ? "bg-emerald-100 text-emerald-800"
                        : prop.status === "In Progress"
                        ? "bg-orange-100 text-orange-800"
                        : "bg-blue-100 text-blue-800"
                    }`}
                  >
                    {prop.status}
                  </span>
                </div>

                <div className="text-xs text-gray-500 truncate">
                  {prop.municipality}, Ward {prop.ward} • Kitta {prop.kitta_number}
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="font-extrabold text-orange-600">
                    {formatNPR(prop.asking_price)}
                  </span>
                  <span className="font-medium text-gray-700">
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

      {/* Add / Edit Modal */}
      <PropertyModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingProperty(null);
        }}
        propertyToEdit={editingProperty}
      />

      {/* Detail / Full View Modal */}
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
