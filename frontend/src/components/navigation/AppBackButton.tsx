"use client";

import { useRouter } from "next/navigation";

import { useNavigationStore } from "@/src/store/useNavigationStore";

export function AppBackButton({ href = "/" }: { href?: string }) {
  const router = useRouter();

  const popPath = useNavigationStore((state) => state.popPath);

  function handleBack() {
    const previous = popPath();

    if (previous) {
      router.push(previous);
      return;
    }

    router.push(href);
  }
  return (
    <button
      type="button"
      onClick={handleBack}
      className="inline-flex items-center gap-2 rounded-xl px-2 py-1 text-sm font-medium text-gray-600 transition hover:bg-gray-100 hover:text-black"
    >
      ← Back
    </button>
  );
}
