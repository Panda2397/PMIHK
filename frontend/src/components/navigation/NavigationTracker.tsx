"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

import { useNavigationStore } from "@/src/store/useNavigationStore";

export function NavigationTracker() {
  const pathname = usePathname();

  const previousRef = useRef<string | null>(null);
  const pushPath = useNavigationStore((state) => state.pushPath);

  useEffect(() => {
    pushPath(pathname);
  }, [pathname]);

  return null;
}
