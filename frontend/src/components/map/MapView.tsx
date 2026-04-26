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
import toast from "react-hot-toast";
import "leaflet/dist/leaflet.css";
import MapLegend from "@/src/components/map/MapLegend";
import { set } from "zod";
import Link from "next/dist/client/link";

type PinType = "shelter" | "estate" | "hospital" | "hazard";

type MapViewProps = {
  mode?: "view" | "select-building";
  onSelectBuilding?: (building: MapPin) => void;
};

type MapPin = {
  id: number;
  type: PinType;
  name: string;
  position: [number, number];
  description?: string;
  district?: string;
  riskLevel?: string;
  remainingSupplies?: string;

  buildingId?: number;
};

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

const mockPins: MapPin[] = [
  {
    id: 1,
    type: "shelter",
    name: "Tai Po Community Hall Shelter",
    position: [22.4478, 114.1685],
    description: "Temporary shelter for nearby residents.",
    district: "Tai Po",
    remainingSupplies: "Water: Medium, Food: Low",
  },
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
  {
    id: 5,
    type: "hospital",
    name: "Alice Ho Miu Ling Nethersole Hospital",
    position: [22.4586, 114.1743],
    description: "Nearby hospital and emergency support point.",
    district: "Tai Po",
  },
  {
    id: 6,
    type: "hazard",
    name: "Blocked Fire Exit Report",
    position: [22.4522, 114.1627],
    description: "Recent user-submitted fire safety issue.",
    district: "Tai Po",
    riskLevel: "Medium",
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
  const [selectedPin, setSelectedPin] = useState<MapPin | null>(null);
  const [activeCategory, setActiveCategory] = useState<PinType | null>(null);
  const SHEET_TOPS = {
    collapsed: 78,
    mid: 50,
    expanded: 18,
  };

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

  const center: LatLngTuple = [22.4507, 114.1648];

  const searchablePins = useMemo(() => {
    return mockPins.filter((pin) => {
      return (
        pin.name.toLowerCase().includes(search.toLowerCase()) ||
        (pin.district || "").toLowerCase().includes(search.toLowerCase())
      );
    });
  }, [search]);

  const nearestResults = useMemo(() => {
    if (!activeCategory || !referencePoint) return [];

    return mockPins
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

  function handlePinClick(pin: MapPin) {
    if (mode === "select-building") {
      if (pin.type !== "estate") {
        toast.error("Please select a building.");
        return;
      }
      onSelectBuilding?.(pin);
      return;
    }
    setSelectedPin(pin);
    setFlyToLocation(pin.position);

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

  const sheetTitle = activeCategory
    ? `Nearest ${activeCategory}s`
    : selectedPin
      ? selectedPin.name
      : "Nearby Information";

  return (
    <div className="fixed inset-0 h-[100dvh] overflow-hidden bg-white overscroll-none">
      {/* Top search bar */}
      {mode === "view" && (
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
          /* Category chips */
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

        {searchablePins.map((pin) => (
          <Marker
            key={pin.id}
            position={pin.position}
            icon={markerIcons[pin.type]}
            eventHandlers={{
              click: () => handlePinClick(pin),
            }}
          >
            {mode === "view" && (
              <Popup>
                <div className="min-w-[180px]">
                  <p className="font-semibold">{pin.name}</p>
                  <p className="mt-1 text-sm text-gray-600 capitalize">
                    {pin.type}
                  </p>
                </div>
              </Popup>
            )}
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

      {/* Bottom sheet */}

      {mode === "view" && (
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
              {referenceLabel && (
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
                setReferenceLabel("");
                setReferencePoint(null);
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
            {activeCategory && referencePoint ? (
              <div className="space-y-4">
                {nearestResults.length === 0 ? (
                  <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-600">
                    No nearby results found.
                  </div>
                ) : (
                  nearestResults.map((item) => (
                    <div
                      key={item.id}
                      className="w-full rounded-2xl border border-gray-200 bg-white p-4 text-left shadow-sm"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPin(item);
                          setFlyToLocation(item.position);
                        }}
                        className="block w-full text-left"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-base font-semibold text-gray-900">
                              {item.name}
                            </p>
                            <p className="mt-1 text-sm text-gray-500">
                              {item.district || "Unknown district"}
                            </p>
                          </div>

                          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
                            {item.distanceKm.toFixed(2)} km
                          </span>
                        </div>

                        {item.type === "shelter" && (
                          <p className="mt-3 text-sm text-gray-600">
                            Supplies: {item.remainingSupplies || "Unknown"}
                          </p>
                        )}

                        {item.type === "estate" && (
                          <p className="mt-3 text-sm text-gray-600">
                            Risk level: {item.riskLevel || "Unknown"}
                          </p>
                        )}
                      </button>
                      {item.buildingId && (
                        <div className="flex gap-3 mt-3">
                          <Link
                            href={`/buildings/${item.buildingId}/issues`}
                            className="flex-1 rounded-xl border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-800 bg-black text-white"
                          >
                            Issue
                          </Link>

                          <Link
                            href={`/buildings/${item.buildingId}/forum`}
                            className="flex-1 rounded-xl border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-800"
                          >
                            Forum
                          </Link>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            ) : selectedPin ? (
              <PinDetailCard pin={selectedPin} />
            ) : (
              <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-600">
                Select a category or tap a pin on the map.
              </div>
            )}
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

function PinDetailCard({ pin }: { pin: MapPin }) {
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
          <InfoRow label="Risk Level" value={pin.riskLevel || "Unknown"} />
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
