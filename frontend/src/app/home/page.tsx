"use client";

import Link from "next/link";
import { useUserStore } from "@/src/store/useUserStore";
import { useEmergencyStore } from "@/src/store/useEmergencyStore";
import toast from "react-hot-toast";
import { useAppStateStore } from "@/src/store/useAppStateStore";
import { useEffect, useState } from "react";
import { api } from "@/src/lib/api";
export default function HomeDashboardPage() {
  const user = useUserStore((s) => s.user);

  const { appMode, emergencyMessage, setEmergencyMessage, fetchAppStatus } =
    useAppStateStore();

  useEffect(() => {
    fetchAppStatus();
  }, [fetchAppStatus]);

  const userName = user ? user.fullName : "Resident";
  const role = user ? user.role : undefined;
  const [isUpdatingMode, setIsUpdatingMode] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  async function handleToggleEmergencyMode() {
    const nextMode = appMode === "emergency" ? "normal" : "emergency";

    try {
      setIsUpdatingMode(true);

      await api.put("/app-status", {
        mode: nextMode,
        message:
          nextMode === "emergency"
            ? emergencyMessage || "Emergency mode activated."
            : null,
      });

      await fetchAppStatus();
    } catch (error) {
      console.error(error);
    } finally {
      setIsUpdatingMode(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f8fafc] px-4 pb-24 pt-5 text-black">
      <div className="mx-auto max-w-md space-y-5">
        <section className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500">Welcome back</p>
            <h1 className="mt-1 text-2xl font-bold text-gray-900">
              Hi, {userName}
            </h1>
            <p className="mt-1 text-sm text-gray-500 capitalize">
              Role: {role ?? "user"}
            </p>
          </div>

          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-black text-lg font-semibold text-white">
            {userName.charAt(0)}
          </div>
        </section>

        <section className="rounded-3xl bg-black p-5 text-white shadow-lg">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-block rounded-full bg-red-500/20 px-3 py-1 text-xs font-medium text-red-200">
                Emergency Status
              </span>
              <h2 className="mt-3 text-xl font-bold">
                No active emergency nearby
              </h2>
              <p className="mt-2 text-sm leading-6 text-white/80">
                You can still check nearby shelters, building risks, and submit
                hazard reports if you observe any safety issue.
              </p>
            </div>
          </div>

          <div className="mt-4 flex gap-3">
            <Link href="/map" className="flex-1">
              <button className="w-full rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-black">
                Open Map
              </button>
            </Link>

            <Link href="/alerts" className="flex-1">
              <button className="w-full rounded-2xl border border-white/20 px-4 py-3 text-sm font-semibold text-white">
                View Alerts
              </button>
            </Link>
          </div>
        </section>

        <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">System Mode</p>

              <h2 className="mt-1 text-2xl font-bold text-gray-900">
                {appMode === "emergency"
                  ? "Emergency Mode Active"
                  : "Normal Mode"}
              </h2>

              <p className="mt-2 text-sm leading-6 text-gray-600">
                Toggle emergency mode globally for all users.
              </p>
            </div>

            <button
              type="button"
              onClick={handleToggleEmergencyMode}
              disabled={isUpdatingMode}
              className={`rounded-2xl px-5 py-3 text-sm font-semibold text-white transition disabled:bg-gray-400 ${
                appMode === "emergency"
                  ? "bg-gray-900 hover:bg-gray-800"
                  : "bg-red-600 hover:bg-red-700"
              }`}
            >
              {isUpdatingMode
                ? "Updating..."
                : appMode === "emergency"
                  ? "Exit Emergency Mode"
                  : "Enter Emergency Mode"}
            </button>
          </div>

          {appMode !== "emergency" && (
            <div className="mt-4">
              <label className="mb-2 block text-sm font-semibold text-gray-800">
                Emergency Message
              </label>

              <textarea
                value={statusMessage}
                onChange={(event) => setStatusMessage(event.target.value)}
                rows={3}
                placeholder="e.g. Fire incident reported near Tai Po Estate."
                className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-black"
              />
            </div>
          )}
        </section>

        <section>
          <p className="mb-3 text-sm font-semibold text-gray-500">
            Quick Actions
          </p>

          <div className="grid grid-cols-2 gap-3">
            <QuickActionCard
              title="Report Issue"
              description="Submit a fire or safety hazard with photo and location."
              href="/reports/new"
            />
            <QuickActionCard
              title="Nearby Estates"
              description="Check building risk and community reports near you."
              href="/map"
            />
            <QuickActionCard
              title="Safety Guide"
              description="View checklists and quick emergency guidance."
              href="/learn"
            />
            <QuickActionCard
              title="Forum"
              description="See community discussions and follow-up cases."
              href="/forum"
            />
            <QuickActionCard
              title="Subsidy Checker"
              description="Check your eligibility for government assistance programs."
              href="/recovery/subsidy-checker"
            />

            <QuickActionCard
              title="Mental Health Aids"
              description="Access support and resources for mental health and well-being."
              href="/recovery/mental-health-support"
            />

            <QuickActionCard
              title="Emergency Dashboard"
              description="Access real-time emergency information and updates."
              href="/emergency"
            />
          </div>
        </section>

        <section>
          <p className="mb-3 text-sm font-semibold text-gray-500">
            Nearby Summary
          </p>

          <div className="grid grid-cols-2 gap-3">
            <StatusCard
              title="Nearby Risk"
              value="High"
              subtitle="Tai Po Estate"
              tone="danger"
            />
            <StatusCard
              title="Shelter Status"
              value="Open"
              subtitle="2 available nearby"
              tone="normal"
            />
            <StatusCard
              title="Recent Reports"
              value="12"
              subtitle="Last 24 hours"
              tone="normal"
            />
            <StatusCard
              title="Resources"
              value="Low"
              subtitle="1 shelter low stock"
              tone="warning"
            />
          </div>
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-semibold text-gray-500">
              Recent Updates
            </p>
            <Link
              href="/alerts"
              className="text-sm font-medium text-gray-700 underline"
            >
              See all
            </Link>
          </div>

          <div className="space-y-3">
            <UpdateCard
              title="Blocked fire exit reported"
              meta="Tai Po Estate Block A · 10 mins ago"
              tag="Hazard"
            />
            <UpdateCard
              title="Shelter availability updated"
              meta="Tai Po Community Hall · 25 mins ago"
              tag="Shelter"
            />
            <UpdateCard
              title="Community discussion active"
              meta="Fu Heng Estate · 1 hour ago"
              tag="Forum"
            />
          </div>
        </section>

        <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-semibold text-gray-500">
            Prevention & Awareness
          </p>
          <h2 className="mt-2 text-lg font-bold text-gray-900">
            Complete today’s quick safety check
          </h2>
          <p className="mt-2 text-sm leading-6 text-gray-600">
            Learn basic fire safety, review escape route guidance, and answer
            simple checklist questions to identify hazards early.
          </p>

          <div className="mt-4 flex gap-3">
            <Link href="/learn" className="flex-1">
              <button className="w-full rounded-2xl bg-black px-4 py-3 text-sm font-semibold text-white">
                Start Checklist
              </button>
            </Link>

            <Link href="/learn" className="flex-1">
              <button className="w-full rounded-2xl border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-800">
                View Guide
              </button>
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

function QuickActionCard({
  title,
  description,
  href,
}: {
  title: string;
  description: string;
  href: string;
}) {
  return (
    <Link href={href}>
      <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition hover:border-gray-300 hover:bg-gray-50">
        <h3 className="text-base font-semibold text-gray-900">{title}</h3>
        <p className="mt-2 text-sm leading-5 text-gray-600">{description}</p>
      </div>
    </Link>
  );
}

function StatusCard({
  title,
  value,
  subtitle,
  tone,
}: {
  title: string;
  value: string;
  subtitle: string;
  tone: "normal" | "warning" | "danger";
}) {
  const toneClass =
    tone === "danger"
      ? "bg-red-50 text-red-700"
      : tone === "warning"
        ? "bg-yellow-50 text-yellow-700"
        : "bg-gray-50 text-gray-900";

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <div
        className={`mt-3 inline-flex rounded-full px-3 py-1 text-sm font-semibold ${toneClass}`}
      >
        {value}
      </div>
      <p className="mt-3 text-sm text-gray-600">{subtitle}</p>
    </div>
  );
}

function UpdateCard({
  title,
  meta,
  tag,
}: {
  title: string;
  meta: string;
  tag: string;
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
          <p className="mt-2 text-sm text-gray-600">{meta}</p>
        </div>

        <span className="shrink-0 rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
          {tag}
        </span>
      </div>
    </div>
  );
}
