"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Circle,
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import "leaflet/dist/leaflet.css";
import MapLegend from "@/src/components/map/MapLegend";
import Link from "next/link";
import { api } from "@/src/lib/api";
import { useAppStateStore } from "@/src/store/useAppStateStore";

function EmergencySheetContent({
  selectedPin,
  onResolveHazard,
}: {
  selectedPin: MapPin | EmergencyPin | null;
  onResolveHazard: (incidentId: number) => Promise<void>;
}) {
  const isHazardEstate =
    selectedPin && "isHazard" in selectedPin && selectedPin.isHazard;

  if (!selectedPin) {
    return (
      <div className="space-y-4">
        <div className="rounded-2xl bg-red-50 p-4">
          <p className="text-sm font-semibold text-red-700">Emergency Active</p>
          <p className="mt-2 text-sm leading-6 text-red-600">
            Select an incident, shelter, or hospital on the map to view details
            and emergency actions.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Link href="/emergency/select-affected-building">
            <button className="w-full rounded-xl bg-black px-4 py-3 text-sm font-semibold text-white">
              Report Status
            </button>
          </Link>

          <Link href="/emergency/resources">
            <button className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-800">
              Resources
            </button>
          </Link>

          <Link href="/alerts">
            <button className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-800">
              View Alerts
            </button>
          </Link>

          <button className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-800">
            Request Help
          </button>
        </div>

        <div className="rounded-2xl bg-gray-50 p-4">
          <p className="text-sm font-semibold text-gray-900">Quick Guidance</p>
          <ul className="mt-2 space-y-1 text-sm leading-6 text-gray-600">
            <li>• Confirm whether you are safe.</li>
            <li>• Check nearest shelter and hospital.</li>
            <li>• Follow official instructions first.</li>
          </ul>
        </div>
      </div>
    );
  }

  if (selectedPin.type === "estate") {
    return (
      <div className="space-y-4">
        <div>
          <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-700">
            Incident
          </span>

          <h2 className="mt-3 text-xl font-bold text-gray-900">
            {selectedPin.name}
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            {selectedPin.description}
          </p>
        </div>

        <div className="space-y-2 rounded-2xl bg-gray-50 p-4">
          <InfoRow label="District" value={selectedPin.district || "N/A"} />

          <InfoRow label="Status" value="Active" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Link href={`/buildings/${selectedPin.buildingId}/emergency-status`}>
            <button className="w-full rounded-xl bg-black px-4 py-3 text-sm font-semibold text-white">
              Report Status
            </button>
          </Link>

          {isHazardEstate ? (
            <button
              type="button"
              onClick={() => onResolveHazard(selectedPin.incidentId)}
              className="w-full rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white hover:bg-green-700"
            >
              Mark Normal
            </button>
          ) : (
            <button className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-800">
              Request Help
            </button>
          )}

          <Link href="/emergency/resources">
            <button className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-800">
              Resources
            </button>
          </Link>

          <Link href="/alerts">
            <button className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-800">
              Updates
            </button>
          </Link>
        </div>

        <div className="rounded-2xl bg-red-50 p-4">
          <p className="text-sm font-semibold text-red-700">Safety Note</p>
          <p className="mt-2 text-sm leading-6 text-red-600">
            Stay away from the affected area and follow official instructions.
          </p>
        </div>
      </div>
    );
  }

  if (selectedPin.type === "shelter") {
    return (
      <div className="space-y-4">
        <div>
          <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
            Shelter
          </span>

          <h2 className="mt-3 text-xl font-bold text-gray-900">
            {selectedPin.name}
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            {selectedPin.description}
          </p>
        </div>

        <div className="space-y-2 rounded-2xl bg-gray-50 p-4">
          <InfoRow label="District" value={selectedPin.district || "N/A"} />
          <InfoRow label="Status" value="Open" />
          <InfoRow
            label="Supplies"
            value={selectedPin.remainingSupplies || "Unknown"}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button className="w-full rounded-xl bg-black px-4 py-3 text-sm font-semibold text-white">
            Navigate
          </button>

          <Link href="/emergency/status">
            <button className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-800">
              Report Arrival
            </button>
          </Link>

          <Link href="/emergency/resources">
            <button className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-800">
              Offer Supplies
            </button>
          </Link>

          <Link href="/emergency/resources">
            <button className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-800">
              View Needs
            </button>
          </Link>
        </div>
      </div>
    );
  }

  if (selectedPin.type === "hospital") {
    return (
      <div className="space-y-4">
        <div>
          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
            Medical Point
          </span>

          <h2 className="mt-3 text-xl font-bold text-gray-900">
            {selectedPin.name}
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            {selectedPin.description}
          </p>
        </div>

        <div className="space-y-2 rounded-2xl bg-gray-50 p-4">
          <InfoRow label="District" value={selectedPin.district || "N/A"} />
          <InfoRow label="Type" value="Hospital / Aid Point" />
          <InfoRow label="Status" value="Available" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button className="w-full rounded-xl bg-black px-4 py-3 text-sm font-semibold text-white">
            Navigate
          </button>

          <Link href="/emergency/status">
            <button className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-800">
              Report Medical Need
            </button>
          </Link>

          <button className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-800">
            Call Facility
          </button>

          <Link href="/alerts">
            <button className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-800">
              Related Updates
            </button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-gray-50 p-4 text-sm text-gray-600">
      Select an emergency point on the map.
    </div>
  );
}
export type PinType = "shelter" | "estate" | "hospital" | "hazard";

export type MapViewProps = {
  mode?:
    | "view"
    | "select-building"
    | "emergency"
    | "select-affected-building"
    | "add-shelter";
  onSelectBuilding?: (building: MapPin | EmergencyPin) => void;
};

type BuildingBlock = {
  id: number;
  name: string;
};

export type MapPin = {
  id: number;
  type: PinType;
  name: string;
  position: [number, number];
  description?: string;
  district?: string;
  riskLevel?: string;
  remainingSupplies?: string;

  buildingId?: number;
  blocks?: BuildingBlock[];
};

type HazardPin = {
  id: number;
  type: "estate";
  name: string;
  incidentType: string;
  title: string;
  description: string | null;
  buildingId: number;
  blockId: number | null;
  issueId: number | null;
  position: [number, number];
  status: "active" | "resolved";
  createdAt: string;
  district?: string;
  incidentId: number;
  isHazard: true;
};

type ShelterPin = {
  id: number;
  type: "shelter";
  name: string;
  district: string;
  status: "open" | "full" | "closed";
  capacity: number;
  currentOccupancy: number;
  position: [number, number];
};

type EmergencyPin = HazardPin | ShelterPin;

type LatLngTuple = [number, number];

delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })
  ._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

function createMarkerIcon(color: string) {
  return new L.Icon({
    iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-${color}.png`,
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
  });
}

const markerIcons = {
  estate: createMarkerIcon("blue"),
  shelter: createMarkerIcon("green"),
  hospital: createMarkerIcon("red"),
  hazard: createMarkerIcon("yellow"),
};
const fallbackEstatePins: MapPin[] = [
  {
    id: 2,
    type: "estate",
    name: "Tai Po Estate",
    position: [22.4507, 114.1648],
    description: "Public housing estate with recent safety reports.",
    district: "Tai Po",
    riskLevel: "High",
    buildingId: 1,
  },
  {
    id: 3,
    type: "estate",
    name: "Fu Heng Estate",
    position: [22.4568, 114.1692],
    description: "Nearby public estate.",
    district: "Tai Po",
    riskLevel: "Medium",
    buildingId: 2,
  },
  {
    id: 4,
    type: "estate",
    name: "Kwong Fuk Estate",
    position: [22.4528, 114.1728],
    description: "Nearby public estate.",
    district: "Tai Po",
    riskLevel: "Low",
    buildingId: 3,
  },
];

function haversineDistance(a: LatLngTuple, b: LatLngTuple) {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b[0] - a[0]);
  const dLng = toRad(b[1] - a[1]);
  const lat1 = toRad(a[0]);
  const lat2 = toRad(b[0]);

  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);

  return 2 * R * Math.asin(Math.sqrt(h));
}

function MapController({
  flyToLocation,
}: {
  flyToLocation: LatLngTuple | null;
}) {
  const map = useMap();

  useEffect(() => {
    if (flyToLocation) {
      map.flyTo(flyToLocation, 16);
    }
  }, [flyToLocation, map]);

  return null;
}

export default function MapView({
  mode = "view",
  onSelectBuilding,
}: MapViewProps) {
  const [search, setSearch] = useState("");
  const [selectedPin, setSelectedPin] = useState<MapPin | EmergencyPin | null>(
    null,
  );
  const [activeCategory, setActiveCategory] = useState<PinType | null>(null);
  const SHEET_TOPS = {
    collapsed: 75,
    mid: 50,
    expanded: 15,
  };

  const center: LatLngTuple = [22.4507, 114.1648];

  const [emergencyPins, setEmergencyPins] = useState<EmergencyPin[]>([]);

  const [showAddShelterModal, setShowAddShelterModal] = useState(false);
  const [newShelterPosition, setNewShelterPosition] =
    useState<LatLngTuple>(center);

  const router = useRouter();

  const [sheetTop, setSheetTop] = useState(SHEET_TOPS.collapsed);
  const [isDragging, setIsDragging] = useState(false);
  const [showUserLocation, setShowUserLocation] = useState(false);
  const [userLocation, setUserLocation] = useState<LatLngTuple | null>(null);
  const [referencePoint, setReferencePoint] = useState<LatLngTuple | null>(
    null,
  );
  const [referenceLabel, setReferenceLabel] = useState("");
  const [waitingForEstateReference, setWaitingForEstateReference] =
    useState<PinType | null>(null);
  const [flyToLocation, setFlyToLocation] = useState<LatLngTuple | null>(null);

  const dragStartYRef = useRef(0);
  const dragStartTopRef = useRef(SHEET_TOPS.collapsed);

  const sheetContentRef = useRef<HTMLDivElement | null>(null);

  const [bottomNavHeight, setBottomNavHeight] = useState(96);
  const [estatePins, setEstatePins] = useState<MapPin[]>([]);

  const [isLoadingBuildings, setIsLoadingBuildings] = useState(false);

  const [isLoadingMap, setIsLoadingMap] = useState(false);

  const [showBlocksModal, setShowBlocksModal] = useState(false);

  const [mapKey, setMapKey] = useState(0);

  useEffect(() => {
    const handlePageShow = () => {
      setMapKey((prev) => prev + 1);
    };

    window.addEventListener("pageshow", handlePageShow);

    return () => {
      window.removeEventListener("pageshow", handlePageShow);
    };
  }, []);

  const nearestResults = useMemo(() => {
    if (!activeCategory || !referencePoint) return [];

    return estatePins
      .filter((pin) => pin.type === activeCategory)
      .map((pin) => ({
        ...pin,
        distanceKm: haversineDistance(referencePoint, pin.position),
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [activeCategory, referencePoint]);

  function canStartSheetDrag(target: EventTarget | null) {
    const contentEl = sheetContentRef.current;
    const targetNode = target as Node | null;

    if (!targetNode) return true;

    // Don't drag when tapping buttons / inputs / links
    const interactiveEl = (target as HTMLElement | null)?.closest(
      "button, input, textarea, a",
    );
    if (interactiveEl) return false;

    // If dragging starts inside scrollable content,
    // only allow sheet drag when scroll is already at the top
    if (contentEl && contentEl.contains(targetNode)) {
      return contentEl.scrollTop <= 0;
    }

    return true;
  }

  function clamp(value: number, min: number, max: number) {
    return Math.min(Math.max(value, min), max);
  }

  function snapSheet(nextTop: number) {
    const snapPoints = [
      SHEET_TOPS.collapsed,
      SHEET_TOPS.mid,
      SHEET_TOPS.expanded,
    ];

    let nearest = snapPoints[0];
    let minDiff = Math.abs(nextTop - nearest);

    for (const point of snapPoints.slice(1)) {
      const diff = Math.abs(nextTop - point);
      if (diff < minDiff) {
        minDiff = diff;
        nearest = point;
      }
    }

    setSheetTop(nearest);
  }

  function handleDragStart(clientY: number, target: EventTarget | null) {
    if (!canStartSheetDrag(target)) return;

    setIsDragging(true);
    dragStartYRef.current = clientY;
    dragStartTopRef.current = sheetTop;
  }

  function handleDragMove(clientY: number) {
    if (!isDragging) return;

    const deltaY = clientY - dragStartYRef.current;
    const deltaPercent = (deltaY / window.innerHeight) * 100;
    const nextTop = clamp(dragStartTopRef.current + deltaPercent, 12, 82);

    setSheetTop(nextTop);
  }

  function handleDragEnd() {
    if (!isDragging) return;

    setIsDragging(false);
    snapSheet(sheetTop);
  }

  function handleToggleCurrentLocation() {
    if (showUserLocation) {
      setShowUserLocation(false);
      setUserLocation(null);
      setReferencePoint(null);
      setReferenceLabel("");
      toast.success("Current location hidden.");
      return;
    }

    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported on this device.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const nextLocation: LatLngTuple = [
          position.coords.latitude,
          position.coords.longitude,
        ];

        setUserLocation(nextLocation);
        setShowUserLocation(true);
        setReferencePoint(nextLocation);
        setReferenceLabel("Current location");
        setFlyToLocation(nextLocation);
        toast.success("Current location loaded.");
      },
      (error) => {
        toast.error(`Unable to access your location: ${error.message}`);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      },
    );
  }

  async function handleResolveHazard(incidentId: number) {
    try {
      const response = await api.patch(
        `/emergency/incidents/${incidentId}/status`,
        {
          status: "resolved",
        },
      );

      setEmergencyPins((prev) =>
        prev.filter((pin) => {
          if ("isHazard" in pin && pin.isHazard) {
            return pin.incidentId !== incidentId;
          }

          return true;
        }),
      );

      setSelectedPin(null);

      toast.success("Hazard marked as normal.");
      if (response.data.appMode === "normal") {
        useAppStateStore.setState({
          appMode: "normal",
          emergencyMessage: null,
        });
      } else {
        await fetchEmergencyMap();
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to mark hazard as normal.");
    }
  }

  function handleCategoryClick(category: PinType) {
    setActiveCategory(category);

    if (userLocation) {
      setReferencePoint(userLocation);
      setReferenceLabel("Current location");
      toast.success(`Showing nearest ${category}s.`);
      setSheetTop(SHEET_TOPS.expanded);
      return;
    }

    if (selectedPin && selectedPin.type === "estate") {
      setReferencePoint(selectedPin.position);
      setReferenceLabel(selectedPin.name);
      toast.success(`Showing nearest ${category}s.`);
      setSheetTop(SHEET_TOPS.expanded);
      return;
    }

    setWaitingForEstateReference(category);
    toast(
      "Please select an estate pin as reference, or enable current location.",
    );
  }

  function handlePinClick(pin: MapPin | EmergencyPin) {
    if (mode === "select-building" || mode === "select-affected-building") {
      if (pin.type !== "estate") {
        toast.error("Please select a building.");
        return;
      }
      onSelectBuilding?.(pin);
      return;
    }
    setSelectedPin(pin);
    setFlyToLocation(pin.position);

    setSheetTop(SHEET_TOPS.expanded);

    if (waitingForEstateReference && pin.type === "estate") {
      setReferencePoint(pin.position);
      setReferenceLabel(pin.name);
      setActiveCategory(waitingForEstateReference);
      setSheetTop(SHEET_TOPS.expanded);
      setWaitingForEstateReference(null);
      toast.success(
        `Showing nearest ${waitingForEstateReference}s from ${pin.name}.`,
      );
      return;
    }
  }

  const searchablePins = useMemo(() => {
    const q = search.toLowerCase().trim();

    return estatePins.filter((pin) => {
      return (
        pin.name.toLowerCase().includes(q) ||
        (pin.district || "").toLowerCase().includes(q) ||
        (pin.blocks || []).some((block) => block.name.toLowerCase().includes(q))
      );
    });
  }, [estatePins, search]);

  async function fetchEmergencyMap() {
    try {
      setIsLoadingMap(true);

      const response = await api.get("/emergency/map");

      const nextHazards: HazardPin[] = response.data.hazards ?? [];
      const nextShelters: ShelterPin[] = response.data.shelters ?? [];

      setEmergencyPins([...nextHazards, ...nextShelters]);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load emergency map.");
    } finally {
      setIsLoadingMap(false);
    }
  }

  useEffect(() => {
    fetchEmergencyMap();
  }, []);

  useEffect(() => {
    const shouldFetchBuildings = mode === "view" || mode === "select-building";

    if (!shouldFetchBuildings) return;

    async function fetchBuildings() {
      try {
        setIsLoadingBuildings(true);

        const res = await api.get("/buildings/map");

        if (!res.status || res.status >= 400) {
          throw new Error("Failed to fetch buildings");
        }

        const data = await res.data;

        const mappedPins: MapPin[] = data.items.map((item: any) => ({
          id: item.id,
          buildingId: item.id,
          type: "estate",
          name: item.name,
          position: item.position,
          district: item.district,
          description: `${item.estateType || "Estate"} · ${
            item.numberOfBlocks ?? "Unknown"
          } blocks`,
          riskLevel: item.riskLevel || "Unknown",
          blocks: item.blocks || [],
        }));

        setEstatePins(mappedPins);
      } catch (error) {
        console.error(error);
        toast.error("Failed to load building data.");
      } finally {
        setIsLoadingBuildings(false);
      }
    }

    fetchBuildings();

    window.addEventListener("pageshow", fetchBuildings);

    return () => {
      window.removeEventListener("pageshow", fetchBuildings);
    };
  }, [mode]);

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

  const visiblePins = useMemo(() => {
    if (mode === "select-building") {
      return estatePins.filter((pin) => pin.type === "estate");
    }

    if (mode === "select-affected-building") {
      return emergencyPins.filter((pin) => pin.type !== null);
    }

    if (mode === "emergency") {
      return emergencyPins;
    }

    return searchablePins;
  }, [mode, searchablePins, emergencyPins, estatePins]);

  const sheetTitle = activeCategory
    ? `Nearest ${activeCategory}s`
    : selectedPin
      ? selectedPin.name
      : "Nearby Information";

  return (
    <div className="fixed inset-0 h-screen min-h-[100dvh] overflow-hidden bg-white overscroll-none">
      {/* Top search bar */}
      {mode !== "select-building" && mode !== "add-shelter" && (
        <div>
          <div className="absolute left-4 right-4 z-[1000] top-[max(1rem,env(safe-area-inset-top))]">
            <div className="flex items-center gap-3 rounded-full bg-white px-4 py-3 shadow-lg">
              <div className="text-lg">🔍</div>

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search estates, shelters, districts..."
                className="w-full bg-transparent text-sm outline-none"
              />

              <button
                type="button"
                onClick={handleToggleCurrentLocation}
                className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700"
              >
                {showUserLocation ? "Hide" : "Locate"}
              </button>
            </div>
          </div>

          {/* Category chips */}
          <div className="absolute left-4 right-4 top-20 z-[1000] overflow-x-auto">
            <div className="flex gap-2 pb-1">
              <Chip
                label="Estates"
                active={activeCategory === "estate"}
                onClick={() => handleCategoryClick("estate")}
              />
              <Chip
                label="Shelters"
                active={activeCategory === "shelter"}
                onClick={() => handleCategoryClick("shelter")}
              />
              <Chip
                label="Hospitals"
                active={activeCategory === "hospital"}
                onClick={() => handleCategoryClick("hospital")}
              />
            </div>
          </div>
        </div>
      )}

      {mode === "emergency" && (
        <Link href="/alerts">
          <div className="absolute left-4 right-4 top-20 z-[1200] rounded-2xl border border-red-200 bg-white px-4 py-3 shadow-lg transition hover:bg-red-50">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-red-700">
                  🚨 Active Emergency Alerts
                </p>
                <p className="mt-1 truncate text-xs text-gray-600">
                  Tap to view latest emergency updates and instructions.
                </p>
              </div>

              <span className="shrink-0 text-sm font-bold text-red-700">›</span>
            </div>
          </div>
        </Link>
      )}

      {/* Legend */}
      {sheetTop > 45 && (
        <div
          className="absolute left-4 z-[1000] transition-all duration-300"
          style={{
            bottom: `calc(${100 - sheetTop}% + 1rem + env(safe-area-inset-bottom))`,
          }}
        >
          <MapLegend />
        </div>
      )}

      {mode === "emergency" && (
        <button
          type="button"
          onClick={() => {
            setShowAddShelterModal(true);
            setNewShelterPosition(center);
            setFlyToLocation(center);
          }}
          className="absolute right-4 top-36 z-[1200] rounded-2xl bg-black px-4 py-3 text-sm font-semibold text-white shadow-lg"
        >
          + Shelter
        </button>
      )}

      {/* Map */}
      <MapContainer
        center={center}
        zoom={14}
        scrollWheelZoom
        className="absolute inset-0 z-0"
      >
        <MapController flyToLocation={flyToLocation} />
        <TileLayer
          attribution="&copy; OpenStreetMap & Carto"
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />

        {mode === "add-shelter" && (
          <Marker
            position={newShelterPosition}
            draggable
            icon={markerIcons.shelter}
            eventHandlers={{
              dragend: (event) => {
                const marker = event.target;
                const pos = marker.getLatLng();

                setNewShelterPosition([pos.lat, pos.lng]);
              },
            }}
          >
            <Popup>Drag this marker to the shelter location</Popup>
          </Marker>
        )}

        {showAddShelterModal && newShelterPosition && (
          <Marker
            position={newShelterPosition}
            draggable
            icon={markerIcons.shelter}
            eventHandlers={{
              dragend: (event) => {
                const marker = event.target;
                const position = marker.getLatLng();

                setNewShelterPosition([position.lat, position.lng]);
              },
            }}
          >
            <Popup>Drag to shelter location</Popup>
          </Marker>
        )}

        {mode !== "select-building" &&
          visiblePins.map((pin) => (
            <Marker
              key={pin.id}
              position={pin.position}
              icon={markerIcons[pin.type]}
              eventHandlers={{
                click: () => handlePinClick(pin),
              }}
            >
              {mode === "view" ||
                (mode === "emergency" && (
                  <Popup>
                    <div className="min-w-[180px]">
                      <p className="font-semibold">{pin.name}</p>
                      <p className="mt-1 text-sm text-gray-600 capitalize">
                        {pin.type}
                      </p>
                    </div>
                  </Popup>
                ))}
            </Marker>
          ))}

        {showUserLocation && userLocation && (
          <>
            <Marker position={userLocation}>
              <Popup>You are here</Popup>
            </Marker>
            <Circle center={userLocation} radius={40} />
          </>
        )}

        {mode === "select-building" && selectedPin && (
          <div className="absolute bottom-6 left-4 right-4 z-[1100] rounded-2xl bg-white p-4 shadow-xl">
            <p className="text-sm text-gray-500">Selected building</p>
            <h2 className="text-lg font-semibold">{selectedPin.name}</h2>

            <button
              onClick={() => onSelectBuilding?.(selectedPin)}
              className="mt-3 w-full rounded-xl bg-black px-4 py-3 text-white"
            >
              Confirm
            </button>
          </div>
        )}
      </MapContainer>

      {mode === "add-shelter" && (
        <div className="absolute left-4 right-4 top-20 z-[1200] rounded-3xl bg-white p-4 shadow-xl">
          <p className="text-sm font-medium text-gray-500">
            Add Shelter Location
          </p>

          <h2 className="mt-1 text-xl font-bold text-gray-900">
            Drag the green marker
          </h2>

          <p className="mt-2 text-sm text-gray-600">
            Selected: {newShelterPosition[0].toFixed(6)},{" "}
            {newShelterPosition[1].toFixed(6)}
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => router.back()}
              className="rounded-xl border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-800"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={() => {
                localStorage.setItem(
                  "selectedShelterLocation",
                  JSON.stringify(newShelterPosition),
                );

                localStorage.setItem("reopenCreateShelterModal", "true");

                router.back();
              }}
              className="rounded-xl bg-black px-4 py-3 text-sm font-semibold text-white"
            >
              Confirm Location
            </button>
          </div>
        </div>
      )}

      {/* Bottom sheet */}
      {mode !== "select-building" && mode !== "add-shelter" && (
        <div
          className={`absolute bottom-0 left-0 right-0 z-[1000] rounded-t-3xl bg-white shadow-2xl ${
            isDragging ? "" : "transition-all duration-300"
          }`}
          style={{ top: `${sheetTop}%` }}
          onMouseDown={(e) => handleDragStart(e.clientY, e.target)}
          onMouseMove={(e) => handleDragMove(e.clientY)}
          onMouseUp={handleDragEnd}
          onMouseLeave={handleDragEnd}
          onTouchStart={(e) => handleDragStart(e.touches[0].clientY, e.target)}
          onTouchMove={(e) => handleDragMove(e.touches[0].clientY)}
          onTouchEnd={handleDragEnd}
        >
          <div className="px-4 pt-3">
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-gray-300" />
          </div>

          <div className="flex items-center justify-between px-5 pb-3">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{sheetTitle}</h2>
              {mode !== "emergency" && referenceLabel && (
                <p className="mt-1 text-sm text-gray-500">
                  Based on: {referenceLabel}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setActiveCategory(null);
                setSelectedPin(null);
                setReferencePoint(null);
                setReferenceLabel("");
                setSheetTop(SHEET_TOPS.collapsed);
              }}
              className="rounded-full bg-gray-100 px-3 py-2 text-sm font-medium text-gray-700"
            >
              ✕
            </button>
          </div>

          <div
            ref={sheetContentRef}
            className="h-[calc(100%-80px)] overflow-y-auto px-5"
            style={{
              paddingBottom: `calc(${bottomNavHeight}px + 1rem + env(safe-area-inset-bottom))`,
            }}
          >
            {mode === "emergency" ? (
              <EmergencySheetContent
                selectedPin={selectedPin}
                onResolveHazard={handleResolveHazard}
              />
            ) : activeCategory && referencePoint ? (
              <div className="space-y-4">
                {nearestResults.length === 0 ? (
                  <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-600">
                    No nearby {activeCategory}s found.
                  </div>
                ) : (
                  nearestResults.map((pin) => (
                    <div
                      key={pin.id}
                      className="flex cursor-pointer items-center gap-4 rounded-xl border border-gray-200 p-4 transition hover:bg-gray-50"
                      onClick={() => handlePinClick(pin)}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-gray-900">
                          {pin.name}
                        </p>
                        <p className="mt-1 truncate text-sm text-gray-500">
                          {pin.district} · {pin.distanceKm.toFixed(2)} km
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            ) : selectedPin ? (
              <PinDetailCard
                pin={selectedPin}
                onViewBlocks={() => setShowBlocksModal(true)}
              />
            ) : (
              <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-600">
                Select a category or tap a pin on the map.
              </div>
            )}
          </div>
        </div>
      )}

      {showAddShelterModal && (
        <AddShelterMapModal
          position={newShelterPosition}
          onClose={() => {
            setShowAddShelterModal(false);
            setNewShelterPosition(null);
          }}
          onCreated={async () => {
            setShowAddShelterModal(false);
            setNewShelterPosition(null);
            await fetchEmergencyMap();
          }}
        />
      )}

      {showBlocksModal && selectedPin?.type === "estate" && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/40 px-4">
          {/* overlay */}
          <div
            className="absolute inset-0"
            onClick={() => setShowBlocksModal(false)}
          />

          {/* modal */}
          <div className="relative z-[2001] w-full max-w-md rounded-3xl bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Building Blocks
                </p>

                <h2 className="mt-1 text-2xl font-bold text-gray-900">
                  {selectedPin.name}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setShowBlocksModal(false)}
                className="rounded-full bg-gray-100 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
              >
                ✕
              </button>
            </div>

            <div className="mt-5 max-h-[60vh] overflow-y-auto space-y-3">
              {selectedPin.blocks.map((block) => (
                <div
                  key={block.id}
                  className="rounded-2xl border border-gray-200 bg-white p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-base font-semibold text-gray-900">
                        {block.name}
                      </p>

                      <p className="mt-1 text-sm text-gray-500">
                        View reports and discussions for this block
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <Link
                      href={`/buildings/${selectedPin.buildingId}/blocks/${block.id}/issues`}
                      onClick={() => setShowBlocksModal(false)}
                      className="rounded-xl px-4 py-3 text-center text-sm font-semibold "
                    >
                      ⚠️
                    </Link>

                    <Link
                      href={`/buildings/${selectedPin.buildingId}/blocks/${block.id}/forum`}
                      onClick={() => setShowBlocksModal(false)}
                      className="rounded-xl border border-gray-300 px-4 py-3 text-center text-sm font-semibold hover:bg-gray-100"
                    >
                      🗫
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Chip({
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
      onClick={onClick}
      className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium shadow-sm transition ${
        active ? "bg-white text-black" : "bg-white/80 text-gray-600"
      }`}
    >
      {label}
    </button>
  );
}

function AddShelterMapModal({
  position,
  onClose,
  onCreated,
}: {
  position: LatLngTuple | null;
  onClose: () => void;
  onCreated: () => void;
}) {
  const [name, setName] = useState("");
  const [district, setDistrict] = useState("");
  const [capacity, setCapacity] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (!name.trim()) {
      toast.error("Please enter shelter name.");
      return;
    }

    if (!district.trim()) {
      toast.error("Please enter district.");
      return;
    }

    if (!capacity.trim() || Number(capacity) <= 0) {
      toast.error("Please enter valid capacity.");
      return;
    }

    if (!position) {
      toast.error("Please select shelter location on map.");
      return;
    }

    try {
      setIsSubmitting(true);

      await api.post("/shelters", {
        name: name.trim(),
        district: district.trim(),
        capacity: Number(capacity),
        latitude: position[0],
        longitude: position[1],
      });

      toast.success("Shelter created.");
      onCreated();
    } catch (error) {
      console.error(error);
      toast.error("Failed to create shelter.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-x-4 bottom-20 z-[3000] mx-auto max-w-lg rounded-3xl bg-white p-5 shadow-2xl">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-gray-500">Emergency Map</p>
            <h2 className="mt-1 text-2xl font-bold text-gray-900">
              Add Shelter
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Drag the green marker to set the shelter location.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-sm font-bold text-gray-700 hover:bg-gray-200"
          >
            ✕
          </button>
        </div>

        {position && (
          <div className="rounded-2xl bg-green-50 p-3 text-xs font-medium text-green-700">
            Location: {position[0].toFixed(6)}, {position[1].toFixed(6)}
          </div>
        )}

        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Shelter name"
          className="w-full rounded-2xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-black"
        />

        <input
          value={district}
          onChange={(event) => setDistrict(event.target.value)}
          placeholder="District"
          className="w-full rounded-2xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-black"
        />

        <input
          type="number"
          min={1}
          value={capacity}
          onChange={(event) => setCapacity(event.target.value)}
          placeholder="Capacity"
          className="w-full rounded-2xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-black"
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-2xl bg-black px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800 disabled:bg-gray-400"
        >
          {isSubmitting ? "Creating..." : "Create Shelter"}
        </button>
      </form>
    </div>
  );
}

function PinDetailCard({
  pin,
  onViewBlocks,
}: {
  pin: MapPin;
  onViewBlocks: () => void;
}) {
  return (
    <div className="space-y-4">
      <div>
        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700 capitalize">
          {pin.type}
        </span>

        <h2 className="mt-3 text-xl font-bold text-gray-900">{pin.name}</h2>
        <p className="mt-2 text-sm text-gray-600">{pin.description}</p>
      </div>

      <div className="space-y-2 rounded-2xl bg-gray-50 p-4">
        <InfoRow label="District" value={pin.district || "N/A"} />

        {pin.type === "shelter" && (
          <InfoRow
            label="Remaining Supplies"
            value={pin.remainingSupplies || "Unknown"}
          />
        )}

        {(pin.type === "estate" || pin.type === "hazard") && (
          <div>
            <InfoRow label="Risk Level" value={pin.riskLevel || "Unknown"} />

            {pin.blocks && pin.blocks.length > 0 && (
              <button
                type="button"
                onClick={onViewBlocks}
                className="mt-3 w-full rounded-xl border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-800 transition hover:bg-gray-100"
              >
                View All Blocks ({pin.blocks.length})
              </button>
            )}
          </div>
        )}
      </div>

      {pin.buildingId && (
        <div className="flex gap-3">
          <Link
            href={`/buildings/${pin.buildingId}/issues`}
            className="flex-1 rounded-xl border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-800 bg-black text-white"
          >
            Issue
          </Link>

          <Link
            href={`/buildings/${pin.buildingId}/forum`}
            className="flex-1 rounded-xl border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-800"
          >
            Forum
          </Link>
        </div>
      )}
    </div>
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
