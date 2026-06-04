"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { EmergencyBanner } from "@/src/components/emergency/EmergencyBanner";
import { useAppStateStore } from "@/src/store/useAppStateStore";

const hiddenBannerPrefixes = [
  "/login",
  "/register",
  "/forgot-password",
  "/public",
  "/map",
  "/emergency/select-affected-building",
  "/emergency/resources/add-shelter-location",
];

export function EmergencyModeWatcher() {
  const pathname = usePathname();

  const appMode = useAppStateStore((s) => s.appMode);
  const emergencyMessage = useAppStateStore((s) => s.emergencyMessage);
  const fetchAppStatus = useAppStateStore((s) => s.fetchAppStatus);

  const hasModalOpen = document.querySelector("[data-modal='true']") !== null;

  const shouldHideBanner = hiddenBannerPrefixes.some((prefix) =>
    pathname.startsWith(prefix),
  );

  useEffect(() => {
    if (shouldHideBanner) return;

    fetchAppStatus();

    const intervalId = window.setInterval(fetchAppStatus, 5000);

    return () => window.clearInterval(intervalId);
  }, [fetchAppStatus, shouldHideBanner]);

  if (shouldHideBanner || appMode !== "emergency" || hasModalOpen) return null;

  return (
    <div className="fixed left-0 right-0 top-0 z-[1300] px-4 pt-4">
      <EmergencyBanner message={emergencyMessage} />
    </div>
  );
}
