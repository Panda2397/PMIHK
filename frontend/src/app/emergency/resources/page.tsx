"use client";

import { useMemo, useState, useEffect } from "react";
import toast from "react-hot-toast";
import api from "@/src/lib/api";

import Link from "next/link";
import { useRouter } from "next/dist/client/components/navigation";
import { AppBackButton } from "@/src/components/navigation/AppBackButton";

type LatLngTuple = [number, number];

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
  isOwner: boolean;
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
  const [quantity, setQuantity] = useState<number | "">("");
  const [availabilityTime, setAvailabilityTime] = useState("");
  const [note, setNote] = useState("");
  const [selectedShelterId, setSelectedShelterId] = useState<number | null>(
    null,
  );

  const [occupancyShelter, setOccupancyShelter] = useState<Shelter | null>(
    null,
  );
  const [occupancyMode, setOccupancyMode] = useState<"enter" | "leave">(
    "enter",
  );
  const [occupancyCount, setOccupancyCount] = useState("1");
  const [isUpdatingOccupancy, setIsUpdatingOccupancy] = useState(false);

  const [managingShelter, setManagingShelter] = useState<Shelter | null>(null);
  const [isDeletingShelter, setIsDeletingShelter] = useState(false);

  const [viewingShelter, setViewingShelter] = useState<Shelter | null>(null);

  const [shelters, setShelters] = useState<Shelter[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [checkShelter, setCheckShelter] = useState<Shelter | null>(null);
  const [checkMode, setCheckMode] = useState<"check-in" | "check-out">(
    "check-in",
  );
  const [checkCount, setCheckCount] = useState("1");
  const [isChecking, setIsChecking] = useState(false);

  const [selectedPosition, setSelectedPosition] = useState<LatLngTuple | null>(
    null,
  );
  const [showCreateShelterModal, setShowCreateShelterModal] = useState(false);
  const [isCreatingShelter, setIsCreatingShelter] = useState(false);

  const [newShelterName, setNewShelterName] = useState("");
  const [newShelterDistrict, setNewShelterDistrict] = useState("");
  const [newShelterCapacity, setNewShelterCapacity] = useState("");

  const router = useRouter();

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

  useEffect(() => {
    fetchShelters();
  }, []);

  useEffect(() => {
    const draft = localStorage.getItem("pendingShelterDraft");

    if (draft) {
      const parsed = JSON.parse(draft);

      setNewShelterName(parsed.name ?? "");
      setNewShelterDistrict(parsed.district ?? "");
      setNewShelterCapacity(parsed.capacity ?? "");

      setShowCreateShelterModal(true);
    }

    const selected = localStorage.getItem("selectedShelterLocation");

    if (selected) {
      setSelectedPosition(JSON.parse(selected));
      localStorage.removeItem("selectedShelterLocation");
    }
  }, []);

  async function handleSubmitCheck(event: React.FormEvent) {
    event.preventDefault();

    if (!checkShelter) return;

    const count = Number(checkCount);

    if (!count || count <= 0) {
      toast.error("Please enter a valid number.");
      return;
    }

    try {
      setIsChecking(true);

      await api.post(`/shelters/${checkShelter.id}/${checkMode}`, {
        count,
      });

      toast.success(checkMode === "check-in" ? "Checked in." : "Checked out.");

      setCheckShelter(null);
      setCheckCount("1");
      await fetchShelters();
    } catch (error) {
      console.error(error);
      toast.error("Failed to update shelter occupancy.");
    } finally {
      setIsChecking(false);
    }
  }

  async function handleUpdateOccupancy(event: React.FormEvent) {
    event.preventDefault();

    if (!occupancyShelter) return;

    const count = Number(occupancyCount);

    if (!count || count <= 0) {
      toast.error("Please enter a valid number.");
      return;
    }

    try {
      setIsUpdatingOccupancy(true);

      await api.post(`/shelters/${occupancyShelter.id}/${occupancyMode}`, {
        count,
      });

      toast.success(
        occupancyMode === "enter"
          ? "People added to shelter."
          : "People removed from shelter.",
      );

      setOccupancyShelter(null);
      setOccupancyCount("1");
      await fetchShelters();
    } catch (error) {
      console.error(error);
      toast.error("Failed to update occupancy.");
    } finally {
      setIsUpdatingOccupancy(false);
    }
  }

  async function handleDeleteShelter(shelterId: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this shelter?",
    );

    if (!confirmed) return;

    try {
      setIsDeletingShelter(true);

      await api.delete(`/shelters/${shelterId}`);

      toast.success("Shelter deleted.");
      setViewingShelter(null);
      await fetchShelters();
    } catch (error) {
      console.error(error);
      toast.error("Failed to delete shelter.");
    } finally {
      setIsDeletingShelter(false);
    }
  }

  const availableShelters = useMemo(() => {
    return shelters
      .filter((shelter) => shelter.status === "open")
      .filter((shelter) => {
        const materials = shelter.materials ?? [];

        if (materials.length === 0) return true;

        const material = materials.find((item) => item.type === supplyType);

        if (!material) return false;

        return material.needed > material.available;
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
        latitude: selectedPosition?.[0] ?? null,
        longitude: selectedPosition?.[1] ?? null,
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

      localStorage.removeItem("pendingShelterDraft");
      localStorage.removeItem("selectedShelterLocation");
    } catch (error) {
      console.error(error);
      toast.error("Failed to create shelter.");
    } finally {
      setIsCreatingShelter(false);
    }
  }

  async function handleSubmitOffer(event: React.FormEvent) {
    event.preventDefault();

    if (!quantity || quantity <= 0) {
      toast.error("Please enter a valid quantity.");
      return;
    }

    if (!selectedShelterId) {
      toast.error("Please select a shelter.");
      return;
    }

    try {
      await api.post(`/shelters/${selectedShelterId}/offers`, {
        resourceType: supplyType,
        quantity,
        availabilityTime: availabilityTime || null,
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
        <AppBackButton href="/map" />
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

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setShowCreateShelterModal(true)}
              className="rounded-2xl border border-gray-200 bg-white px-4 py-4 text-left transition hover:bg-gray-50"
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

            <Link href="/emergency/resources/dashboard">
              <div className="h-full rounded-2xl border border-gray-200 bg-white p-4 transition hover:bg-gray-50">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-50 text-purple-700">
                    <DashboardIcon />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      Supply Dashboard
                    </p>

                    <p className="text-xs text-gray-500">
                      Review offers and track status
                    </p>
                  </div>
                </div>
              </div>
            </Link>
          </div>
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
                Number of Pieces
              </label>
              <input
                id="quantity"
                type="number"
                min={1}
                step={1}
                value={quantity}
                onChange={(event) => {
                  const value = event.target.value;

                  setQuantity(value === "" ? "" : Number(value));
                }}
                placeholder="e.g. 20"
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
                type="datetime-local"
                value={availabilityTime}
                onChange={(event) => setAvailabilityTime(event.target.value)}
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
                              .sort((a, b) => {
                                const aNeed = a.needed - a.available;
                                const bNeed = b.needed - b.available;
                                return bNeed - aNeed;
                              })
                              .filter((item) => item.needed > item.available)
                              .slice(0, 3)
                              .map((item) => (
                                <span
                                  key={item.type}
                                  className="rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-700"
                                >
                                  Need {item.needed - item.available}{" "}
                                  {item.type}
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
                      <div className="mt-4 grid gap-2 sm:grid-cols-3">
                        <span
                          onClick={(event) => {
                            event.stopPropagation();
                            setViewingShelter(shelter);
                          }}
                          className="inline-flex cursor-pointer items-center justify-center rounded-2xl border border-gray-200 bg-white px-3 py-3 text-xs font-semibold text-gray-700 hover:bg-gray-100"
                        >
                          View Supplies
                        </span>
                        <span
                          onClick={(event) => {
                            event.stopPropagation();
                            setCheckMode("check-in");
                            setCheckShelter(shelter);
                          }}
                          className="inline-flex cursor-pointer items-center justify-center rounded-2xl bg-green-50 px-3 py-3 text-xs font-semibold text-green-700 hover:bg-green-100"
                        >
                          Check In
                        </span>

                        <span
                          onClick={(event) => {
                            event.stopPropagation();
                            setCheckMode("check-out");
                            setCheckShelter(shelter);
                          }}
                          className="inline-flex cursor-pointer items-center justify-center rounded-2xl bg-orange-50 px-3 py-3 text-xs font-semibold text-orange-700 hover:bg-orange-100"
                        >
                          Check Out
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {checkShelter && (
            <ShelterCheckModal
              shelter={checkShelter}
              mode={checkMode}
              count={checkCount}
              isSubmitting={isChecking}
              onCountChange={setCheckCount}
              onClose={() => setCheckShelter(null)}
              onSubmit={handleSubmitCheck}
            />
          )}

          {viewingShelter && (
            <ShelterSupplyModal
              shelter={viewingShelter}
              isDeletingShelter={isDeletingShelter}
              onClose={() => setViewingShelter(null)}
              onManageResources={() => {
                setManagingShelter(viewingShelter);
                setViewingShelter(null);
              }}
              onDeleteShelter={() => handleDeleteShelter(viewingShelter.id)}
            />
          )}

          {showCreateShelterModal && (
            <CreateShelterModal
              name={newShelterName}
              district={newShelterDistrict}
              capacity={newShelterCapacity}
              latitude={newShelterLatitude}
              longitude={newShelterLongitude}
              selectedPosition={selectedPosition}
              setSelectedPostion={setSelectedPosition}
              router={router}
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

          {managingShelter && (
            <ManageShelterResourcesModal
              shelter={managingShelter}
              onClose={() => setManagingShelter(null)}
              onSaved={async () => {
                setManagingShelter(null);
                await fetchShelters();
              }}
            />
          )}
        </section>
      </div>
    </main>
  );
}

function ShelterCheckModal({
  shelter,
  mode,
  count,
  isSubmitting,
  onCountChange,
  onClose,
  onSubmit,
}: {
  shelter: Shelter;
  mode: "check-in" | "check-out";
  count: string;
  isSubmitting: boolean;
  onCountChange: (value: string) => void;
  onClose: () => void;
  onSubmit: (event: React.FormEvent) => void;
}) {
  return (
    <div className="fixed inset-0 z-[3200] flex items-end justify-center bg-black/40 px-4 pb-4 sm:items-center sm:pb-0">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-md rounded-3xl bg-white p-5 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-gray-500">
              Shelter Occupancy
            </p>
            <h2 className="mt-1 text-2xl font-bold text-gray-900">
              {mode === "check-in" ? "Check In" : "Check Out"}
            </h2>
            <p className="mt-1 text-sm text-gray-500">{shelter.name}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-sm font-bold text-gray-700 hover:bg-gray-200"
          >
            ✕
          </button>
        </div>

        <div className="mt-5 rounded-2xl bg-gray-50 p-4 text-sm text-gray-600">
          Current occupancy:{" "}
          <span className="font-semibold text-gray-900">
            {shelter.currentOccupancy}/{shelter.capacity}
          </span>
        </div>

        <div className="mt-4">
          <label className="mb-2 block text-sm font-semibold text-gray-800">
            Number of people
          </label>

          <input
            type="number"
            min={1}
            value={count}
            onChange={(event) => onCountChange(event.target.value)}
            className="w-full rounded-2xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-black"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className={`mt-5 w-full rounded-2xl px-5 py-3 text-sm font-semibold text-white disabled:bg-gray-400 ${
            mode === "check-in"
              ? "bg-green-600 hover:bg-green-700"
              : "bg-orange-500 hover:bg-orange-600"
          }`}
        >
          {isSubmitting
            ? "Updating..."
            : mode === "check-in"
              ? "Confirm Check In"
              : "Confirm Check Out"}
        </button>
      </form>
    </div>
  );
}

function DashboardIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
    >
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="4" rx="1.5" />
      <rect x="14" y="10" width="7" height="11" rx="1.5" />
      <rect x="3" y="13" width="7" height="8" rx="1.5" />
    </svg>
  );
}

function CreateShelterModal({
  name,
  district,
  capacity,
  latitude,
  longitude,
  isSubmitting,
  selectedPosition,
  router,
  setSelectedPostion,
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
  selectedPosition: LatLngTuple | null;
  setSelectedPostion: (position: LatLngTuple | null) => void;
  router: ReturnType<typeof useRouter>;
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
            onClick={() => {
              onClose();
              localStorage.removeItem("pendingShelterDraft");
              localStorage.removeItem("selectedShelterLocation");
              return;
            }}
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
                Shelter Location
              </label>

              <button
                type="button"
                onClick={() => {
                  localStorage.setItem(
                    "pendingShelterDraft",
                    JSON.stringify({
                      name,
                      district,
                      capacity,
                    }),
                  );

                  localStorage.setItem(
                    "pendingShelterDraft",
                    JSON.stringify({
                      name,
                      district,
                      capacity,
                    }),
                  );

                  router.push("/emergency/resources/add-shelter-location");
                }}
                className="w-full rounded-2xl border border-gray-300 bg-gray-50 px-4 py-3 text-left text-sm font-medium text-gray-800 hover:bg-gray-100"
              >
                📍 Select on Map
              </button>

              {selectedPosition && (
                <div className="mt-2 rounded-xl bg-green-50 p-3 text-xs font-medium text-green-700">
                  {selectedPosition[0].toFixed(6)},{" "}
                  {selectedPosition[1].toFixed(6)}
                </div>
              )}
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

function ManageShelterResourcesModal({
  shelter,
  onClose,
  onSaved,
}: {
  shelter: Shelter;
  onClose: () => void;
  onSaved: () => void;
}) {
  const resourceTypes: SupplyType[] = supplyTypes.filter(
    (type) => type !== "All",
  );
  const [rows, setRows] = useState<ShelterMaterial[]>(
    resourceTypes.map((type) => {
      const existing = shelter.materials.find((item) => item.type === type);
      return {
        type,
        available: existing?.available ?? 0,
        needed: existing?.needed ?? 0,
      };
    }),
  );

  const [isSaving, setIsSaving] = useState(false);

  function updateRow(
    type: SupplyType,
    field: "available" | "needed",
    value: string,
  ) {
    setRows((prev) =>
      prev.map((row) =>
        row.type === type
          ? {
              ...row,
              [field]: Number(value) || 0,
            }
          : row,
      ),
    );
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    try {
      setIsSaving(true);

      await api.put(`/shelters/${shelter.id}/resources`, {
        resources: rows.map((row) => ({
          resourceType: row.type,
          availableQuantity: row.available,
          neededQuantity: row.needed,
        })),
      });

      toast.success("Shelter resources updated.");
      onSaved();
    } catch (error) {
      console.error(error);
      toast.error("Failed to update resources.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[3100] flex items-end justify-center bg-black/40 px-4 pb-4 sm:items-center sm:pb-0">
      <form
        onSubmit={handleSubmit}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-gray-500">Shelter Manager</p>
            <h2 className="mt-1 text-2xl font-bold text-gray-900">
              Manage Resources
            </h2>
            <p className="mt-1 text-sm text-gray-500">{shelter.name}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-sm font-bold text-gray-700 hover:bg-gray-200"
          >
            ✕
          </button>
        </div>

        <div className="mt-5 space-y-3">
          {rows.map((row) => {
            const remaining = Math.max(0, row.needed - row.available);

            return (
              <div
                key={row.type}
                className="rounded-2xl border border-gray-200 bg-gray-50 p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-bold text-gray-900">{row.type}</p>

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

                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-gray-600">
                      Available
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={row.available}
                      onChange={(event) =>
                        updateRow(row.type, "available", event.target.value)
                      }
                      className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-black"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-gray-600">
                      Needed
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={row.needed}
                      onChange={(event) =>
                        updateRow(row.type, "needed", event.target.value)
                      }
                      className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-black"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="submit"
          disabled={isSaving}
          className="mt-5 w-full rounded-2xl bg-black px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800 disabled:bg-gray-400"
        >
          {isSaving ? "Saving..." : "Save Resources"}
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
  isDeletingShelter,
  onManageResources,
  onDeleteShelter,
}: {
  shelter: Shelter;
  onClose: () => void;
  isDeletingShelter: boolean;
  onManageResources: () => void;
  onDeleteShelter: () => void;
}) {
  const resourceOrder: SupplyType[] = [
    "Water",
    "Food",
    "Medicine",
    "Clothing",
    "Blanket",
    "Baby Supplies",
    "Hygiene",
    "Power Bank",
  ];
  const sortedMaterials = [...shelter.materials].sort(
    (a, b) => resourceOrder.indexOf(a.type) - resourceOrder.indexOf(b.type),
  );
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

        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={onManageResources}
            className="rounded-2xl border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-800 hover:bg-gray-100"
          >
            Manage Resources
          </button>

          <button
            type="button"
            onClick={onDeleteShelter}
            disabled={isDeletingShelter}
            className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
          >
            {isDeletingShelter ? "Deleting..." : "Delete Shelter"}
          </button>
        </div>

        <div className="mt-5 space-y-3">
          {sortedMaterials.map((material) => {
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
                      Need {material.needed} pcs · Have {material.available} pcs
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
