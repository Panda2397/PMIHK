// src/components/emergency/EmergencyLayoutPadding.tsx

"use client";

import { useAppStateStore } from "@/src/store/useAppStateStore";

export function EmergencyLayoutPadding({
  children,
}: {
  children: React.ReactNode;
}) {
  const appMode = useAppStateStore((s) => s.appMode);

  return (
    <div className={appMode === "emergency" ? "pt-24" : ""}>{children}</div>
  );
}
