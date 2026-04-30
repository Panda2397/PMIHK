"use client";

import dynamic from "next/dynamic";
import { useEmergencyStore } from "@/src/store/useEmergencyStore";

const MapView = dynamic(() => import("@/src/components/map/MapView"), {
  ssr: false,
});

export default function MapPage() {
  const isEmergencyMode = useEmergencyStore((s) => s.isEmergencyMode);

  if (isEmergencyMode) {
    return <MapView mode="emergency" />;
  }

  return <MapView />;
}
