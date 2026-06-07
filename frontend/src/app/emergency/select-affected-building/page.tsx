"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

type SelectableBuilding = {
  id: number;
  name: string;
  buildingId: number;
};

const MapView = dynamic(() => import("@/src/components/map/MapView"), {
  ssr: false,
});

export default function SelectBuildingForStatusPage() {
  const router = useRouter();
  const [selectedBuilding, setSelectedBuilding] =
    useState<SelectableBuilding | null>(null);
  const [bottomNavHeight, setBottomNavHeight] = useState(96);

  useEffect(() => {
    function updateBottomNavHeight() {
      const nav = document.getElementById("mobile-bottom-nav");
      if (nav) {
        setBottomNavHeight(nav.offsetHeight);
      }
    }

    updateBottomNavHeight();
    window.addEventListener("resize", updateBottomNavHeight);

    return () => {
      window.removeEventListener("resize", updateBottomNavHeight);
    };
  }, []);

  function handleContinue() {
    if (!selectedBuilding) {
      toast.error("Please select a building first.");
      return;
    }

    router.push(
      `/buildings/${selectedBuilding.buildingId}/emergency-status?buildingName=${encodeURIComponent(
        selectedBuilding.name,
      )}`,
    );
  }

  return (
    <main className="relative inset-0 h-[100dvh] overflow-hidden bg-white">
      <MapView
        mode="select-affected-building"
        onSelectBuilding={(building) => {
          setSelectedBuilding({
            id: building.id,
            name: building.name,
            buildingId: building.type === "estate" ? building.id : building.id, // Use buildingId if available, otherwise fallback to id
          });
        }}
      />

      <div className="pointer-events-none absolute left-4 right-4 top-[max(1rem,env(safe-area-inset-top))] z-[1200]">
        <div className="pointer-events-auto rounded-2xl bg-red-600 px-4 py-3 text-sm text-white shadow-lg">
          Select the building to report room-by-room emergency status.
        </div>
      </div>

      <div
        className="pointer-events-none absolute left-4 right-4 z-[1200]"
        style={{
          bottom: `calc(${bottomNavHeight}px + 1rem + env(safe-area-inset-bottom))`,
        }}
      >
        <div className="pointer-events-auto rounded-3xl border border-gray-200 bg-white p-4 shadow-2xl">
          <p className="text-sm font-medium text-gray-500">Selected building</p>

          <h2 className="mt-1 text-lg font-bold text-gray-900">
            {selectedBuilding ? selectedBuilding.name : "No building selected"}
          </h2>

          <div className="mt-4 flex gap-3">
            <button
              type="button"
              onClick={() => router.back()}
              className="flex-1 rounded-2xl border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-800 hover:bg-gray-100"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleContinue}
              className="flex-1 rounded-2xl bg-black px-4 py-3 text-sm font-semibold text-white hover:bg-gray-800"
            >
              Continue
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
