"use client";

import dynamic from "next/dynamic";

const MapView = dynamic(() => import("@/src/components/map/MapView"), {
  ssr: false,
});

export default function AddShelterLocationPage() {
  return <MapView mode="add-shelter" />;
}
