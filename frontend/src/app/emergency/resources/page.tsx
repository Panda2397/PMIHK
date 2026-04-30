"use client";

import { useMemo, useState } from "react";
import toast from "react-hot-toast";

type SupplyType =
  | "Water"
  | "Food"
  | "Medicine"
  | "Clothing"
  | "Blanket"
  | "Baby Supplies"
  | "Hygiene"
  | "Power Bank";

type Shelter = {
  id: number;
  name: string;
  district: string;
  status: "open" | "full" | "closed";
  capacity: number;
  currentOccupancy: number;
  acceptedSupplyTypes: SupplyType[];
  needsSummary: string[];
};

const supplyTypes: SupplyType[] = [
  "Water",
  "Food",
  "Medicine",
  "Clothing",
  "Blanket",
  "Baby Supplies",
  "Hygiene",
  "Power Bank",
];

const mockShelters: Shelter[] = [
  {
    id: 1,
    name: "Tai Po Community Hall Shelter",
    district: "Tai Po",
    status: "open",
    capacity: 200,
    currentOccupancy: 128,
    acceptedSupplyTypes: ["Water", "Food", "Medicine", "Blanket", "Hygiene"],
    needsSummary: ["Water needed", "Blankets needed"],
  },
  {
    id: 2,
    name: "Fu Heng Temporary Shelter",
    district: "Tai Po",
    status: "open",
    capacity: 150,
    currentOccupancy: 149,
    acceptedSupplyTypes: ["Water", "Food", "Clothing", "Baby Supplies"],
    needsSummary: ["Baby supplies needed", "Food needed"],
  },
  {
    id: 3,
    name: "Kwong Fuk Sports Centre Shelter",
    district: "Tai Po",
    status: "full",
    capacity: 180,
    currentOccupancy: 180,
    acceptedSupplyTypes: ["Water", "Food", "Medicine"],
    needsSummary: ["Medicine needed"],
  },
  {
    id: 4,
    name: "Tai Wo Shelter Point",
    district: "Tai Po",
    status: "open",
    capacity: 100,
    currentOccupancy: 42,
    acceptedSupplyTypes: ["Water", "Food", "Power Bank", "Hygiene"],
    needsSummary: ["Power banks needed", "Water needed"],
  },
];

export default function EmergencyResourcesPage() {
  const [activeTab, setActiveTab] = useState<"offer" | "request">("offer");

  const [supplyType, setSupplyType] = useState<SupplyType>("Water");
  const [quantity, setQuantity] = useState("");
  const [availabilityTime, setAvailabilityTime] = useState("");
  const [note, setNote] = useState("");
  const [selectedShelterId, setSelectedShelterId] = useState<number | null>(
    null,
  );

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

  const availableShelters = useMemo(() => {
    return mockShelters
      .filter((shelter) => shelter.status === "open")
      .filter((shelter) => shelter.currentOccupancy < shelter.capacity)
      .filter((shelter) => shelter.acceptedSupplyTypes.includes(supplyType))
      .sort((a, b) => {
        const aRemaining = a.capacity - a.currentOccupancy;
        const bRemaining = b.capacity - b.currentOccupancy;
        return bRemaining - aRemaining;
      });
  }, [supplyType]);

  const requestMatchingShelters = useMemo(() => {
    return mockShelters
      .filter((shelter) => shelter.status === "open")
      .filter((shelter) =>
        shelter.acceptedSupplyTypes.includes(requestedSupplyType),
      )
      .sort((a, b) => {
        const aRemaining = a.capacity - a.currentOccupancy;
        const bRemaining = b.capacity - b.currentOccupancy;
        return bRemaining - aRemaining;
      });
  }, [requestedSupplyType]);

  function handleSubmitRequest(event: React.FormEvent) {
    event.preventDefault();

    if (!requestQuantity.trim()) {
      toast.error("Please enter quantity needed.");
      return;
    }

    if (!requestLocation.trim()) {
      toast.error("Please enter your current location or building.");
      return;
    }

    if (!selectedRequestShelterId) {
      toast.error("Please select a shelter or resource point.");
      return;
    }

    const selectedShelter = mockShelters.find(
      (s) => s.id === selectedRequestShelterId,
    );

    toast.success(
      "Supply request submitted. Matching logic can be added next.",
    );

    console.log({
      mode: "request",
      requestedSupplyType,
      requestUrgency,
      requestQuantity,
      requestLocation,
      requestDeliveryPreference,
      requestNote,
      selectedShelter,
    });
  }

  function handleSubmitOffer(event: React.FormEvent) {
    event.preventDefault();

    if (!quantity.trim()) {
      toast.error("Please enter quantity.");
      return;
    }

    if (!selectedShelterId) {
      toast.error("Please select a shelter.");
      return;
    }

    const selectedShelter = mockShelters.find(
      (s) => s.id === selectedShelterId,
    );

    toast.success(
      "Supply offer submitted. Backend matching can be added next.",
    );

    console.log({
      mode: "offer",
      supplyType,
      quantity,
      availabilityTime,
      note,
      selectedShelter,
    });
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
        </section>

        <section className="rounded-3xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex gap-2">
            <TabButton
              label="I Have Supplies"
              active={activeTab === "offer"}
              onClick={() => setActiveTab("offer")}
            />
            <TabButton
              label="I Need Supplies"
              active={activeTab === "request"}
              onClick={() => setActiveTab("request")}
            />
          </div>
        </section>

        {activeTab === "offer" ? (
          <section className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
            <form
              onSubmit={handleSubmitOffer}
              className="space-y-4 rounded-3xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-800">
                  Supply Type
                </label>
                <div className="flex flex-wrap gap-2">
                  {supplyTypes.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => {
                        setSupplyType(type);
                        setSelectedShelterId(null);
                      }}
                      className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                        supplyType === type
                          ? "bg-black text-white"
                          : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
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
                  Availability Time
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
                  placeholder="Optional details, e.g. transport available, expiry date, packaging info"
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
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-500">
                    Matching Shelters
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-gray-900">
                    Available for {supplyType}
                  </h2>
                </div>
                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
                  {availableShelters.length} shelter(s)
                </span>
              </div>

              <div className="mt-4 space-y-3">
                {availableShelters.length === 0 ? (
                  <div className="rounded-2xl bg-gray-50 p-4 text-sm text-gray-600">
                    No open shelters currently accepting this supply type.
                  </div>
                ) : (
                  availableShelters.map((shelter) => {
                    const remainingCapacity =
                      shelter.capacity - shelter.currentOccupancy;
                    const isSelected = selectedShelterId === shelter.id;

                    return (
                      <button
                        key={shelter.id}
                        type="button"
                        onClick={() => setSelectedShelterId(shelter.id)}
                        className={`block w-full rounded-2xl border p-4 text-left shadow-sm transition ${
                          isSelected
                            ? "border-black bg-gray-50"
                            : "border-gray-200 bg-white hover:bg-gray-50"
                        }`}
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-base font-semibold text-gray-900">
                                {shelter.name}
                              </h3>
                              <ShelterStatusBadge status={shelter.status} />
                            </div>

                            <p className="mt-2 text-sm text-gray-600">
                              {shelter.district}
                            </p>

                            <div className="mt-3 flex flex-wrap gap-2">
                              {shelter.needsSummary.map((item) => (
                                <span
                                  key={item}
                                  className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700"
                                >
                                  {item}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="text-sm text-gray-500 sm:text-right">
                            <p>
                              Occupancy: {shelter.currentOccupancy}/
                              {shelter.capacity}
                            </p>
                            <p className="mt-1">
                              Remaining capacity: {remainingCapacity}
                            </p>
                          </div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </section>
        ) : (
          <section className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
            <form
              onSubmit={handleSubmitRequest}
              className="space-y-4 rounded-3xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-800">
                  Needed Supply Type
                </label>
                <div className="flex flex-wrap gap-2">
                  {supplyTypes.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => {
                        setRequestedSupplyType(type);
                        setSelectedRequestShelterId(null);
                      }}
                      className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                        requestedSupplyType === type
                          ? "bg-black text-white"
                          : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-800">
                  Urgency
                </label>
                <div className="flex gap-2">
                  {(["Low", "Medium", "High"] as const).map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setRequestUrgency(level)}
                      className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                        requestUrgency === level
                          ? level === "High"
                            ? "bg-red-600 text-white"
                            : level === "Medium"
                              ? "bg-orange-500 text-white"
                              : "bg-green-600 text-white"
                          : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="requestQuantity"
                  className="mb-2 block text-sm font-semibold text-gray-800"
                >
                  Quantity Needed
                </label>
                <input
                  id="requestQuantity"
                  type="text"
                  value={requestQuantity}
                  onChange={(e) => setRequestQuantity(e.target.value)}
                  placeholder="e.g. 2 packs, 10 bottles, 1 box"
                  className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-black"
                />
              </div>

              <div>
                <label
                  htmlFor="requestLocation"
                  className="mb-2 block text-sm font-semibold text-gray-800"
                >
                  Current Location / Building
                </label>
                <input
                  id="requestLocation"
                  type="text"
                  value={requestLocation}
                  onChange={(e) => setRequestLocation(e.target.value)}
                  placeholder="e.g. Tai Po Estate Block A"
                  className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-black"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-800">
                  Delivery Preference
                </label>
                <div className="flex flex-wrap gap-2">
                  {[
                    "Pick up from shelter",
                    "Need community delivery",
                    "Either is okay",
                  ].map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setRequestDeliveryPreference(option)}
                      className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                        requestDeliveryPreference === option
                          ? "bg-black text-white"
                          : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="requestNote"
                  className="mb-2 block text-sm font-semibold text-gray-800"
                >
                  Additional Note
                </label>
                <textarea
                  id="requestNote"
                  value={requestNote}
                  onChange={(e) => setRequestNote(e.target.value)}
                  rows={5}
                  placeholder="Optional details, e.g. baby at home, elderly resident, no transport, urgent tonight"
                  className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-black"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-2xl bg-black px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800"
              >
                Submit Supply Request
              </button>
            </form>

            <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-500">
                    Matching Shelters / Points
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-gray-900">
                    Available for {requestedSupplyType}
                  </h2>
                </div>
                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
                  {requestMatchingShelters.length} point(s)
                </span>
              </div>

              <div className="mt-4 space-y-3">
                {requestMatchingShelters.length === 0 ? (
                  <div className="rounded-2xl bg-gray-50 p-4 text-sm text-gray-600">
                    No shelter or resource point currently matches this request
                    type.
                  </div>
                ) : (
                  requestMatchingShelters.map((shelter) => {
                    const remainingCapacity =
                      shelter.capacity - shelter.currentOccupancy;
                    const isSelected = selectedRequestShelterId === shelter.id;

                    return (
                      <button
                        key={shelter.id}
                        type="button"
                        onClick={() => setSelectedRequestShelterId(shelter.id)}
                        className={`block w-full rounded-2xl border p-4 text-left shadow-sm transition ${
                          isSelected
                            ? "border-black bg-gray-50"
                            : "border-gray-200 bg-white hover:bg-gray-50"
                        }`}
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-base font-semibold text-gray-900">
                                {shelter.name}
                              </h3>
                              <ShelterStatusBadge status={shelter.status} />
                            </div>

                            <p className="mt-2 text-sm text-gray-600">
                              {shelter.district}
                            </p>

                            <div className="mt-3 flex flex-wrap gap-2">
                              {shelter.needsSummary.map((item) => (
                                <span
                                  key={item}
                                  className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700"
                                >
                                  {item}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="text-sm text-gray-500 sm:text-right">
                            <p>
                              Occupancy: {shelter.currentOccupancy}/
                              {shelter.capacity}
                            </p>
                            <p className="mt-1">
                              Remaining capacity: {remainingCapacity}
                            </p>
                          </div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

function TabButton({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-2xl px-4 py-3 text-sm font-semibold transition ${
        active
          ? "bg-black text-white"
          : "border border-gray-300 bg-white text-gray-800 hover:bg-gray-100"
      }`}
    >
      {label}
    </button>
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
