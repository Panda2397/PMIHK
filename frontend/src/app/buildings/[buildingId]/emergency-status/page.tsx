"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

type RoomStatusType = "unconfirmed" | "safe" | "special_help_needed";

type VerifiedResidentInfo = {
  elderly: number;
  disabled: number;
  residentCount: number;
};

type RoomRecord = {
  id: string;
  floor: number;
  roomLabel: string;
  status: RoomStatusType;
  verifiedInfo?: VerifiedResidentInfo;
  detail?: string;
  updatedAt?: string;
  updatedBy?: string;
  imageUrl?: string;
};

type FloorFilter = "all" | number;
type StatusFilter = "all" | RoomStatusType;

function generateRooms(): RoomRecord[] {
  const rooms: RoomRecord[] = [];

  for (let floor = 1; floor <= 20; floor++) {
    for (let room = 1; room <= 30; room++) {
      const roomNumber = `${floor}${String(room).padStart(2, "0")}`;

      rooms.push({
        id: roomNumber,
        floor,
        roomLabel: roomNumber,
        status: "unconfirmed",
      });
    }
  }

  const overrides: Record<string, Partial<RoomRecord>> = {
    "1201": {
      status: "safe",
      verifiedInfo: {
        elderly: 0,
        disabled: 0,
        residentCount: 3,
      },
      detail: "Family confirmed safe and staying inside unit.",
      updatedAt: "2026-04-27T10:12:00",
      updatedBy: "Resident A",
      imageUrl:
        "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=600&q=80&auto=format&fit=crop",
    },
    "1202": {
      status: "special_help_needed",
      verifiedInfo: {
        elderly: 1,
        disabled: 0,
        residentCount: 2,
      },
      detail:
        "One elderly resident and one caregiver inside. Assistance requested for evacuation.",
      updatedAt: "2026-04-27T10:18:00",
      updatedBy: "Verified User",
      imageUrl:
        "https://images.unsplash.com/photo-1516574187841-cb9cc2ca948b?w=600&q=80&auto=format&fit=crop",
    },
    "1105": {
      verifiedInfo: {
        elderly: 0,
        disabled: 0,
        residentCount: 4,
      },
      detail:
        "Verified household information exists, but emergency status not yet confirmed.",
      updatedAt: "2026-04-27T09:55:00",
      updatedBy: "System",
    },
    "0908": {
      status: "special_help_needed",
      verifiedInfo: {
        elderly: 0,
        disabled: 1,
        residentCount: 5,
      },
      detail:
        "Family requested priority support due to mobility issue and dependent child.",
      updatedAt: "2026-04-27T10:22:00",
      updatedBy: "Volunteer",
    },
    "1509": {
      status: "safe",
      verifiedInfo: {
        elderly: 0,
        disabled: 0,
        residentCount: 1,
      },
      detail: "Resident confirmed safe and already moved to shelter.",
      updatedAt: "2026-04-27T10:05:00",
      updatedBy: "Resident D",
    },
  };

  return rooms.map((room) => ({
    ...room,
    ...overrides[room.roomLabel],
  }));
}

const allRooms = generateRooms();

export default function BuildingEmergencyStatusPage() {
  const buildingId = "1";
  const buildingName = "Tai Po Estate";

  const [floorFilter, setFloorFilter] = useState<FloorFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [roomSearch, setRoomSearch] = useState("");
  const [selectedRoom, setSelectedRoom] = useState<RoomRecord | null>(null);

  const filteredRooms = useMemo(() => {
    return allRooms.filter((room) => {
      if (floorFilter !== "all" && room.floor !== floorFilter) return false;
      if (statusFilter !== "all" && room.status !== statusFilter) return false;
      if (
        roomSearch.trim() &&
        !room.roomLabel.toLowerCase().includes(roomSearch.trim().toLowerCase())
      ) {
        return false;
      }

      return true;
    });
  }, [floorFilter, statusFilter, roomSearch]);

  const summary = useMemo(() => {
    return {
      total: allRooms.length,
      safe: allRooms.filter((room) => room.status === "safe").length,
      unconfirmed: allRooms.filter((room) => room.status === "unconfirmed")
        .length,
      helpNeeded: allRooms.filter(
        (room) => room.status === "special_help_needed",
      ).length,
      verified: allRooms.filter((room) => room.verifiedInfo).length,
    };
  }, []);

  return (
    <main className="min-h-screen bg-[#f8fafc] px-4 pb-24 pt-5 text-black">
      <div className="mx-auto max-w-7xl space-y-4">
        <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Emergency Status
              </p>
              <h1 className="mt-1 text-3xl font-bold text-gray-900">
                {buildingName}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-600">
                View unit-level emergency status updates for this building,
                including verified household information, confirmed safety, and
                special assistance needs.
              </p>
            </div>

            <div className="flex gap-3">
              <Link href={`/buildings/${buildingId}/issues`}>
                <button className="rounded-2xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-800 hover:bg-gray-100">
                  View Issues
                </button>
              </Link>

              <Link
                href={`/emergency/status?buildingId=${buildingId}&buildingName=${encodeURIComponent(
                  buildingName,
                )}`}
              >
                <button className="rounded-2xl bg-black px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800">
                  Update My Status
                </button>
              </Link>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-5">
            <SummaryCard label="Total Rooms" value={String(summary.total)} />
            <SummaryCard
              label="Safe"
              value={String(summary.safe)}
              tone="safe"
            />
            <SummaryCard
              label="Unconfirmed"
              value={String(summary.unconfirmed)}
              tone="unconfirmed"
            />
            <SummaryCard
              label="Help Needed"
              value={String(summary.helpNeeded)}
              tone="help"
            />
            <SummaryCard
              label="Verified Units"
              value={String(summary.verified)}
            />
          </div>
        </section>

        <section className="rounded-3xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <input
              type="text"
              placeholder="Search room, e.g. 1201"
              value={roomSearch}
              onChange={(e) => setRoomSearch(e.target.value)}
              className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-black xl:max-w-xs"
            />

            <div className="flex flex-wrap gap-2">
              <FilterSelect
                label="Floor"
                value={String(floorFilter)}
                onChange={(value) =>
                  setFloorFilter(value === "all" ? "all" : Number(value))
                }
                options={[
                  { label: "All floors", value: "all" },
                  ...Array.from({ length: 20 }, (_, i) => ({
                    label: `${i + 1}/F`,
                    value: String(i + 1),
                  })),
                ]}
              />

              <FilterSelect
                label="Status"
                value={statusFilter}
                onChange={(value) => setStatusFilter(value as StatusFilter)}
                options={[
                  { label: "All", value: "all" },
                  { label: "Unconfirmed", value: "unconfirmed" },
                  { label: "Safe", value: "safe" },
                  { label: "Help Needed", value: "special_help_needed" },
                ]}
              />
            </div>
          </div>
        </section>

        <section>
          <div className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
            <div className="border-b border-gray-200 bg-gray-50 px-5 py-3 text-sm font-medium text-gray-600">
              Room Status Board ({filteredRooms.length})
            </div>

            <div className="max-h-[70vh] overflow-y-auto divide-y divide-gray-200">
              {filteredRooms.map((room) => (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => setSelectedRoom(room)}
                  className="flex w-full flex-col gap-3 px-5 py-4 text-left transition hover:bg-gray-50 md:flex-row md:items-center md:justify-between"
                >
                  <div className="flex min-w-0 flex-1 items-start gap-4">
                    <div className="w-16 shrink-0 text-sm font-semibold text-gray-900">
                      {room.floor}/F
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-base font-semibold text-gray-900">
                          Room {room.roomLabel}
                        </span>
                        <RoomStatusBadge status={room.status} />
                        {room.verifiedInfo && (
                          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
                            Verified Household
                          </span>
                        )}
                      </div>

                      <p className="mt-2 text-sm text-gray-600">
                        {room.detail ||
                          "No emergency confirmation received yet."}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2 md:justify-end">
                    {room.verifiedInfo ? (
                      <>
                        <InfoPill
                          label={`${room.verifiedInfo.residentCount} resident(s)`}
                        />
                        {room.verifiedInfo.elderly > 0 && (
                          <InfoPill
                            label={`${room.verifiedInfo.elderly} elderly`}
                            tone="help"
                          />
                        )}
                        {room.verifiedInfo.disabled > 0 && (
                          <InfoPill
                            label={`${room.verifiedInfo.disabled} disabled`}
                            tone="help"
                          />
                        )}
                      </>
                    ) : (
                      <InfoPill label="No verified info" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>
      {selectedRoom && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/40 px-4">
          <div
            className="absolute inset-0"
            onClick={() => setSelectedRoom(null)}
          />

          <div className="relative z-[2001] max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-gray-500">Room Detail</p>
                <h2 className="mt-1 text-2xl font-bold text-gray-900">
                  {selectedRoom.floor}/F · Room {selectedRoom.roomLabel}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedRoom(null)}
                className="rounded-full bg-gray-100 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
              >
                ✕
              </button>
            </div>

            <RoomDetailCard room={selectedRoom} />
          </div>
        </div>
      )}
    </main>
  );
}

function SummaryCard({
  label,
  value,
  tone = "normal",
}: {
  label: string;
  value: string;
  tone?: "normal" | "safe" | "unconfirmed" | "help";
}) {
  const toneClass =
    tone === "safe"
      ? "bg-green-50"
      : tone === "unconfirmed"
        ? "bg-yellow-50"
        : tone === "help"
          ? "bg-red-50"
          : "bg-gray-50";

  return (
    <div className={`rounded-2xl p-4 ${toneClass}`}>
      <p className="text-xs font-medium text-gray-500">{label}</p>
      <p className="mt-2 text-2xl font-bold text-gray-900">{value}</p>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ label: string; value: string }>;
}) {
  return (
    <label className="flex items-center gap-2 rounded-2xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700">
      <span className="font-medium">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-transparent outline-none"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function RoomStatusBadge({ status }: { status: RoomStatusType }) {
  const config =
    status === "safe"
      ? {
          text: "Safe",
          className: "bg-green-100 text-green-700",
        }
      : status === "special_help_needed"
        ? {
            text: "Help Needed",
            className: "bg-red-100 text-red-700",
          }
        : {
            text: "Unconfirmed",
            className: "bg-yellow-100 text-yellow-700",
          };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-medium ${config.className}`}
    >
      {config.text}
    </span>
  );
}

function InfoPill({
  label,
  tone = "normal",
}: {
  label: string;
  tone?: "normal" | "help";
}) {
  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-medium ${
        tone === "help"
          ? "bg-red-100 text-red-700"
          : "bg-gray-100 text-gray-700"
      }`}
    >
      {label}
    </span>
  );
}

function RoomDetailCard({ room }: { room: RoomRecord }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <RoomStatusBadge status={room.status} />
        {room.verifiedInfo && (
          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
            Verified Household
          </span>
        )}
      </div>

      {room.imageUrl && (
        <div className="overflow-hidden rounded-3xl bg-gray-100">
          <img
            src={room.imageUrl}
            alt={`Room ${room.roomLabel}`}
            className="h-52 w-full object-cover"
          />
        </div>
      )}

      <div className="space-y-2 rounded-2xl bg-gray-50 p-4">
        <DetailRow
          label="Last updated"
          value={
            room.updatedAt ? formatDateTime(room.updatedAt) : "No update yet"
          }
        />
        <DetailRow label="Updated by" value={room.updatedBy || "N/A"} />
        <DetailRow
          label="Resident count"
          value={
            room.verifiedInfo
              ? String(room.verifiedInfo.residentCount)
              : "Unknown"
          }
        />
        <DetailRow
          label="Elderly"
          value={
            room.verifiedInfo ? String(room.verifiedInfo.elderly) : "Unknown"
          }
        />
        <DetailRow
          label="Disabled"
          value={
            room.verifiedInfo ? String(room.verifiedInfo.disabled) : "Unknown"
          }
        />
      </div>

      <div>
        <h3 className="text-base font-semibold text-gray-900">Detail</h3>
        <p className="mt-2 text-sm leading-7 text-gray-600">
          {room.detail || "No detailed emergency note available yet."}
        </p>
      </div>

      <div className="flex gap-3">
        <button className="flex-1 rounded-2xl bg-black px-4 py-3 text-sm font-semibold text-white hover:bg-gray-800">
          Update Status
        </button>
        <button className="flex-1 rounded-2xl border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-800 hover:bg-gray-100">
          View History
        </button>
      </div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="text-sm font-medium text-gray-500">{label}</span>
      <span className="text-right text-sm font-semibold text-gray-900">
        {value}
      </span>
    </div>
  );
}

function formatDateTime(value: string) {
  const date = new Date(value);

  return date.toLocaleString("en-HK", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
