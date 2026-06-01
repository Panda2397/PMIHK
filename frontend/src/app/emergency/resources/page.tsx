"use client";

import { useMemo, useState, useEffect } from "react";
import toast from "react-hot-toast";
import api from "@/src/lib/api";
type SupplyType =
  | "All"
  | "Water"
  | "Food"
  | "Medicine"
  | "Clothing"
  | "Blanket"
  | "Baby Supplies"
  | "Hygiene"
  | "Power Bank";

type ShelterMaterial = {
  type: SupplyType;
  available: number;
  needed: number;
  unit: string;
};

type Shelter = {
  id: number;
  name: string;
  district: string;
  status: "open" | "full" | "closed";
  capacity: number;
  currentOccupancy: number;
  latitude: number | null;
  longitude: number | null;
  materials: ShelterMaterial[];
};

const supplyTypes: SupplyType[] = [
  "All",
  "Water",
  "Food",
  "Medicine",
  "Clothing",
  "Blanket",
  "Baby Supplies",
  "Hygiene",
  "Power Bank",
];

export default function EmergencyResourcesPage() {
  const [activeTab, setActiveTab] = useState<"offer" | "request">("offer");

  const [newShelterLatitude, setNewShelterLatitude] = useState("");
  const [newShelterLongitude, setNewShelterLongitude] = useState("");

  const [supplyType, setSupplyType] = useState<SupplyType>("Water");
  const [quantity, setQuantity] = useState("");
  const [availabilityTime, setAvailabilityTime] = useState("");
  const [note, setNote] = useState("");
  const [selectedShelterId, setSelectedShelterId] = useState<number | null>(
    null,
  );

  const [viewingShelter, setViewingShelter] = useState<Shelter | null>(null);

  const [shelters, setShelters] = useState<Shelter[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [showCreateShelterModal, setShowCreateShelterModal] = useState(false);
  const [isCreatingShelter, setIsCreatingShelter] = useState(false);

  const [newShelterName, setNewShelterName] = useState("");
  const [newShelterDistrict, setNewShelterDistrict] = useState("");
  const [newShelterCapacity, setNewShelterCapacity] = useState("");

  const [requestedSupplyType, setRequestedSupplyType] =
    useState<SupplyType>("Water");
  const [requestUrgency, setRequestUrgency] = useState<
    "Low" | "Medium" | "High"
  >("Medium");
  const [requestQuantity, setRequestQuantity] = useState("");
  const [requestLocation, setRequestLocation] = useState("");
  const [requestDeliveryPreference, setRequestDeliveryPreference] = useState(
    "Pick up from shelter",
  );
  const [requestNote, setRequestNote] = useState("");
  const [selectedRequestShelterId, setSelectedRequestShelterId] = useState<
    number | null
  >(null);

  useEffect(() => {
    async function fetchShelters() {
      try {
        setIsLoading(true);

        const response = await api.get("/shelters");
        setShelters(response.data.items);
      } catch (error) {
        console.error(error);
        toast.error("Failed to load shelters.");
      } finally {
        setIsLoading(false);
      }
    }

    fetchShelters();
  }, []);

  const availableShelters = useMemo(() => {
    return shelters
      .filter((shelter) => shelter.status === "open")
      .filter((shelter) => {
        const material = shelter.materials.find(
          (item) => item.type === supplyType,
        );

        if (!material) return false;

        return material.needed > material.available;
      })
      .sort((a, b) => {
        const aMaterial = a.materials.find((item) => item.type === supplyType);
        const bMaterial = b.materials.find((item) => item.type === supplyType);

        const aRemaining = aMaterial
          ? Math.max(0, aMaterial.needed - aMaterial.available)
          : 0;

        const bRemaining = bMaterial
          ? Math.max(0, bMaterial.needed - bMaterial.available)
          : 0;

        return bRemaining - aRemaining;
      });
  }, [shelters, supplyType]);

  async function handleCreateShelter(event: React.FormEvent) {
    event.preventDefault();

    if (!newShelterName.trim()) {
      toast.error("Please enter shelter name.");
      return;
    }

    if (!newShelterDistrict.trim()) {
      toast.error("Please enter district.");
      return;
    }

    if (!newShelterCapacity.trim()) {
      toast.error("Please enter capacity.");
      return;
    }

    try {
      setIsCreatingShelter(true);

      await api.post("/shelters", {
        name: newShelterName.trim(),
        district: newShelterDistrict.trim(),
        capacity: Number(newShelterCapacity),
        latitude: newShelterLatitude.trim() ? Number(newShelterLatitude) : null,
        longitude: newShelterLongitude.trim()
          ? Number(newShelterLongitude)
          : null,
      });

      toast.success("Shelter created.");

      setNewShelterName("");
      setNewShelterDistrict("");
      setNewShelterCapacity("");
      setShowCreateShelterModal(false);
      setNewShelterLatitude("");
      setNewShelterLongitude("");

      const response = await api.get("/shelters");
      setShelters(response.data.items);
    } catch (error) {
      console.error(error);
      toast.error("Failed to create shelter.");
    } finally {
      setIsCreatingShelter(false);
    }
  }

  async function handleSubmitOffer(event: React.FormEvent) {
    event.preventDefault();

    if (!quantity.trim()) {
      toast.error("Please enter quantity.");
      return;
    }

    if (!selectedShelterId) {
      toast.error("Please select a shelter.");
      return;
    }

    try {
      await api.post(`/shelters/${selectedShelterId}/offers`, {
        resourceType: supplyType,
        quantity: quantity.trim(),
        availabilityTime: availabilityTime.trim() || null,
        note: note.trim() || null,
      });

      toast.success("Supply offer submitted.");

      setQuantity("");
      setAvailabilityTime("");
      setNote("");
      setSelectedShelterId(null);
    } catch (error) {
      console.error(error);
      toast.error("Failed to submit supply offer.");
    }
  }

  return (
    <main className="min-h-screen bg-[#f8fafc] px-4 pb-24 pt-5 text-black">
      <div className="mx-auto max-w-6xl space-y-4">
        <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">
            Emergency Resources
          </p>
          <h1 className="mt-1 text-3xl font-bold text-gray-900">
            Resource & Supply Matching
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-600">
            Offer supplies to shelters that can still receive support, or later
            request supplies if needed.
          </p>

          <button
            type="button"
            onClick={() => setShowCreateShelterModal(true)}
            className="mt-5 rounded-2xl border border-gray-200 bg-white px-4 py-4 text-left transition hover:bg-gray-50"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-50 text-green-700">
                +
              </div>

              <div>
                <p className="text-sm font-semibold text-gray-900">
                  Add Shelter
                </p>
                <p className="text-xs text-gray-500">
                  Register a new shelter point
                </p>
              </div>
            </div>
          </button>
        </section>

        <section className="rounded-3xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex gap-2">
            <section className="grid gap-3 sm:grid-cols-3">
              <ResourceStat
                label="Open Shelters"
                value={String(
                  shelters.filter((s) => s.status === "open").length,
                )}
              />

              <ResourceStat
                label="Shelters Needing Help"
                value={String(
                  shelters.filter((s) =>
                    s.materials.some((m) => m.needed > m.available),
                  ).length,
                )}
              />
            </section>
          </div>
        </section>

        <section className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <form
            onSubmit={handleSubmitOffer}
            className="space-y-4 rounded-3xl border border-gray-200 bg-white p-5 shadow-sm"
          >
            <div>
              <p className="text-sm font-semibold text-gray-500">
                Supply Offer
              </p>
              <h2 className="mt-1 text-2xl font-bold text-gray-900">
                What can you provide?
              </h2>
              <p className="mt-2 text-sm leading-6 text-gray-600">
                Your offer will be matched with shelters that currently need or
                accept this supply type.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-800">
                Supply Type
              </label>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {supplyTypes.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => {
                      setSupplyType(type);
                      setSelectedShelterId(null);
                    }}
                    className={`rounded-2xl border px-4 py-3 text-left text-sm font-medium transition ${
                      supplyType === type
                        ? "border-blue-300 bg-blue-50 text-blue-800"
                        : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="quantity"
                className="mb-2 block text-sm font-semibold text-gray-800"
              >
                Quantity
              </label>
              <input
                id="quantity"
                type="text"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="e.g. 20 bottles, 5 boxes, 12 packs"
                className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-black"
              />
            </div>

            <div>
              <label
                htmlFor="availabilityTime"
                className="mb-2 block text-sm font-semibold text-gray-800"
              >
                Available Time
              </label>
              <input
                id="availabilityTime"
                type="text"
                value={availabilityTime}
                onChange={(e) => setAvailabilityTime(e.target.value)}
                placeholder="e.g. Today 6pm-8pm"
                className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-black"
              />
            </div>

            <div>
              <label
                htmlFor="note"
                className="mb-2 block text-sm font-semibold text-gray-800"
              >
                Note
              </label>
              <textarea
                id="note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={5}
                placeholder="Transport available, expiry date, packaging info..."
                className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-black"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-2xl bg-black px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800"
            >
              Submit Supply Offer
            </button>
          </form>

          <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-gray-500">
                  Shelter Needs
                </p>
                <h2 className="mt-1 text-2xl font-bold text-gray-900">
                  Matching shelters for {supplyType}
                </h2>
                <p className="mt-2 text-sm leading-6 text-gray-600">
                  Select a shelter before submitting your offer.
                </p>
              </div>

              <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
                {availableShelters.length} match
              </span>
            </div>

            <div className="mt-5 space-y-3">
              {isLoading ? (
                <div className="rounded-2xl bg-gray-50 p-4 text-sm text-gray-600">
                  Loading shelters...
                </div>
              ) : availableShelters.length === 0 ? (
                <div className="rounded-2xl bg-gray-50 p-4 text-sm text-gray-600">
                  No open shelters currently need this supply type.
                </div>
              ) : (
                availableShelters.map((shelter) => {
                  const remainingCapacity =
                    shelter.capacity - shelter.currentOccupancy;
                  const occupancyRate = Math.round(
                    (shelter.currentOccupancy / shelter.capacity) * 100,
                  );
                  const isSelected = selectedShelterId === shelter.id;

                  return (
                    <button
                      key={shelter.id}
                      type="button"
                      onClick={() => setSelectedShelterId(shelter.id)}
                      onDoubleClick={() => setViewingShelter(shelter)}
                      className={`block w-full rounded-3xl border p-4 text-left transition ${
                        isSelected
                          ? "border-blue-300 bg-blue-50"
                          : "border-gray-200 bg-white hover:bg-gray-50"
                      }`}
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-bold text-gray-900">
                              {shelter.name}
                            </h3>
                            <ShelterStatusBadge status={shelter.status} />
                          </div>

                          <p className="mt-1 text-sm text-gray-500">
                            {shelter.district}
                          </p>

                          <div className="mt-3 flex flex-wrap gap-2">
                            {shelter.materials
                              .filter((item) => item.needed > item.available)
                              .slice(0, 3)
                              .map((item) => (
                                <span
                                  key={item.type}
                                  className="rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-700"
                                >
                                  Need {item.needed - item.available}{" "}
                                  {item.unit} {item.type}
                                </span>
                              ))}
                          </div>
                        </div>

                        <div className="shrink-0 text-sm text-gray-500 sm:text-right">
                          <p>
                            {shelter.currentOccupancy}/{shelter.capacity}
                          </p>
                          <p className="mt-1">
                            {remainingCapacity} spaces left
                          </p>
                        </div>

                        <div className="mt-3">
                          <span
                            onClick={(event) => {
                              event.stopPropagation();
                              setViewingShelter(shelter);
                            }}
                            className="inline-flex cursor-pointer rounded-xl bg-gray-100 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-200"
                          >
                            View supplies
                          </span>
                        </div>
                      </div>

                      <div className="mt-4">
                        <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                          <div
                            className={`h-full rounded-full ${
                              occupancyRate >= 90
                                ? "bg-red-400"
                                : occupancyRate >= 70
                                  ? "bg-orange-400"
                                  : "bg-green-400"
                            }`}
                            style={{ width: `${occupancyRate}%` }}
                          />
                        </div>

                        <p className="mt-1 text-xs text-gray-500">
                          {occupancyRate}% occupied
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {viewingShelter && (
            <ShelterSupplyModal
              shelter={viewingShelter}
              onClose={() => setViewingShelter(null)}
            />
          )}

          {showCreateShelterModal && (
            <CreateShelterModal
              name={newShelterName}
              district={newShelterDistrict}
              capacity={newShelterCapacity}
              latitude={newShelterLatitude}
              longitude={newShelterLongitude}
              isSubmitting={isCreatingShelter}
              onNameChange={setNewShelterName}
              onDistrictChange={setNewShelterDistrict}
              onCapacityChange={setNewShelterCapacity}
              onLatitudeChange={setNewShelterLatitude}
              onLongitudeChange={setNewShelterLongitude}
              onClose={() => setShowCreateShelterModal(false)}
              onSubmit={handleCreateShelter}
            />
          )}
        </section>
      </div>
    </main>
  );
}

function CreateShelterModal({
  name,
  district,
  capacity,
  latitude,
  longitude,
  isSubmitting,
  onNameChange,
  onDistrictChange,
  onCapacityChange,
  onLatitudeChange,
  onLongitudeChange,
  onClose,
  onSubmit,
}: {
  name: string;
  district: string;
  capacity: string;
  isSubmitting: boolean;
  latitude: string;
  longitude: string;
  onNameChange: (value: string) => void;
  onDistrictChange: (value: string) => void;
  onCapacityChange: (value: string) => void;
  onLatitudeChange: (value: string) => void;
  onLongitudeChange: (value: string) => void;
  onClose: () => void;
  onSubmit: (event: React.FormEvent) => void;
}) {
  return (
    <div className="fixed inset-0 z-[3000] flex items-end justify-center bg-black/40 px-4 pb-4 sm:items-center sm:pb-0">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-lg rounded-3xl bg-white p-5 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-gray-500">
              Emergency Resources
            </p>
            <h2 className="mt-1 text-2xl font-bold text-gray-900">
              Add Shelter
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-sm font-bold text-gray-700 hover:bg-gray-200"
          >
            ✕
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-800">
              Shelter Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(event) => onNameChange(event.target.value)}
              placeholder="e.g. Tai Po Community Hall Shelter"
              className="w-full rounded-2xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-black"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-800">
              District
            </label>
            <input
              type="text"
              value={district}
              onChange={(event) => onDistrictChange(event.target.value)}
              placeholder="e.g. Tai Po"
              className="w-full rounded-2xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-black"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-800">
              Capacity
            </label>
            <input
              type="number"
              min={1}
              value={capacity}
              onChange={(event) => onCapacityChange(event.target.value)}
              placeholder="e.g. 200"
              className="w-full rounded-2xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-black"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-800">
                Latitude
              </label>
              <input
                type="number"
                step="any"
                value={latitude}
                onChange={(event) => onLatitudeChange(event.target.value)}
                placeholder="e.g. 22.4501"
                className="w-full rounded-2xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-black"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-800">
                Longitude
              </label>
              <input
                type="number"
                step="any"
                value={longitude}
                onChange={(event) => onLongitudeChange(event.target.value)}
                placeholder="e.g. 114.1645"
                className="w-full rounded-2xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-black"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-5 w-full rounded-2xl bg-black px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800 disabled:bg-gray-400"
        >
          {isSubmitting ? "Creating..." : "Create Shelter"}
        </button>
      </form>
    </div>
  );
}

function ShelterStatusBadge({ status }: { status: Shelter["status"] }) {
  const style =
    status === "open"
      ? "bg-green-100 text-green-700"
      : status === "full"
        ? "bg-orange-100 text-orange-700"
        : "bg-gray-100 text-gray-700";

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-medium ${style}`}>
      {status}
    </span>
  );
}
function ResourceStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl border border-gray-200 bg-white p-4 shadow-sm">
      <p className="text-xs font-medium text-gray-500">{label}</p>
      <p className="mt-2 text-lg font-bold text-gray-900">{value}</p>
    </div>
  );
}

function ShelterSupplyModal({
  shelter,
  onClose,
}: {
  shelter: Shelter;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[3000] flex items-end justify-center bg-black/40 px-4 pb-4 sm:items-center sm:pb-0">
      <div className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-gray-500">
              Shelter Supplies
            </p>
            <h2 className="mt-1 text-2xl font-bold text-gray-900">
              {shelter.name}
            </h2>
            <p className="mt-1 text-sm text-gray-500">{shelter.district}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-sm font-bold text-gray-700 hover:bg-gray-200"
          >
            ✕
          </button>
        </div>

        <div className="mt-5 rounded-2xl bg-gray-50 p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-gray-600">Occupancy</span>
            <span className="font-semibold text-gray-900">
              {shelter.currentOccupancy}/{shelter.capacity}
            </span>
          </div>

          <div className="mt-3 h-2 overflow-hidden rounded-full bg-gray-200">
            <div
              className="h-full rounded-full bg-gray-900"
              style={{
                width: `${Math.min(
                  100,
                  Math.round(
                    (shelter.currentOccupancy / shelter.capacity) * 100,
                  ),
                )}%`,
              }}
            />
          </div>
        </div>

        <div className="mt-5 space-y-3">
          {shelter.materials.map((material) => {
            const fulfilledPercent =
              material.needed === 0
                ? 100
                : Math.min(
                    100,
                    Math.round((material.available / material.needed) * 100),
                  );

            const remaining = Math.max(0, material.needed - material.available);

            return (
              <div
                key={material.type}
                className="rounded-2xl border border-gray-200 bg-white p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-gray-900">
                      {material.type}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Need {material.needed} {material.unit} · Have{" "}
                      {material.available} {material.unit}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      remaining > 0
                        ? "bg-orange-100 text-orange-700"
                        : "bg-green-100 text-green-700"
                    }`}
                  >
                    {remaining > 0 ? `${remaining} needed` : "Enough"}
                  </span>
                </div>

                <div className="mt-3 h-2 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className={`h-full rounded-full ${
                      fulfilledPercent >= 100
                        ? "bg-green-500"
                        : fulfilledPercent >= 50
                          ? "bg-orange-400"
                          : "bg-red-400"
                    }`}
                    style={{ width: `${fulfilledPercent}%` }}
                  />
                </div>

                <p className="mt-2 text-xs text-gray-500">
                  {fulfilledPercent}% fulfilled
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
