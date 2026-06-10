"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAppStateStore } from "@/src/store/useAppStateStore";

export default function EmergencyActivationModal() {
  const { appMode, emergencyVersion, emergencyMessage } = useAppStateStore();

  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (appMode !== "emergency") {
      return;
    }

    const lastSeen = Number(
      localStorage.getItem("lastSeenEmergencyVersion") ?? "0",
    );

    if (emergencyVersion > lastSeen) {
      setOpen(true);
    }
  }, [appMode, emergencyVersion]);

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[9000] flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-lg rounded-3xl bg-white p-6">
        <div className="rounded-2xl bg-red-100 p-4">
          <p className="text-lg font-bold text-red-700">🚨 Emergency Alert</p>
        </div>

        <h2 className="mt-4 text-3xl font-extrabold text-gray-900">
          Emergency Mode Activated
        </h2>

        <p className="mt-3 text-lg leading-8 text-gray-600">
          {emergencyMessage}
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            onClick={() => {
              localStorage.setItem(
                "lastSeenEmergencyVersion",
                String(emergencyVersion),
              );

              setOpen(false);
            }}
            className="rounded-2xl bg-red-600 px-5 py-4 text-white font-bold"
          >
            Acknowledge
          </button>

          <Link href="/alerts">
            <button className="w-full rounded-2xl border border-gray-300 px-5 py-4 font-bold">
              View Alerts
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}
