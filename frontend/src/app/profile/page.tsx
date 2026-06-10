"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/src/lib/api";
import { useAuthStore } from "@/src/store/useAuthStore";
import { useRouter } from "next/navigation";

type ProfileData = {
  user: {
    id: number;
    fullName: string;
    email: string;
    phone: string | null;
    role: string;
    isVerified: boolean;
  };
  stats: {
    reports: number;
    unsolvedReports: number;
    forumPosts: number;
    forumReplies: number;
    shelterOffers: number;
  };
};

export default function ProfilePage() {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const logout = useAuthStore((s) => s.logout);

  function handleLogout() {
    logout();

    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");

    sessionStorage.clear();

    router.replace("/login");
  }

  async function fetchProfile() {
    try {
      setIsLoading(true);

      const response = await api.get("/me/profile");

      setProfile(response.data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load profile.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchProfile();
  }, []);

  async function handleTestNotification() {
    try {
      await api.post("/notifications/test");

      toast.success("Test notification sent.");
    } catch (error) {
      console.error(error);
      toast.error("Failed to send test notification.");
    }
  }

  if (isLoading) {
    return (
      <main className="min-h-screen bg-[#f8fafc] px-4 pb-32 pt-5 text-black">
        <div className="mx-auto max-w-5xl rounded-3xl border border-gray-200 bg-white p-5 text-sm text-gray-500 shadow-sm">
          Loading profile...
        </div>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="min-h-screen bg-[#f8fafc] px-4 pb-32 pt-5 text-black">
        <div className="mx-auto max-w-5xl rounded-3xl border border-gray-200 bg-white p-5 text-sm text-gray-500 shadow-sm">
          Profile not available.
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8fafc] px-4 pb-32 pt-5 text-black">
      <div className="mx-auto max-w-5xl space-y-4">
        <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gray-200 text-2xl font-bold text-gray-700">
              {profile.user.fullName.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-3xl font-bold text-gray-900">
                  {profile.user.fullName}
                </h1>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    profile.user.isVerified
                      ? "bg-green-100 text-green-700"
                      : "bg-yellow-100 text-yellow-700"
                  }`}
                >
                  {profile.user.isVerified ? "Verified" : "Not Verified"}
                </span>
              </div>

              <p className="mt-2 text-sm text-gray-500">{profile.user.email}</p>

              <p className="mt-1 text-sm capitalize text-gray-500">
                Role: {profile.user.role}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                handleLogout();

                router.replace("/login");
              }}
              className="rounded-2xl border border-red-200 bg-red-50 px-4 py-4 text-left transition hover:bg-red-100"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-red-700">
                  ↩
                </div>

                <div>
                  <p className="text-sm font-semibold text-red-900">Logout</p>

                  <p className="text-xs text-red-700">
                    Sign out from this device
                  </p>
                </div>
              </div>
            </button>
          </div>

          {!profile.user.isVerified && (
            <Link
              href="/verify"
              className="mt-5 block rounded-2xl border border-yellow-200 bg-yellow-50 px-4 py-4 transition hover:bg-yellow-100"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-yellow-700">
                  ✓
                </div>

                <div>
                  <p className="text-sm font-semibold text-yellow-900">
                    Verify User
                  </p>
                  <p className="text-xs text-yellow-700">
                    Verify your identity to increase report trust.
                  </p>
                </div>
              </div>
            </Link>
          )}
        </section>

        <section className="grid gap-3 sm:grid-cols-5">
          <StatCard label="Reports" value={profile.stats.reports} />
          <StatCard label="Unsolved" value={profile.stats.unsolvedReports} />
          <StatCard label="Forum Posts" value={profile.stats.forumPosts} />
          <StatCard label="Replies" value={profile.stats.forumReplies} />
          <StatCard label="Offers" value={profile.stats.shelterOffers} />
        </section>

        <section className="grid gap-3 sm:grid-cols-2">
          <ActionCard
            href="/reports"
            icon="⚠️"
            title="My Reports"
            description="View submitted issue and emergency reports"
          />

          <ActionCard
            href="/emergency/resources/dashboard"
            icon="📦"
            title="Supply Dashboard"
            description="Track your offers and shelter requests"
          />

          <ActionCard
            href="/alerts"
            icon="🚨"
            title="Alert Center"
            description="View emergency and community alerts"
          />

          <ActionCard
            href="/emergency/status"
            icon="🏠"
            title="Safety Status"
            description="Report or update room safety status"
          />
        </section>

        <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900">Personal Info</h2>

          <div className="mt-5 space-y-3 rounded-3xl bg-gray-50 p-5">
            <InfoRow label="Full name" value={profile.user.fullName} />
            <InfoRow label="Email" value={profile.user.email} />
            <InfoRow label="Phone" value={profile.user.phone ?? "N/A"} />
            <InfoRow label="Role" value={profile.user.role} />
            <InfoRow
              label="Verification"
              value={profile.user.isVerified ? "Verified" : "Not verified"}
            />
          </div>
        </section>
      </div>
    </main>
  );
}

function ActionCard({
  href,
  icon,
  title,
  description,
}: {
  href: string;
  icon: string;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="rounded-2xl border border-gray-200 bg-white px-4 py-4 transition hover:bg-gray-50"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100">
          {icon}
        </div>

        <div>
          <p className="text-sm font-semibold text-gray-900">{title}</p>
          <p className="text-xs text-gray-500">{description}</p>
        </div>
      </div>
    </Link>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-3xl border border-gray-200 bg-white p-4 shadow-sm">
      <p className="text-xs font-medium text-gray-500">{label}</p>
      <p className="mt-2 text-2xl font-bold text-gray-900">{value}</p>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="text-sm font-medium text-gray-500">{label}</span>
      <span className="text-right text-sm font-semibold text-gray-900">
        {value}
      </span>
    </div>
  );
}
