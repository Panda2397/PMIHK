"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useEmergencyStore } from "@/src/store/useEmergencyStore";

const MapView = dynamic(() => import("@/src/components/map/MapView"), {
  ssr: false,
});

export default function MapPage() {
  const pathname = usePathname();
  const isEmergencyMode = useEmergencyStore((s) => s.isEmergencyMode);
  const [mapKey, setMapKey] = useState(0);

  useEffect(() => {
    setMapKey((prev) => prev + 1);
  }, [pathname, isEmergencyMode]);

  useEffect(() => {
    const handlePageShow = () => {
      setMapKey((prev) => prev + 1);
    };

    window.addEventListener("pageshow", handlePageShow);

    return () => {
      window.removeEventListener("pageshow", handlePageShow);
    };
  }, []);

  return <MapView key={mapKey} mode={isEmergencyMode ? "emergency" : "view"} />;
}
