"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { label: "Home", href: "/home" },
  { label: "Map", href: "/map" },
  { label: "Education", href: "/learn" },
  { label: "Report", href: "/reports" },

  { label: "Alerts", href: "/alerts" },
  { label: "Profile", href: "/profile" },
];

export default function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      id="mobile-bottom-nav"
      className="fixed bottom-0 left-0 z-[1100] border-t border-gray-200 bg-white px-4 py-2 pb-[max(0.1rem,env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgba(0,0,0,0.06)]"
      style={{
        right: 1 === 1 ? "30%" : "0",
      }}
    >
      <div className="grid grid-cols-6 gap-2">
        {navItems.map((item) => {
          const active = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-col items-center justify-center gap-1 rounded-2xl py-2 text-xs font-medium transition-colors"
            >
              <div
                className={`flex h-5 w-5 items-center justify-center rounded-full transition ${
                  active ? "bg-black text-white" : "bg-gray-100 text-gray-500"
                }`}
              >
                •
              </div>
              <span
                className={
                  active ? "text-black text-xl" : "text-gray-500 text-xl"
                }
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
