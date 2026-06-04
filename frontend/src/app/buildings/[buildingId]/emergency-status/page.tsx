"use client";

import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/src/lib/api";
import Link from "next/link";
import { AppBackButton } from "@/src/components/navigation/AppBackButton";

type RoomStatus =
  | "Unconfirmed"
  | "Safe"
  | "Need Assistance"
  | "Trapped"
  | "Evacuated";

type RoomHistory = {
  id: number;
  status: RoomStatus;
  residentCount: number | null;
  adultCount: number | null;
  childCount: number | null;
  elderlyCount: number | null;
  disabledCount: number | null;
  animalCount: number | null;
  message: string | null;
  updatedBy: string | null;
  createdAt: string;
};

type Building = {
  id: number;
  name: string;
};

type Block = {
  id: number;
  name: string;
};

type Room = {
  id: number;
  buildingId: number;
  blockId: number;
  blockName: string;
  floor: number;
  roomNumber: string;
  status: RoomStatus;
  message: string | null;
  residentCount: number | null;
  adultCount: number | null;
  childCount: number | null;
  elderlyCount: number | null;
  disabledCount: number | null;
  animalCount: number | null;
  updatedBy: string | null;
  updatedAt: string | null;
};

const statusOptions: RoomStatus[] = [
  "Safe",
  "Need Assistance",
  "Trapped",
  "Evacuated",
  "Unconfirmed",
];

export default function EmergencyStatusPage() {
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [roomList, setRoomList] = useState<Room[]>([]);

  const [selectedBuildingId, setSelectedBuildingId] = useState<string>("");
  const [selectedBlockId, setSelectedBlockId] = useState<string>("");

  const [selectedFloor, setSelectedFloor] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<RoomStatus | "all">(
    "all",
  );

  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [updatingRoom, setUpdatingRoom] = useState<Room | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const [isLoadingBuildings, setIsLoadingBuildings] = useState(true);
  const [isLoadingBlocks, setIsLoadingBlocks] = useState(false);
  const [isLoadingRooms, setIsLoadingRooms] = useState(false);

  const [historyRoom, setHistoryRoom] = useState<Room | null>(null);
  const [roomHistory, setRoomHistory] = useState<RoomHistory[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  async function fetchBuildings() {
    try {
      setIsLoadingBuildings(true);

      const response = await api.get("/emergency/map");

      const mapped: Building[] = response.data.hazards.map((hazard: any) => ({
        id: hazard.buildingId,
        name: hazard.name,
      }));

      const uniqueBuildings = Array.from(
        new Map(mapped.map((building) => [building.id, building])).values(),
      );

      setBuildings(uniqueBuildings);

      if (uniqueBuildings.length > 0) {
        setSelectedBuildingId(String(uniqueBuildings[0].id));
      } else {
        setSelectedBuildingId("");
        setBlocks([]);
        setRoomList([]);
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to load hazard buildings.");
    } finally {
      setIsLoadingBuildings(false);
    }
  }

  async function fetchBlocks(buildingId: string) {
    if (!buildingId) return;

    try {
      setIsLoadingBlocks(true);

      const response = await api.get(`/buildings/${buildingId}/blocks`);

      setBlocks(response.data.items);

      if (response.data.items.length > 0) {
        setSelectedBlockId(String(response.data.items[0].id));
      } else {
        setSelectedBlockId("");
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to load blocks.");
    } finally {
      setIsLoadingBlocks(false);
    }
  }

  async function fetchRooms(buildingId: string, blockId: string) {
    if (!buildingId || !blockId) return;

    try {
      setIsLoadingRooms(true);

      const response = await api.get(
        `/buildings/${buildingId}/blocks/${blockId}/emergency-status`,
      );

      setRoomList(response.data.items);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load room status.");
    } finally {
      setIsLoadingRooms(false);
    }
  }

  async function fetchRoomHistory(room: Room) {
    if (!selectedBuildingId || !selectedBlockId) return;

    try {
      setIsLoadingHistory(true);

      const response = await api.get(
        `/buildings/${selectedBuildingId}/blocks/${selectedBlockId}/emergency-status/history`,
        {
          params: {
            floor: room.floor,
            roomNumber: room.roomNumber,
          },
        },
      );

      setRoomHistory(response.data.items);
      setHistoryRoom(room);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load room history.");
    } finally {
      setIsLoadingHistory(false);
    }
  }

  useEffect(() => {
    fetchBuildings();
  }, []);

  useEffect(() => {
    if (!selectedBuildingId) return;

    setBlocks([]);
    setRoomList([]);
    setSelectedBlockId("");
    setSelectedFloor("all");
    setSelectedStatus("all");
    setSelectedRoom(null);

    fetchBlocks(selectedBuildingId);
  }, [selectedBuildingId]);

  useEffect(() => {
    if (!selectedBuildingId || !selectedBlockId) return;

    setRoomList([]);
    setSelectedFloor("all");
    setSelectedStatus("all");
    setSelectedRoom(null);

    fetchRooms(selectedBuildingId, selectedBlockId);
  }, [selectedBuildingId, selectedBlockId]);

  const selectedBuildingName =
    buildings.find((building) => String(building.id) === selectedBuildingId)
      ?.name ?? "Selected Building";

  const selectedBlockName =
    blocks.find((block) => String(block.id) === selectedBlockId)?.name ??
    "Selected Block";

  const availableFloors = useMemo(() => {
    return Array.from(new Set(roomList.map((room) => room.floor))).sort(
      (a, b) => a - b,
    );
  }, [roomList]);

  const filteredRooms = useMemo(() => {
    return roomList.filter((room) => {
      if (selectedFloor !== "all" && room.floor !== Number(selectedFloor)) {
        return false;
      }

      if (selectedStatus !== "all" && room.status !== selectedStatus) {
        return false;
      }

      return true;
    });
  }, [roomList, selectedFloor, selectedStatus]);

  const summary = useMemo(() => {
    return {
      safe: roomList.filter((room) => room.status === "Safe").length,
      needHelp: roomList.filter((room) => room.status === "Need Assistance")
        .length,
      trapped: roomList.filter((room) => room.status === "Trapped").length,
      unconfirmed: roomList.filter((room) => room.status === "Unconfirmed")
        .length,
    };
  }, [roomList]);

  async function handleSaveRoom(payload: {
    floor: number;
    roomNumber: string;
    status: RoomStatus;
    residentCount: number | null;
    adultCount: number | null;
    childCount: number | null;
    elderlyCount: number | null;
    disabledCount: number | null;
    animalCount: number | null;
    message: string | null;
  }) {
    if (!selectedBuildingId || !selectedBlockId) return;

    try {
      const response = await api.post(
        `/buildings/${selectedBuildingId}/blocks/${selectedBlockId}/emergency-status`,
        payload,
      );

      const updatedRoom = response.data.status as Room;

      setRoomList((prev) => {
        const exists = prev.some((room) => room.id === updatedRoom.id);

        if (!exists) {
          return [...prev, updatedRoom].sort(
            (a, b) =>
              a.floor - b.floor || a.roomNumber.localeCompare(b.roomNumber),
          );
        }

        return prev.map((room) =>
          room.id === updatedRoom.id ? updatedRoom : room,
        );
      });

      setSelectedRoom(updatedRoom);
      setUpdatingRoom(null);
      setIsCreateOpen(false);

      toast.success("Room status saved.");
    } catch (error) {
      console.error(error);
      toast.error("Failed to save room status.");
    }
  }

  return (
    <main className="min-h-screen bg-[#f8fafc] px-4 pb-32 pt-5 text-black">
      <div className="mx-auto max-w-5xl space-y-4">
        <AppBackButton href="/map" />
        <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Emergency Safety Reporting
              </p>

              <h1 className="mt-1 text-3xl font-bold text-gray-900">
                Room Safety Status
              </h1>

              <p className="mt-2 text-sm leading-6 text-gray-600">
                Select building and block, then report or update room safety
                status.
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-4">
            <FilterSelect
              label="Building"
              value={selectedBuildingId}
              disabled={isLoadingBuildings}
              onChange={setSelectedBuildingId}
              options={buildings.map((building) => ({
                value: String(building.id),
                label: building.name,
              }))}
            />

            <FilterSelect
              label="Block"
              value={selectedBlockId}
              disabled={isLoadingBlocks || blocks.length === 0}
              onChange={setSelectedBlockId}
              options={blocks.map((block) => ({
                value: String(block.id),
                label: block.name,
              }))}
            />

            <FilterSelect
              label="Floor"
              value={selectedFloor}
              onChange={setSelectedFloor}
              options={[
                { value: "all", label: "All floors" },
                ...availableFloors.map((floor) => ({
                  value: String(floor),
                  label: `${floor}/F`,
                })),
              ]}
            />

            <FilterSelect
              label="Status"
              value={selectedStatus}
              onChange={(value) =>
                setSelectedStatus(value as RoomStatus | "all")
              }
              options={[
                { value: "all", label: "All status" },
                { value: "Unconfirmed", label: "Unconfirmed" },
                { value: "Safe", label: "Safe" },
                { value: "Need Assistance", label: "Need Assistance" },
                { value: "Trapped", label: "Trapped" },
                { value: "Evacuated", label: "Evacuated" },
              ]}
            />
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setIsCreateOpen(true)}
              disabled={
                !selectedBuildingId ||
                !selectedBlockId ||
                buildings.length === 0
              }
              className="rounded-2xl border border-gray-200 bg-white px-4 py-4 text-left transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50 text-red-700">
                  +
                </div>

                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    Report Room
                  </p>
                  <p className="text-xs text-gray-500">
                    Add or update resident safety status
                  </p>
                </div>
              </div>
            </button>

            <Link href="/map">
              <div className="rounded-2xl border border-gray-200 bg-white px-4 py-4 transition hover:bg-gray-50">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-700">
                    🗺️
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      Emergency Map
                    </p>
                    <p className="text-xs text-gray-500">
                      View hazards and shelter locations
                    </p>
                  </div>
                </div>
              </div>
            </Link>
          </div>
        </section>

        <section className="grid gap-3 sm:grid-cols-4">
          <SummaryCard label="Safe" value={summary.safe} tone="green" />
          <SummaryCard
            label="Need Help"
            value={summary.needHelp}
            tone="orange"
          />
          <SummaryCard label="Trapped" value={summary.trapped} tone="red" />
          <SummaryCard
            label="Unconfirmed"
            value={summary.unconfirmed}
            tone="gray"
          />
        </section>

        <section className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
          {buildings.length === 0 && !isLoadingBuildings && (
            <section className="rounded-3xl border border-gray-200 bg-white p-5 text-sm text-gray-500 shadow-sm">
              No active hazard buildings. Safety reporting is available when
              emergency incidents are active.
            </section>
          )}
          <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
            <div>
              <p className="text-sm font-semibold text-gray-700">
                {selectedBuildingName} · {selectedBlockName}
              </p>

              <p className="mt-1 text-xs text-gray-500">
                {filteredRooms.length} reported room(s)
              </p>
            </div>
          </div>

          {isLoadingRooms ? (
            <div className="p-5 text-sm text-gray-500">Loading rooms...</div>
          ) : filteredRooms.length === 0 ? (
            <div className="p-5 text-sm text-gray-500">
              No reported rooms yet. Click “Report Room” to add one.
            </div>
          ) : (
            filteredRooms.map((room) => (
              <button
                key={room.id}
                type="button"
                onClick={() => setSelectedRoom(room)}
                className="block w-full border-b border-gray-200 px-5 py-4 text-left transition last:border-b-0 hover:bg-gray-50"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-gray-900">
                        {room.floor}/F · Room {room.roomNumber}
                      </h3>

                      <StatusBadge status={room.status} />
                    </div>

                    <p className="mt-2 text-sm text-gray-500">
                      {room.blockName} ·{" "}
                      {room.updatedAt
                        ? `Updated ${formatDateTime(room.updatedAt)}`
                        : "No update yet"}
                    </p>
                  </div>

                  <span className="shrink-0 text-xl font-semibold text-gray-300">
                    ›
                  </span>
                </div>
              </button>
            ))
          )}
        </section>
      </div>

      {selectedRoom && (
        <RoomDetailModal
          data-modal="true"
          room={selectedRoom}
          buildingName={selectedBuildingName}
          onClose={() => setSelectedRoom(null)}
          onUpdate={() => setUpdatingRoom(selectedRoom)}
          onViewHistory={() => fetchRoomHistory(selectedRoom)}
        />
      )}

      {isCreateOpen && (
        <RoomStatusFormModal
          data-modal="true"
          title="Report Room Status"
          room={null}
          onClose={() => setIsCreateOpen(false)}
          onSubmit={handleSaveRoom}
        />
      )}

      {updatingRoom && (
        <RoomStatusFormModal
          data-modal="true"
          title="Update Room Status"
          room={updatingRoom}
          onClose={() => setUpdatingRoom(null)}
          onSubmit={handleSaveRoom}
        />
      )}

      {historyRoom && (
        <RoomHistoryModal
          data-modal="true"
          room={historyRoom}
          history={roomHistory}
          isLoading={isLoadingHistory}
          onClose={() => {
            setHistoryRoom(null);
            setRoomHistory([]);
          }}
        />
      )}
    </main>
  );
}

function RoomHistoryModal({
  room,
  history,
  isLoading,
  onClose,
}: {
  room: Room;
  history: RoomHistory[];
  isLoading: boolean;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[3200] flex items-end justify-center bg-black/40 px-4 pb-4 sm:items-center sm:pb-0">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-gray-500">Status History</p>

            <h2 className="mt-1 text-2xl font-bold text-gray-900">
              {room.floor}/F · Room {room.roomNumber}
            </h2>

            <p className="mt-1 text-sm text-gray-500">{room.blockName}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-xl text-gray-600 hover:bg-gray-200"
          >
            ×
          </button>
        </div>

        <div className="mt-5 space-y-3">
          {isLoading ? (
            <div className="rounded-2xl bg-gray-50 p-4 text-sm text-gray-500">
              Loading history...
            </div>
          ) : history.length === 0 ? (
            <div className="rounded-2xl bg-gray-50 p-4 text-sm text-gray-500">
              No history yet.
            </div>
          ) : (
            history.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-gray-200 bg-gray-50 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <StatusBadge status={item.status} />

                  <span className="text-xs text-gray-500">
                    {formatDateTime(item.createdAt)}
                  </span>
                </div>

                <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                  <InfoRow
                    label="Residents"
                    value={item.residentCount?.toString() ?? "Unknown"}
                  />
                  <InfoRow
                    label="Adults"
                    value={item.adultCount?.toString() ?? "Unknown"}
                  />
                  <InfoRow
                    label="Children"
                    value={item.childCount?.toString() ?? "Unknown"}
                  />
                  <InfoRow
                    label="Elderly"
                    value={item.elderlyCount?.toString() ?? "Unknown"}
                  />
                  <InfoRow
                    label="Disabled"
                    value={item.disabledCount?.toString() ?? "Unknown"}
                  />
                  <InfoRow
                    label="Animals"
                    value={item.animalCount?.toString() ?? "Unknown"}
                  />
                </div>

                {item.message && (
                  <p className="mt-3 whitespace-pre-line text-sm leading-6 text-gray-600">
                    {item.message}
                  </p>
                )}

                <p className="mt-3 text-xs text-gray-500">
                  Updated by {item.updatedBy ?? "Unknown"}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function RoomDetailModal({
  room,
  buildingName,
  onClose,
  onUpdate,
  onViewHistory,
}: {
  room: Room;
  buildingName: string;
  onClose: () => void;
  onUpdate: () => void;
  onViewHistory: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[3000] flex items-end justify-center bg-black/40 px-4 pb-4 sm:items-center sm:pb-0">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-gray-500">Room Detail</p>

            <h2 className="mt-1 text-3xl font-bold text-gray-900">
              {room.floor}/F · Room {room.roomNumber}
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              {buildingName} · {room.blockName}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-xl text-gray-600 hover:bg-gray-200"
          >
            ×
          </button>
        </div>

        <div className="mt-5">
          <StatusBadge status={room.status} />
        </div>

        <div className="mt-6 space-y-3 rounded-3xl bg-gray-50 p-5">
          <InfoRow
            label="Last updated"
            value={
              room.updatedAt ? formatDateTime(room.updatedAt) : "No update yet"
            }
          />
          <InfoRow label="Updated by" value={room.updatedBy ?? "N/A"} />
          <InfoRow
            label="Resident count"
            value={room.residentCount?.toString() ?? "Unknown"}
          />
          <InfoRow
            label="Adults"
            value={room.adultCount?.toString() ?? "Unknown"}
          />
          <InfoRow
            label="Children"
            value={room.childCount?.toString() ?? "Unknown"}
          />
          <InfoRow
            label="Elderly"
            value={room.elderlyCount?.toString() ?? "Unknown"}
          />
          <InfoRow
            label="Disabled"
            value={room.disabledCount?.toString() ?? "Unknown"}
          />
          <InfoRow
            label="Animals"
            value={room.animalCount?.toString() ?? "Unknown"}
          />
        </div>

        <div className="mt-6">
          <h3 className="text-lg font-bold text-gray-900">Message</h3>
          <p className="mt-3 whitespace-pre-line text-sm leading-6 text-gray-600">
            {room.message || "No emergency message available."}
          </p>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={onUpdate}
            className="rounded-2xl bg-black px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800"
          >
            Update Status
          </button>

          <button
            type="button"
            onClick={onViewHistory}
            className="rounded-2xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-800 hover:bg-gray-100"
          >
            View History
          </button>
        </div>
      </div>
    </div>
  );
}

function RoomStatusFormModal({
  title,
  room,
  onClose,
  onSubmit,
}: {
  title: string;
  room: Room | null;
  onClose: () => void;
  onSubmit: (payload: {
    floor: number;
    roomNumber: string;
    status: RoomStatus;
    residentCount: number | null;
    adultCount: number | null;
    childCount: number | null;
    elderlyCount: number | null;
    disabledCount: number | null;
    animalCount: number | null;
    message: string | null;
  }) => void;
}) {
  const [floor, setFloor] = useState(room?.floor.toString() ?? "");
  const [roomNumber, setRoomNumber] = useState(room?.roomNumber ?? "");
  const [status, setStatus] = useState<RoomStatus>(
    room?.status ?? "Need Assistance",
  );
  const isUpdateMode = room !== null;

  const [residentCount, setResidentCount] = useState(
    room?.residentCount?.toString() ?? "",
  );
  const [adultCount, setAdultCount] = useState(
    room?.adultCount?.toString() ?? "",
  );
  const [childCount, setChildCount] = useState(
    room?.childCount?.toString() ?? "",
  );
  const [elderlyCount, setElderlyCount] = useState(
    room?.elderlyCount?.toString() ?? "",
  );
  const [disabledCount, setDisabledCount] = useState(
    room?.disabledCount?.toString() ?? "",
  );
  const [animalCount, setAnimalCount] = useState(
    room?.animalCount?.toString() ?? "",
  );
  const [message, setMessage] = useState(room?.message ?? "");

  function toNullableNumber(value: string) {
    if (!value.trim()) return null;
    return Number(value);
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (!floor.trim() || Number(floor) <= 0) {
      toast.error("Please enter a valid floor.");
      return;
    }

    if (!roomNumber.trim()) {
      toast.error("Please enter room number.");
      return;
    }

    onSubmit({
      floor: isUpdateMode ? room.floor : Number(floor),
      roomNumber: isUpdateMode ? room.roomNumber : roomNumber.trim(),
      status,
      residentCount: toNullableNumber(residentCount),
      adultCount: toNullableNumber(adultCount),
      childCount: toNullableNumber(childCount),
      elderlyCount: toNullableNumber(elderlyCount),
      disabledCount: toNullableNumber(disabledCount),
      animalCount: toNullableNumber(animalCount),
      message: message.trim() || null,
    });
  }

  return (
    <div
      className="fixed inset-0 z-[3100] flex items-end justify-center bg-black/40 px-4 pb-4 sm:items-center sm:pb-0"
      data-modal="true"
    >
      <form
        onSubmit={handleSubmit}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-gray-500">
              Emergency Status
            </p>

            <h2 className="mt-1 text-2xl font-bold text-gray-900">{title}</h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-xl text-gray-600 hover:bg-gray-200"
          >
            ×
          </button>
        </div>

        {isUpdateMode ? (
          <div className="mt-5 rounded-2xl bg-gray-50 p-4">
            <p className="text-xs font-semibold text-gray-500">Selected Room</p>
            <p className="mt-1 text-lg font-bold text-gray-900">
              {room.floor}/F · Room {room.roomNumber}
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Room and floor cannot be changed when updating status.
            </p>
          </div>
        ) : (
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <NumberField label="Floor" value={floor} onChange={setFloor} />

            <div>
              <label className="mb-1 block text-xs font-semibold text-gray-600">
                Room Number
              </label>
              <input
                type="text"
                value={roomNumber}
                onChange={(event) => setRoomNumber(event.target.value)}
                placeholder="e.g. 05"
                className="w-full rounded-2xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-black"
              />
            </div>
          </div>
        )}

        <div className="mt-5">
          <label className="mb-2 block text-sm font-semibold text-gray-800">
            Status
          </label>

          <div className="grid gap-2 sm:grid-cols-2">
            {statusOptions.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setStatus(option)}
                className={`rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition ${
                  status === option
                    ? "border-black bg-gray-900 text-white"
                    : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <NumberField
            label="Resident count"
            value={residentCount}
            onChange={setResidentCount}
          />
          <NumberField
            label="Adults"
            value={adultCount}
            onChange={setAdultCount}
          />
          <NumberField
            label="Children"
            value={childCount}
            onChange={setChildCount}
          />
          <NumberField
            label="Elderly"
            value={elderlyCount}
            onChange={setElderlyCount}
          />
          <NumberField
            label="Disabled"
            value={disabledCount}
            onChange={setDisabledCount}
          />
          <NumberField
            label="Animals"
            value={animalCount}
            onChange={setAnimalCount}
          />
        </div>

        <div className="mt-5">
          <label className="mb-2 block text-sm font-semibold text-gray-800">
            Message
          </label>

          <textarea
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            rows={5}
            placeholder="e.g. Smoke in corridor, elderly resident needs help..."
            className="w-full rounded-2xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-black"
          />
        </div>

        <button
          type="submit"
          className="mt-5 w-full rounded-2xl bg-black px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800"
        >
          Save Status
        </button>
      </form>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
  disabled = false,
}: {
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  disabled?: boolean;
}) {
  return (
    <div>
      <label className="mb-2 block text-xs font-semibold text-gray-600">
        {label}
      </label>

      <select
        value={String(value)}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-black disabled:bg-gray-100"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function NumberField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-semibold text-gray-600">
        {label}
      </label>

      <input
        type="number"
        min={0}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-2xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-black"
      />
    </div>
  );
}

function SummaryCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "green" | "orange" | "red" | "gray";
}) {
  const toneClass =
    tone === "green"
      ? "bg-green-50 text-green-700"
      : tone === "orange"
        ? "bg-orange-50 text-orange-700"
        : tone === "red"
          ? "bg-red-50 text-red-700"
          : "bg-gray-50 text-gray-700";

  return (
    <div className={`rounded-3xl border border-gray-200 p-5 ${toneClass}`}>
      <p className="text-sm font-medium">{label}</p>
      <p className="mt-2 text-3xl font-bold">{value}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: RoomStatus }) {
  const style =
    status === "Safe"
      ? "bg-green-100 text-green-700"
      : status === "Need Assistance"
        ? "bg-orange-100 text-orange-700"
        : status === "Trapped"
          ? "bg-red-100 text-red-700"
          : status === "Evacuated"
            ? "bg-blue-100 text-blue-700"
            : "bg-yellow-100 text-yellow-700";

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${style}`}
    >
      {status}
    </span>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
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
  return new Date(value).toLocaleString("en-HK", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
