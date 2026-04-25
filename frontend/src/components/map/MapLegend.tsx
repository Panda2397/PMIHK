"use client";

import { useState } from "react";

export default function MapLegend() {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-2xl bg-white/95 shadow-lg backdrop-blur">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full px-4 py-3 text-left text-sm font-semibold text-gray-900"
      >
        Legend
      </button>

      {open && (
        <div className="space-y-2 px-4 pb-4">
          <LegendItem color="bg-blue-500" label="Estate" />
          <LegendItem color="bg-green-500" label="Shelter" />
          <LegendItem color="bg-red-500" label="Hospital" />
          <LegendItem color="bg-yellow-500" label="Hazard" />
        </div>
      )}
    </div>
  );
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className={`h-3 w-3 rounded-full ${color}`} />
      <span className="text-sm text-gray-700">{label}</span>
    </div>
  );
}
