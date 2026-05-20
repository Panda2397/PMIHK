"use client";

import { useEffect } from "react";

import { initializeAuth } from "@/src/lib/initAuth";

export default function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    initializeAuth();
  }, []);

  return children;
}
