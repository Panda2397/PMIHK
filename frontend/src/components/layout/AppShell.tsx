"use client";

import { usePathname } from "next/navigation";
import { useAuthStore } from "@/src/store/useAuthStore";
import MobileBottomNav from "@/src/components/layout/MobileBottomNav";

export default function AppShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const token = useAuthStore((s) => s.token);

  const isPublicHomePage = pathname === "/" || pathname === "/login" || pathname === "/register" && !token;
  const hideBottomNav = isPublicHomePage;

  return (
    <>
      {children}
      {!hideBottomNav && <MobileBottomNav />}
    </>
  );
}