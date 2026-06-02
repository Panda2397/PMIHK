"use client";

import { useEffect } from "react";
import { EmergencyBanner } from "@/src/components/emergency/EmergencyBanner";
import { useAppStateStore } from "@/src/store/useAppStateStore";

export function EmergencyModeWatcher() {
  const appMode = useAppStateStore((s) => s.appMode);
  const emergencyMessage = useAppStateStore((s) => s.emergencyMessage);
  const fetchAppStatus = useAppStateStore((s) => s.fetchAppStatus);

  useEffect(() => {
    fetchAppStatus();

    const intervalId = window.setInterval(() => {
      fetchAppStatus();
    }, 10000);

    return () => window.clearInterval(intervalId);
  }, [fetchAppStatus]);

  if (appMode !== "emergency") return null;

  return (
    <div className="px-4 pt-4">
      <EmergencyBanner message={emergencyMessage} />
    </div>
  );
}
