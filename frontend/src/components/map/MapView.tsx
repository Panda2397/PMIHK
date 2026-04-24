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
import Link from "next/link";
import toast from "react-hot-toast";
import "leaflet/dist/leaflet.css";

type PinType = "shelter" | "estate" | "hospital" | "hazard";

type MapPin = {
  id: number;
  type: PinType;
  name: string;
  position: [number, number];
  description?: string;
  district?: string;
  riskLevel?: string;
  remainingSupplies?: string;
};

delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })
  ._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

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
  },
  {
    id: 3,
    type: "hospital",
    name: "Alice Ho Miu Ling Nethersole Hospital",
    position: [22.4586, 114.1743],
    description: "Nearby hospital and emergency support point.",
    district: "Tai Po",
  },
  {
    id: 4,
    type: "hazard",
    name: "Blocked Fire Exit Report",
    position: [22.4522, 114.1627],
    description: "Recent user-submitted fire safety issue.",
    district: "Tai Po",
    riskLevel: "Medium",
  },
];

type LatLngTuple = [number, number];

function MapResizeFix() {
  const map = useMap();

  useEffect(() => {
    const run = () => {
      setTimeout(() => {
        map.invalidateSize();
      }, 100);
    };

    run();

    window.addEventListener("resize", run);
    return () => {
      window.removeEventListener("resize", run);
    };
  }, [map]);

  return null;
}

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

export default function MapView() {
  const [selectedPin, setSelectedPin] = useState<MapPin | null>(null);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({
    estate: true,
    shelter: true,
    hospital: false,
    hazard: false,
  });
  const [userLocation, setUserLocation] = useState<LatLngTuple | null>(null);
  const [showUserLocation, setShowUserLocation] = useState(false);
  const [flyToLocation, setFlyToLocation] = useState<LatLngTuple | null>(null);
  const [showNearestMenu, setShowNearestMenu] = useState(false);
  const nearestMenuRef = useRef<HTMLDivElement | null>(null);

  const center: LatLngTuple = [22.4507, 114.1648];

  useEffect(() => {
    console.log("MapView mounted");

    const containers = document.querySelectorAll(".leaflet-container");
    console.log("leaflet containers:", containers.length);

    containers.forEach((el, index) => {
      console.log(`container ${index + 1}:`, el);
    });
  }, []);

  const filteredPins = useMemo(() => {
    return mockPins.filter((pin) => {
      const matchesFilter =
        (pin.type === "estate" && filters.estate) ||
        (pin.type === "shelter" && filters.shelter) ||
        (pin.type === "hospital" && filters.hospital) ||
        (pin.type === "hazard" && filters.hazard);

      const matchesSearch =
        pin.name.toLowerCase().includes(search.toLowerCase()) ||
        (pin.district || "").toLowerCase().includes(search.toLowerCase());

      return matchesFilter && matchesSearch;
    });
  }, [filters, search]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        nearestMenuRef.current &&
        !nearestMenuRef.current.contains(event.target as Node)
      ) {
        setShowNearestMenu(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  function toggleFilter(key: keyof typeof filters) {
    setFilters((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  }

  function handleToggleCurrentLocation() {
    if (showUserLocation) {
      setShowUserLocation(false);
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

  function handleFindNearest(targetType: PinType) {
    if (!userLocation) {
      toast.error("Please enable your location first.");
      return;
    }

    const candidates = mockPins.filter((pin) => pin.type === targetType);

    if (candidates.length === 0) {
      toast.error("No matching locations found.");
      return;
    }

    let nearest = candidates[0];
    let minDistance = haversineDistance(userLocation, nearest.position);

    for (const pin of candidates.slice(1)) {
      const d = haversineDistance(userLocation, pin.position);
      if (d < minDistance) {
        minDistance = d;
        nearest = pin;
      }
    }

    setSelectedPin(nearest);
    setFlyToLocation(nearest.position);
    setShowNearestMenu(false);
    toast.success(`Showing nearest ${targetType}.`);
  }

  return (
    <div className="fixed inset-0 h-[100dvh] overflow-hidden bg-white">
      {/* Top search bar */}
      <div className="absolute left-4 right-4 top-4 z-[1000]">
        <div className="flex items-center gap-3 rounded-full bg-white px-4 py-3 shadow-lg">
          <div className="text-lg">🔍</div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search estates, shelters, districts..."
            className="w-full bg-transparent text-sm outline-none"
          />

          <button className="rounded-full hover:bg-gray-100 p-1">
            <img
              src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80&auto=format&fit=crop"
              alt="User avatar"
              className="h-8 w-8 rounded-full object-cover"
            />
          </button>
        </div>
      </div>

      {/* Category chips */}
      <div className="absolute left-4 right-4 top-20 mt-3 z-[1000] overflow-x-auto">
        <div className="flex gap-2 pb-1">
          <Chip
            label="Estates"
            active={filters.estate}
            onClick={() => toggleFilter("estate")}
          />
          <Chip
            label="Shelters"
            active={filters.shelter}
            onClick={() => toggleFilter("shelter")}
          />
          <Chip
            label="Hospitals"
            active={filters.hospital}
            onClick={() => toggleFilter("hospital")}
          />
          <Chip
            label="Hazards"
            active={filters.hazard}
            onClick={() => toggleFilter("hazard")}
          />
        </div>
      </div>

      {/* Right-side floating controls */}
      <div className="absolute right-4 top-36 z-[1000] flex flex-col gap-3">
        <button
          onClick={handleToggleCurrentLocation}
          className="rounded-full bg-white px-4 py-3 text-sm font-medium text-gray-700 shadow-lg hover:bg-gray-50"
        >
          {showUserLocation ? "Hide" : "Locate"}
        </button>

        <div className="relative" ref={nearestMenuRef}>
          <button
            onClick={() => setShowNearestMenu((prev) => !prev)}
            className="rounded-full bg-white px-4 py-3 text-sm font-medium text-gray-700 shadow-lg hover:bg-gray-50"
          >
            Nearest
          </button>

          {showNearestMenu && (
            <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-white p-2 shadow-xl">
              <button
                onClick={() => handleFindNearest("estate")}
                className="block w-full rounded-xl px-3 py-2 text-left text-sm hover:bg-gray-100"
              >
                Nearest Estate
              </button>
              <button
                onClick={() => handleFindNearest("shelter")}
                className="block w-full rounded-xl px-3 py-2 text-left text-sm hover:bg-gray-100"
              >
                Nearest Shelter
              </button>
              <button
                onClick={() => handleFindNearest("hospital")}
                className="block w-full rounded-xl px-3 py-2 text-left text-sm hover:bg-gray-100"
              >
                Nearest Hospital
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Bottom detail sheet */}
      {selectedPin && (
        <div className="absolute bottom-20 left-4 right-4 z-[1000] rounded-3xl bg-white p-4 shadow-2xl">
          <div className="mb-3 flex justify-center">
            <div className="h-1.5 w-10 rounded-full bg-gray-300" />
          </div>

          <PinDetailCard pin={selectedPin} />
        </div>
      )}

      {/* Bottom nav */}
      <div className="absolute bottom-0 left-0 right-0 z-[1000] border-t border-gray-200 bg-white px-4 py-3">
        <div className="flex items-center justify-around">
          <BottomNavItem label="Explore" active={false} href="/" />
          <BottomNavItem label="Map" active={true} href="/map" />
          <BottomNavItem label="Report" active={false} href="/reports/new" />
        </div>
      </div>

      <MapContainer
        center={center}
        zoom={14}
        scrollWheelZoom
        className="h-full w-full"
      >
        <MapController flyToLocation={flyToLocation} />
        <MapResizeFix />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {filteredPins.map((pin) => (
          <Marker
            key={pin.id}
            position={pin.position}
            eventHandlers={{
              click: () => setSelectedPin(pin),
            }}
          >
            <Popup>
              <div className="min-w-[180px]">
                <p className="font-semibold">{pin.name}</p>
                <p className="mt-1 text-sm text-gray-600 capitalize">
                  {pin.type}
                </p>
              </div>
            </Popup>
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
      </MapContainer>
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

      <div className="flex gap-3">
        <button className="flex-1 rounded-xl bg-black px-4 py-3 text-sm font-semibold text-white hover:bg-gray-800">
          Issue
        </button>

        <button className="flex-1 rounded-xl border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-800 hover:bg-gray-100">
          Forum
        </button>
      </div>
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

function BottomNavItem({
  label,
  active,
  href,
}: {
  label: string;
  active: boolean;
  href: string;
}) {
  return (
    <Link
      href={href}
      className={`flex flex-col items-center gap-1 text-xs font-medium ${
        active ? "text-black" : "text-gray-500"
      }`}
    >
      <div
        className={`h-10 w-10 rounded-full flex items-center justify-center ${
          active ? "bg-blue-100 text-blue-700" : "bg-gray-100"
        }`}
      >
        •
      </div>
      <span>{label}</span>
    </Link>
  );
}
