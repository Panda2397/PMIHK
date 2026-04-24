"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/src/components/layout/Navbar";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const hideNavbar = pathname === "/map";

  return (
    <>
      {!hideNavbar && <Navbar />}
      {children}
    </>
  );
}
