"use client";

import DemoKeywordPanel from "./DemoKeywordPanel";
import { usePathname } from "next/navigation";

const hiddenBannerPrefixes = [
  "/login",
  "/register",
  "/forgot-password",
  "/public",
  // "/map",
  // "report/select-building",
  // "/emergency/select-affected-building",
  // "/emergency/resources/add-shelter-location",
];

export default function DemoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const isDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE === "true";
  const pathname = usePathname();

  const shouldHideBanner = hiddenBannerPrefixes.some((prefix) =>
    pathname.startsWith(prefix),
  );

  if (!isDemoMode || shouldHideBanner) {
    return <>{children}</>;
  }

  return (
    <div className="grid min-h-screen grid-cols-10 bg-[#f8fafc]">
      <div className="col-span-7 min-w-0">{children}</div>
      <div className="col-span-3 min-w-[320px]">
        <DemoKeywordPanel />
      </div>
    </div>
  );
}
