"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "@/src/lib/api";
import { AppBackButton } from "@/src/components/navigation/AppBackButton";

type OfferStatus = "pending" | "accepted" | "rejected" | "completed";

type OfferFilter = "all" | OfferStatus;

type SupplyOffer = {
  id: number;
  shelterId: number;
  shelterName: string;
  resourceType: string;
  quantity: string;
  availabilityTime: string | null;
  note: string | null;
  status: OfferStatus;
  createdAt: string;
  user?: {
    id: number;
    name: string;
  };
};

type OwnerShelterOffers = {
  shelterId: number;
  shelterName: string;
  offers: SupplyOffer[];
};

export default function ResourceDashboardPage() {
  const [ownerShelters, setOwnerShelters] = useState<OwnerShelterOffers[]>([]);
  const [myOffers, setMyOffers] = useState<SupplyOffer[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [ownerStatusFilter, setOwnerStatusFilter] =
    useState<OfferFilter>("all");

  const [myStatusFilter, setMyStatusFilter] = useState<OfferFilter>("all");

  async function fetchDashboard() {
    try {
      setIsLoading(true);

      const [ownerResponse, myResponse] = await Promise.all([
        api.get("/shelters/dashboard/owner-offers"),
        api.get("/shelters/dashboard/my-offers"),
      ]);

      setOwnerShelters(ownerResponse.data.items);
      setMyOffers(myResponse.data.items);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load resource dashboard.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchDashboard();
  }, []);

  async function updateOfferStatus(offerId: number, status: OfferStatus) {
    try {
      await api.patch(`/shelters/offers/${offerId}/status`, { status });
      toast.success("Offer status updated.");
      await fetchDashboard();
    } catch (error) {
      console.error(error);
      toast.error("Failed to update offer status.");
    }
  }

  const filteredOwnerShelters = ownerShelters
    .map((shelter) => ({
      ...shelter,
      offers:
        ownerStatusFilter === "all"
          ? shelter.offers
          : shelter.offers.filter(
              (offer) => offer.status === ownerStatusFilter,
            ),
    }))
    .filter((shelter) => shelter.offers.length > 0);

  const filteredMyOffers =
    myStatusFilter === "all"
      ? myOffers
      : myOffers.filter((offer) => offer.status === myStatusFilter);

  return (
    <main className="min-h-screen bg-[#f8fafc] px-4 pb-32 pt-5 text-black">
      <div className="mx-auto max-w-6xl space-y-4">
        <AppBackButton href="/emergency/resources" />
        <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">
            Emergency Resources
          </p>
          <h1 className="mt-1 text-3xl font-bold text-gray-900">
            Supply Offer Dashboard
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-600">
            Shelter owners can review incoming supply offers. Volunteers can
            track the supplies they offered and current status.
          </p>
        </section>

        {isLoading ? (
          <section className="rounded-3xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500 shadow-sm">
            Loading dashboard...
          </section>
        ) : (
          <>
            <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    Shelter Owner View
                  </p>
                  <h2 className="mt-1 text-2xl font-bold text-gray-900">
                    Incoming Supply Offers
                  </h2>
                </div>

                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
                  {ownerShelters.reduce(
                    (total, shelter) => total + shelter.offers.length,
                    0,
                  )}{" "}
                  offers
                </span>
              </div>

              <div className="mt-4">
                <OfferStatusFilter
                  value={ownerStatusFilter}
                  onChange={setOwnerStatusFilter}
                />
              </div>

              <div className="mt-5 space-y-4">
                {filteredOwnerShelters.length === 0 ? (
                  <EmptyCard text="No incoming offers match this filter." />
                ) : (
                  filteredOwnerShelters.map((shelter) => (
                    <div
                      key={shelter.shelterId}
                      className="rounded-3xl border border-gray-200 bg-gray-50 p-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="text-lg font-bold text-gray-900">
                          {shelter.shelterName}
                        </h3>
                        <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-gray-700">
                          {shelter.offers.length} offer(s)
                        </span>
                      </div>

                      <div className="mt-4 overflow-hidden rounded-3xl border border-gray-200 bg-white">
                        {shelter.offers.map((offer) => (
                          <OwnerOfferRow
                            key={offer.id}
                            offer={offer}
                            onUpdateStatus={updateOfferStatus}
                          />
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>

            <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    Volunteer View
                  </p>
                  <h2 className="mt-1 text-2xl font-bold text-gray-900">
                    My Supply Offers
                  </h2>
                </div>

                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
                  {myOffers.length} offers
                </span>
              </div>

              <div className="mt-5 overflow-hidden rounded-3xl border border-gray-200 bg-white">
                {filteredMyOffers.length === 0 ? (
                  <EmptyCard text="No supply offers match this filter." />
                ) : (
                  filteredMyOffers.map((offer) => (
                    <VolunteerOfferRow key={offer.id} offer={offer} />
                  ))
                )}
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}

function OwnerOfferRow({
  offer,
  onUpdateStatus,
}: {
  offer: SupplyOffer;
  onUpdateStatus: (offerId: number, status: OfferStatus) => void;
}) {
  return (
    <div className="border-b border-gray-200 px-5 py-4 last:border-b-0 hover:bg-gray-50">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-semibold text-gray-900">
              {offer.resourceType} · {offer.quantity} pcs
            </h3>

            <StatusBadge status={offer.status} />
          </div>

          <p className="mt-2 text-sm text-gray-600">
            Offered by {offer.user?.name ?? "Volunteer"}
          </p>

          <div className="mt-3 space-y-1 text-sm text-gray-500">
            {offer.availabilityTime && (
              <div>Available: {offer.availabilityTime}</div>
            )}

            <div>Submitted: {formatDateTime(offer.createdAt)}</div>
          </div>

          {offer.note && (
            <p className="mt-3 line-clamp-2 text-sm leading-6 text-gray-600">
              {offer.note}
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-2 lg:justify-end">
          <ActionButton
            label="Accept"
            disabled={offer.status === "accepted"}
            onClick={() => onUpdateStatus(offer.id, "accepted")}
          />
          <ActionButton
            label="Complete"
            disabled={offer.status === "completed"}
            onClick={() => onUpdateStatus(offer.id, "completed")}
          />
          <ActionButton
            label="Reject"
            danger
            disabled={offer.status === "rejected"}
            onClick={() => onUpdateStatus(offer.id, "rejected")}
          />
        </div>
      </div>
    </div>
  );
}

function VolunteerOfferRow({ offer }: { offer: SupplyOffer }) {
  return (
    <div className="border-b border-gray-200 px-5 py-4 last:border-b-0 hover:bg-gray-50">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-semibold text-gray-900">
              {offer.resourceType} · {offer.quantity} pcs
            </h3>

            <StatusBadge status={offer.status} />
          </div>

          <p className="mt-2 text-sm text-gray-600">{offer.shelterName}</p>

          <div className="mt-3 space-y-1 text-sm text-gray-500">
            {offer.availabilityTime && (
              <div>Available: {offer.availabilityTime}</div>
            )}

            <div>Submitted: {formatDateTime(offer.createdAt)}</div>
          </div>

          {offer.note && (
            <p className="mt-3 line-clamp-2 text-sm leading-6 text-gray-600">
              {offer.note}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: OfferStatus }) {
  const style =
    status === "accepted"
      ? "bg-green-100 text-green-700"
      : status === "rejected"
        ? "bg-red-100 text-red-700"
        : status === "completed"
          ? "bg-blue-100 text-blue-700"
          : "bg-orange-100 text-orange-700";

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${style}`}>
      {status}
    </span>
  );
}

function ActionButton({
  label,
  onClick,
  disabled,
  danger = false,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`rounded-2xl px-4 py-2 text-xs font-semibold transition disabled:opacity-50 ${
        danger
          ? "bg-red-50 text-red-700 hover:bg-red-100"
          : "bg-gray-900 text-white hover:bg-gray-800"
      }`}
    >
      {label}
    </button>
  );
}

function EmptyCard({ text }: { text: string }) {
  return (
    <div className="rounded-2xl bg-gray-50 p-5 text-sm text-gray-500">
      {text}
    </div>
  );
}

function formatDateTime(value: string) {
  return new Date(value).toLocaleString("en-HK", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function OfferStatusFilter({
  value,
  onChange,
}: {
  value: OfferFilter;
  onChange: (value: OfferFilter) => void;
}) {
  const options: OfferFilter[] = [
    "all",
    "pending",
    "accepted",
    "rejected",
    "completed",
  ];

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => onChange(option)}
          className={`rounded-full px-4 py-2 text-xs font-semibold capitalize transition ${
            value === option
              ? "bg-black text-white"
              : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
