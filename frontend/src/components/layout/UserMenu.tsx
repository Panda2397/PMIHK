"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

type UserMenuProps = {
  fullName: string;
  onLogout: () => void;
};

export default function UserMenu({ fullName, onLogout }: UserMenuProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center rounded-full focus:outline-none"
      >
        <img
          src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&q=80&auto=format&fit=crop"
          alt="User avatar"
          className="h-10 w-10 rounded-full border border-gray-300 object-cover"
        />
      </button>

      {open && (
        <div className="absolute right-0 mt-3 w-52 rounded-2xl border border-gray-200 bg-white p-2 shadow-lg">
          <div className="border-b border-gray-100 px-3 py-3">
            <p className="text-sm font-semibold text-gray-900">{fullName}</p>
            <p className="text-xs text-gray-500">Signed in</p>
          </div>

          <div className="mt-2 flex flex-col">
            <Link
              href="/profile"
              onClick={() => setOpen(false)}
              className="rounded-xl px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
            >
              Profile
            </Link>

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onLogout();
              }}
              className="rounded-xl px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50"
            >
              Logout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
