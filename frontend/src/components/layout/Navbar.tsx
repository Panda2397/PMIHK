"use client";

import Link from "next/link";
import { useAppStore } from "@/src/store/useAppStore";
import { useUserStore } from "../../store/useUserStore";
import UserMenu from "@/src/components/layout/UserMenu";
import { useAuthStore } from "../../store/useAuthStore";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const router = useRouter();
  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const fontSize = useAppStore((s) => s.fontSize);
  const setFontSize = useAppStore((s) => s.setFontSize);
  const user = useUserStore((s) => s.user);
  const clearUser = useUserStore((s) => s.clearUser);
  const logout = useAuthStore((s) => s.logout);

  function handleLogout() {
    logout();
    clearUser();
    router.push("/");
  }

  return (
    <header className="w-full border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        {/* Left: Logo */}
        <Link href="/" className="text-2xl font-bold tracking-tight text-black">
          VSFire
        </Link>

        {/* Middle: Nav links */}
        <nav className="hidden items-center gap-8 md:flex">
          <Link
            href="/"
            className="text-sm font-medium text-gray-700 hover:text-black"
          >
            Home
          </Link>
          <Link
            href="/map"
            className="text-sm font-medium text-gray-700 hover:text-black"
          >
            Map
          </Link>
          <Link
            href="/buildings"
            className="text-sm font-medium text-gray-700 hover:text-black"
          >
            Buildings
          </Link>
          <Link
            href="/reports/new"
            className="text-sm font-medium text-gray-700 hover:text-black"
          >
            Report
          </Link>
          <Link
            href="/emergency"
            className="text-sm font-medium text-gray-700 hover:text-black"
          >
            Emergency
          </Link>
        </nav>

        {/* Right: Settings + Auth */}
        <div className="flex items-center gap-3">
          {/* Language */}
          <select
            value={language}
            onChange={(e) =>
              setLanguage(e.target.value as "en" | "zh-TW" | "zh-CN")
            }
            className="rounded-full border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 outline-none focus:border-black"
          >
            <option value="en">ENG</option>
            <option value="zh-TW">繁體</option>
            <option value="zh-CN">简体</option>
          </select>

          {/* Font size */}
          <div className="hidden items-center rounded-full border border-gray-300 p-1 sm:flex">
            <button
              onClick={() => setFontSize("medium")}
              className={`rounded-full px-3 py-1 text-sm font-medium transition ${
                fontSize === "medium"
                  ? "bg-black text-white"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              A
            </button>
            <button
              onClick={() => setFontSize("large")}
              className={`rounded-full px-3 py-1 text-sm font-medium transition ${
                fontSize === "large"
                  ? "bg-black text-white"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              A+
            </button>
          </div>

          {/* Auth buttons */}

          {user ? (
            <UserMenu fullName={user.fullName} onLogout={handleLogout} />
          ) : (
            <>
              <Link href="/register">
                <button className="rounded-full bg-black px-5 py-2 text-sm font-semibold text-white hover:bg-gray-800">
                  Register
                </button>
              </Link>

              <Link href="/login">
                <button className="rounded-full border border-black px-5 py-2 text-sm font-semibold text-black hover:bg-gray-100">
                  Login
                </button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
