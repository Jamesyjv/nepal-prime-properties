"use client";

import React, { useState, useMemo } from "react";
import {
  X,
  Building2,
  MapPin,
  Upload,
  Calculator,
  Trash2,
} from "lucide-react";
import {
  Property,
  PropertyType,
  PropertyStatus,
  LalpurjaStatus,
  FacingDirection,
  ListingPurpose,
} from "@/types";
import {
  rapdToSqft,
  sqftToRapd,
  formatNPR,
} from "@/lib/formatters";
import { useApp } from "@/context/AppContext";

interface PropertyModalProps {
  isOpen: boolean;
  onClose: () => void;
  propertyToEdit?: Property | null;
}

export function PropertyModal({
  isOpen,
  onClose,
  propertyToEdit,
}: PropertyModalProps) {
  const { clients, addProperty, updateProperty, properties } = useApp();

  const isEditing = Boolean(propertyToEdit);

  // Auto-calculated next code preview (NPL001+)
  const nextGeneratedCode = useMemo(() => {
    if (propertyToEdit?.code) return propertyToEdit.code;
    let maxNum = 0;
    properties.forEach((p) => {
      if (p.code) {
        const match = p.code.match(/NPL(\d+)/i);
        if (match) {
          const num = parseInt(match[1], 10);
          if (num > maxNum) maxNum = num;
        }
      }
    });
    return `NPL${String(maxNum + 1).padStart(3, "0")}`;
  }, [properties, propertyToEdit]);

  // Form State - initialized from props; parent uses key={} to remount on target change
  const [code, setCode] = useState(() => propertyToEdit?.code ?? "");
  const [title, setTitle] = useState(() => propertyToEdit?.title ?? "");
  const [type, setType] = useState<PropertyType>(() => propertyToEdit?.type ?? "Land");
  const [municipality, setMunicipality] = useState(() => propertyToEdit?.municipality ?? "Kathmandu Metropolitan City");
  const [ward, setWard] = useState(() => propertyToEdit?.ward ?? "1");
  const [kittaNumber, setKittaNumber] = useState(() => propertyToEdit?.kitta_number ?? "");

  // Area state
  const [areaUnit, setAreaUnit] = useState<"rapd" | "sqft">(() => propertyToEdit?.area_unit ?? "rapd");
  const [ropani, setRopani] = useState<number>(() => propertyToEdit?.area_ropani ?? 0);
  const [aana, setAana] = useState<number>(() => propertyToEdit?.area_aana ?? (propertyToEdit ? 0 : 4));
  const [paisa, setPaisa] = useState<number>(() => propertyToEdit?.area_paisa ?? 0);
  const [daam, setDaam] = useState<number>(() => propertyToEdit?.area_daam ?? 0);
  const [sqft, setSqft] = useState<number>(() => propertyToEdit?.area_sqft ?? (propertyToEdit ? 0 : rapdToSqft(0, 4, 0, 0)));

  // Details
  const [purpose, setPurpose] = useState<ListingPurpose>(() => propertyToEdit?.purpose ?? "Sale");
  const [roadWidth, setRoadWidth] = useState(() => propertyToEdit?.road_width ?? "16 ft pitched");
  const [facing, setFacing] = useState<FacingDirection>(() => propertyToEdit?.facing ?? "East");
  const [askingPrice, setAskingPrice] = useState<number>(() => propertyToEdit?.asking_price ?? (propertyToEdit ? 0 : 15000000));
  const [ownerId, setOwnerId] = useState(() => propertyToEdit?.owner_id ?? clients.find((c) => c.type === "Owner")?.id ?? "");
  const [ownerName, setOwnerName] = useState(() => propertyToEdit?.owner_name ?? "");
  const [ownerPhone, setOwnerPhone] = useState(() => propertyToEdit?.owner_phone ?? "");
  const [ownerAlternatePhone, setOwnerAlternatePhone] = useState(() => propertyToEdit?.owner_alternate_phone ?? "");
  const [lalpurjaStatus, setLalpurjaStatus] = useState<LalpurjaStatus>(() => propertyToEdit?.lalpurja_status ?? "Available");
  const [notes, setNotes] = useState(() => propertyToEdit?.notes ?? "");
  const [status, setStatus] = useState<PropertyStatus>(() => propertyToEdit?.status ?? "Available");

  // Media & Links
  const [googleMapsLink, setGoogleMapsLink] = useState(() => propertyToEdit?.google_maps_link ?? "");
  const [photoLinks, setPhotoLinks] = useState(() => propertyToEdit?.photo_links ?? "");
  const [videoLink, setVideoLink] = useState(() => propertyToEdit?.video_link ?? "");
  const [photos, setPhotos] = useState<string[]>(() => propertyToEdit?.photos ?? ["https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&auto=format&fit=crop&q=80"]);
  const [newPhotoUrl, setNewPhotoUrl] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sync RAPD and SqFt
  const handleRapdChange = (r: number, a: number, p: number, d: number) => {
    setRopani(r);
    setAana(a);
    setPaisa(p);
    setDaam(d);
    setSqft(rapdToSqft(r, a, p, d));
  };

  const handleSqftChange = (val: number) => {
    setSqft(val);
    const converted = sqftToRapd(val);
    setRopani(converted.ropani);
    setAana(converted.aana);
    setPaisa(converted.paisa);
    setDaam(converted.daam);
  };

  // Add photo url
  const handleAddPhotoUrl = () => {
    if (!newPhotoUrl.trim()) return;
    setPhotos((prev) => [...prev, newPhotoUrl.trim()]);
    setNewPhotoUrl("");
  };

  // Handle local file upload (converts to data URL for instant viewing / storage)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setPhotos((prev) => [...prev, event.target!.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleOwnerSelect = (selectedId: string) => {
    setOwnerId(selectedId);
    const found = clients.find((c) => c.id === selectedId);
    if (found) {
      setOwnerName(found.name);
      setOwnerPhone(found.phone);
      if (found.secondary_phone) setOwnerAlternatePhone(found.secondary_phone);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError("Please provide a property title.");
      return;
    }
    if (!municipality.trim()) {
      setError("Please specify the municipality.");
      return;
    }
    if (!askingPrice || askingPrice <= 0) {
      setError("Please provide a valid asking price in NPR.");
      return;
    }

    setIsSubmitting(true);

    try {
      const selectedOwner = clients.find((c) => c.id === ownerId);
      const resolvedOwnerName = ownerName.trim() || selectedOwner?.name || "Direct Owner";
      const resolvedOwnerPhone = ownerPhone.trim() || selectedOwner?.phone || "";

      const payload = {
        code: code.trim() ? code.trim().toUpperCase() : undefined,
        title: title.trim(),
        type,
        purpose,
        municipality: municipality.trim(),
        ward: ward.trim() || "1",
        kitta_number: kittaNumber.trim() || "N/A",
        area_unit: areaUnit,
        area_ropani: Number(ropani) || 0,
        area_aana: Number(aana) || 0,
        area_paisa: Number(paisa) || 0,
        area_daam: Number(daam) || 0,
        area_sqft: Number(sqft) || 0,
        road_width: roadWidth.trim() || "Standard road",
        facing,
        asking_price: Number(askingPrice),
        owner_id: ownerId || undefined,
        owner_name: resolvedOwnerName,
        owner_phone: resolvedOwnerPhone || undefined,
        owner_alternate_phone: ownerAlternatePhone.trim() || selectedOwner?.secondary_phone || undefined,
        lalpurja_status: lalpurjaStatus,
        notes: notes.trim(),
        status,
        google_maps_link: googleMapsLink.trim(),
        photos,
        photo_links: photoLinks.trim(),
        video_link: videoLink.trim(),
      };

      if (isEditing && propertyToEdit) {
        await updateProperty(propertyToEdit.id, payload);
      } else {
        await addProperty(payload);
      }

      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save property");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const ownerClients = clients.filter((c) => c.type === "Owner");

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl border border-orange-100 overflow-hidden my-6 animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-5 sm:p-6 border-b border-orange-100 bg-[#FFF7ED]/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-orange-500 text-white flex items-center justify-center shadow-sm">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                {isEditing ? "Edit Property Record" : "Add New Property"}
              </h2>
              <p className="text-xs text-gray-500">
                Nepal Prime Properties Inventory Database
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-6 max-h-[78vh] overflow-y-auto">
          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
              {error}
            </div>
          )}

          {/* Basic Info */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-orange-600 uppercase tracking-wider flex items-center justify-between">
              <span>1. Basic Property Details</span>
              <span className="text-[10px] text-gray-500 font-semibold">Select Sale or Lease</span>
            </h3>

            {/* Purpose Toggle: For Sale vs For Lease */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Listing Purpose / Category (प्रयोजन) *
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPurpose("Sale")}
                  className={`flex items-center justify-center gap-2 py-3 px-4 rounded-2xl border-2 text-xs sm:text-sm font-extrabold transition-all ${
                    purpose === "Sale"
                      ? "bg-orange-500 text-white border-orange-600 shadow-md shadow-orange-500/20"
                      : "bg-white text-gray-700 border-gray-200 hover:bg-orange-50/50"
                  }`}
                >
                  <span>🏷️ For Sale (बिक्रीमा)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPurpose("Lease")}
                  className={`flex items-center justify-center gap-2 py-3 px-4 rounded-2xl border-2 text-xs sm:text-sm font-extrabold transition-all ${
                    purpose === "Lease"
                      ? "bg-purple-600 text-white border-purple-700 shadow-md shadow-purple-600/20"
                      : "bg-white text-gray-700 border-gray-200 hover:bg-purple-50/50"
                  }`}
                >
                  <span>📜 For Lease (लीजमा)</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Property Code (कोड)
                </label>
                <input
                  type="text"
                  placeholder={nextGeneratedCode}
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-orange-200 bg-orange-50/50 font-black tracking-wider text-orange-800 text-sm outline-none focus:border-orange-500 transition-all uppercase"
                />
                <p className="text-[10px] text-gray-400 mt-1">Auto: {nextGeneratedCode}</p>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Property Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Modern 4BHK Villa with Landscaped Garden"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-sm outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Property Type *
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as PropertyType)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-sm outline-none bg-white transition-all font-medium"
                >
                  <option value="House">🏡 House (घर)</option>
                  <option value="Land">🌿 Land (जग्गा)</option>
                  <option value="Residential">🏘️ Residential (आवासीय)</option>
                  <option value="Commercial">🏢 Commercial (व्यापारिक)</option>
                  <option value="Apartment">🏢 Apartment (अपार्टमेन्ट)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Municipality / Location *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Lalitpur Metropolitan City"
                  value={municipality}
                  onChange={(e) => setMunicipality(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-sm outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Ward No. *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 3"
                  value={ward}
                  onChange={(e) => setWard(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-sm outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Kitta Number (कित्ता नं.) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 245"
                  value={kittaNumber}
                  onChange={(e) => setKittaNumber(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-sm outline-none transition-all"
                />
              </div>
            </div>
          </div>

          {/* Area & Dimensions with RAPD <-> Sq Ft Toggle */}
          <div className="p-4 rounded-2xl bg-orange-50/50 border border-orange-100 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-orange-700 uppercase tracking-wider flex items-center gap-1.5">
                <Calculator className="w-4 h-4" />
                <span>2. Area Measurement & Unit Toggle</span>
              </span>

              {/* Unit Toggle Buttons */}
              <div className="inline-flex rounded-lg p-0.5 bg-white border border-orange-200 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setAreaUnit("rapd")}
                  className={`px-3 py-1 rounded-md transition-colors ${
                    areaUnit === "rapd"
                      ? "bg-orange-500 text-white shadow-xs"
                      : "text-gray-600 hover:text-orange-600"
                  }`}
                >
                  R-A-P-D (रोपनी-आना)
                </button>
                <button
                  type="button"
                  onClick={() => setAreaUnit("sqft")}
                  className={`px-3 py-1 rounded-md transition-colors ${
                    areaUnit === "sqft"
                      ? "bg-orange-500 text-white shadow-xs"
                      : "text-gray-600 hover:text-orange-600"
                  }`}
                >
                  Sq Ft (वर्ग फिट)
                </button>
              </div>
            </div>

            {/* R-A-P-D inputs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
              <div>
                <label className="block text-[11px] font-bold text-gray-600 mb-1">
                  Ropani (रोपनी)
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={ropani}
                  onChange={(e) =>
                    handleRapdChange(
                      Number(e.target.value),
                      aana,
                      paisa,
                      daam
                    )
                  }
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-sm font-semibold outline-none focus:border-orange-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-600 mb-1">
                  Aana (आना)
                </label>
                <input
                  type="number"
                  min="0"
                  max="15"
                  step="1"
                  value={aana}
                  onChange={(e) =>
                    handleRapdChange(
                      ropani,
                      Number(e.target.value),
                      paisa,
                      daam
                    )
                  }
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-sm font-semibold outline-none focus:border-orange-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-600 mb-1">
                  Paisa (पैसा)
                </label>
                <input
                  type="number"
                  min="0"
                  max="3"
                  step="1"
                  value={paisa}
                  onChange={(e) =>
                    handleRapdChange(
                      ropani,
                      aana,
                      Number(e.target.value),
                      daam
                    )
                  }
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-sm font-semibold outline-none focus:border-orange-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-600 mb-1">
                  Daam (दाम)
                </label>
                <input
                  type="number"
                  min="0"
                  max="3"
                  step="0.5"
                  value={daam}
                  onChange={(e) =>
                    handleRapdChange(
                      ropani,
                      aana,
                      paisa,
                      Number(e.target.value)
                    )
                  }
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-sm font-semibold outline-none focus:border-orange-500"
                />
              </div>
            </div>

            {/* Sq Ft Equivalent Display / Manual Edit */}
            <div className="flex items-center justify-between pt-2 border-t border-orange-200/60 text-xs">
              <span className="text-gray-600 font-medium">
                Equivalent Area in Square Feet:
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="0"
                  value={Math.round(sqft)}
                  onChange={(e) => handleSqftChange(Number(e.target.value))}
                  className="w-28 px-2 py-1 rounded-lg border border-orange-200 bg-white text-sm font-bold text-orange-600 text-right outline-none focus:border-orange-500"
                />
                <span className="font-semibold text-gray-700">sq ft</span>
              </div>
            </div>
          </div>

          {/* Pricing, Road, Facing & Owner */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-orange-600 uppercase tracking-wider">
              3. Pricing, Access & Owner
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  {purpose === "Lease"
                    ? "Lease Rate (NPR / लीज रकम) *"
                    : "Asking Sale Price (NPR) *"}
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-2.5 text-xs font-bold text-gray-400">
                    NPR
                  </span>
                  <input
                    type="number"
                    required
                    min={10000}
                    step={10000}
                    placeholder={purpose === "Lease" ? "e.g. 1500000" : "e.g. 15000000"}
                    value={askingPrice || ""}
                    onChange={(e) => setAskingPrice(Number(e.target.value))}
                    className="w-full pl-14 pr-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-sm font-bold outline-none transition-all"
                  />
                </div>
                {askingPrice > 0 && (
                  <p className="text-[11px] text-orange-600 font-semibold mt-1">
                    Formatted: {formatNPR(askingPrice)} {purpose === "Lease" ? "/ lease term" : ""}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Property Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as PropertyStatus)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-sm outline-none bg-white transition-all font-semibold"
                >
                  <option value="Available">Available (उपलब्ध)</option>
                  <option value="In Progress">In Progress (कुराकानी चलिरहेको)</option>
                  <option value="Sold">Sold (बिक्री भएको)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Road Width & Pitch
                </label>
                <input
                  type="text"
                  placeholder="e.g. 20 ft pitched"
                  value={roadWidth}
                  onChange={(e) => setRoadWidth(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-sm outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Facing Direction (मोहोडा)
                </label>
                <select
                  value={facing}
                  onChange={(e) => setFacing(e.target.value as FacingDirection)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-sm outline-none bg-white transition-all font-medium"
                >
                  <option value="East">East (पूर्व)</option>
                  <option value="West">West (पश्चिम)</option>
                  <option value="North">North (उत्तर)</option>
                  <option value="South">South (दक्षिण)</option>
                  <option value="North-East">North-East (ईशान)</option>
                  <option value="North-West">North-West (वायव्य)</option>
                  <option value="South-East">South-East (आग्नेय)</option>
                  <option value="South-West">South-West (नैऋत्य)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Lalpurja Status
                </label>
                <select
                  value={lalpurjaStatus}
                  onChange={(e) => setLalpurjaStatus(e.target.value as LalpurjaStatus)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-sm outline-none bg-white transition-all font-medium"
                >
                  <option value="Available">Available (उपलब्ध)</option>
                  <option value="In Bank">In Bank (धितो/ऋण)</option>
                  <option value="With Owner">With Owner</option>
                  <option value="Under Transfer">Under Transfer</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            {/* Owner Details & Custom Contact Numbers */}
            <div className="p-4 rounded-2xl bg-[#FFF7ED] border border-orange-200 space-y-3">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-black text-gray-900 uppercase tracking-wider">
                  Owner Details & Contacts (घर/जग्गा धनी सम्पर्क)
                </label>
                <span className="text-[10px] text-orange-700 font-bold">
                  Registered or Custom
                </span>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  Link Registered Owner Client (Optional)
                </label>
                <select
                  value={ownerId}
                  onChange={(e) => handleOwnerSelect(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs outline-none focus:border-orange-500 font-medium"
                >
                  <option value="">Or enter custom owner details below...</option>
                  {ownerClients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.name} — {client.phone}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">
                    Owner Full Name (नाम) *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Ramesh Adhikari"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs outline-none focus:border-orange-500 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">
                    Primary Phone (सम्पर्क) *
                  </label>
                  <input
                    type="tel"
                    placeholder="e.g. 9851023456"
                    value={ownerPhone}
                    onChange={(e) => setOwnerPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs outline-none focus:border-orange-500 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">
                    Alternate / WhatsApp Phone
                  </label>
                  <input
                    type="tel"
                    placeholder="e.g. 01-4412345 or 9801..."
                    value={ownerAlternatePhone}
                    onChange={(e) => setOwnerAlternatePhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs outline-none focus:border-orange-500 font-medium"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Media, Location & Links */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-orange-600 uppercase tracking-wider">
              4. Media, Video & Maps Location
            </h3>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Google Maps Location URL
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  placeholder="https://maps.google.com/?q=..."
                  value={googleMapsLink}
                  onChange={(e) => setGoogleMapsLink(e.target.value)}
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-sm outline-none transition-all"
                />
                {googleMapsLink && (
                  <a
                    href={googleMapsLink}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-2 rounded-xl bg-orange-100 text-orange-700 hover:bg-orange-200 font-semibold text-xs flex items-center gap-1 shrink-0"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Test</span>
                  </a>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Photo Album Link (Google Drive / Facebook)
                </label>
                <input
                  type="url"
                  placeholder="https://photos.app.goo.gl/... or Drive link"
                  value={photoLinks}
                  onChange={(e) => setPhotoLinks(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-sm outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Video Link (YouTube / Drive)
                </label>
                <input
                  type="url"
                  placeholder="https://youtube.com/watch?v=..."
                  value={videoLink}
                  onChange={(e) => setVideoLink(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-sm outline-none transition-all"
                />
              </div>
            </div>

            {/* Photo Gallery & Uploads */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Property Photos (Gallery)
              </label>

              <div className="flex flex-col sm:flex-row gap-2 mb-3">
                <input
                  type="text"
                  placeholder="Paste direct Image URL..."
                  value={newPhotoUrl}
                  onChange={(e) => setNewPhotoUrl(e.target.value)}
                  className="flex-1 px-3.5 py-2 rounded-xl border border-gray-200 text-xs outline-none focus:border-orange-500"
                />
                <button
                  type="button"
                  onClick={handleAddPhotoUrl}
                  className="px-3 py-2 rounded-xl bg-orange-500 text-white font-semibold text-xs hover:bg-orange-600 shrink-0"
                >
                  Add Image URL
                </button>

                <label className="px-3 py-2 rounded-xl bg-orange-100 text-orange-700 font-semibold text-xs hover:bg-orange-200 flex items-center justify-center gap-1.5 cursor-pointer shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Files</span>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Photo Thumbnails */}
              {photos.length > 0 ? (
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {photos.map((url, idx) => (
                    <div
                      key={idx}
                      className="relative group rounded-xl overflow-hidden aspect-square border border-orange-200 bg-gray-100"
                    >
                      <img
                        src={url}
                        alt={`Photo ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setPhotos((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="absolute top-1 right-1 p-1 rounded-full bg-red-600 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Delete photo"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 rounded-xl border-2 border-dashed border-gray-200 text-center text-xs text-gray-400">
                  No photos uploaded yet. Paste URLs or select local files to upload to Supabase Storage.
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Internal Notes & Description
              </label>
              <textarea
                rows={3}
                placeholder="e.g. Earthquake resistant construction, solar backup, owner motivated..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-sm outline-none transition-all resize-none"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-orange-100">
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
              {isSubmitting
                ? "Saving..."
                : isEditing
                ? "Save Changes"
                : "Create Property"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
