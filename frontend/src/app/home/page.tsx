"use client";

import Link from "next/link";
import { useUserStore } from "@/src/store/useUserStore";
import { useAppStateStore } from "@/src/store/useAppStateStore";
import { useEffect, useState } from "react";
import { api } from "@/src/lib/api";

export default function HomeDashboardPage() {
  const user = useUserStore((s) => s.user);

  const { appMode, emergencyMessage, setEmergencyMessage, fetchAppStatus } =
    useAppStateStore();

  const [isUpdatingMode, setIsUpdatingMode] = useState(false);

  useEffect(() => {
    fetchAppStatus();
  }, [fetchAppStatus]);

  const userName = user ? user.fullName : "Resident";
  const role = user ? user.role : "user";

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
    <main className="min-h-screen bg-[#f8fafc] px-4 pb-28 pt-4 text-black">
      <div className="mx-auto max-w-3xl space-y-4">
        <section className="flex items-center justify-between">
          <div>
            <p className="text-lg font-semibold text-gray-500">Welcome back</p>
            <h1 className="mt-1 text-5xl font-extrabold tracking-tight text-gray-900">
              Hi, {userName}
            </h1>
            <p className="mt-1 text-lg text-gray-500 capitalize">
              Role: {role}
            </p>
          </div>

          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-black text-2xl font-bold text-white">
            {userName.charAt(0)}
          </div>
        </section>

        <section className="rounded-[2rem] bg-black p-6 text-white shadow-xl">
          <span className="inline-block rounded-full bg-red-500/20 px-4 py-1 text-sm font-bold text-red-200">
            Emergency Status
          </span>

          <h2 className="mt-4 text-4xl font-extrabold leading-tight">
            {appMode === "emergency"
              ? "Emergency Mode Active"
              : "No Active Emergency Nearby"}
          </h2>

          <p className="mt-3 text-lg leading-8 text-white/80">
            {appMode === "emergency"
              ? emergencyMessage || "Emergency mode is currently active."
              : "You can still check nearby shelters, building risks, and submit hazard reports if you observe any safety issue."}
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <Link href="/map">
              <button className="w-full rounded-2xl bg-white px-5 py-4 text-lg font-bold text-black">
                Open Map
              </button>
            </Link>

            <Link href="/alerts">
              <button className="w-full rounded-2xl border border-white/20 px-5 py-4 text-lg font-bold text-white">
                View Alerts
              </button>
            </Link>
          </div>
        </section>

        <section className="rounded-[2rem] border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-base font-semibold text-gray-500">
                System Mode
              </p>

              <h2 className="mt-1 text-3xl font-extrabold text-gray-900">
                {appMode === "emergency" ? "Emergency Mode" : "Normal Mode"}
              </h2>

              <p className="mt-2 text-base leading-7 text-gray-600">
                Toggle emergency mode globally for all users.
              </p>
            </div>

            <button
              type="button"
              onClick={handleToggleEmergencyMode}
              disabled={isUpdatingMode}
              className={`shrink-0 rounded-3xl px-6 py-4 text-base font-extrabold text-white transition disabled:bg-gray-400 ${
                appMode === "emergency"
                  ? "bg-gray-900 hover:bg-gray-800"
                  : "bg-red-600 hover:bg-red-700"
              }`}
            >
              {isUpdatingMode
                ? "Updating..."
                : appMode === "emergency"
                  ? "Exit Emergency"
                  : "Enter Emergency"}
            </button>
          </div>

          {appMode !== "emergency" && (
            <div className="mt-4">
              <label className="mb-2 block text-base font-bold text-gray-800">
                Emergency Message
              </label>

              <textarea
                value={emergencyMessage ?? ""}
                onChange={(event) => setEmergencyMessage(event.target.value)}
                rows={2}
                placeholder="e.g. Fire incident reported near Tai Po Estate."
                defaultValue={"Fire incident reported near Tai Yuen Estate."}
                className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-base outline-none focus:border-black"
              />
            </div>
          )}
        </section>

        <section>
          <p className="mb-3 text-lg font-extrabold text-gray-700">
            Quick Actions
          </p>

          <div className="grid grid-cols-2 gap-3">
            <QuickActionCard
              title="Report Issue"
              description="Submit a safety hazard with photo."
              href="/reports/select-building"
            />
            <QuickActionCard
              title="Nearby Estates"
              description="Check building risk and community reports."
              href="/map"
            />
            <QuickActionCard
              title="Safety Guide"
              description="View checklists and emergency guidance."
              href="/learn"
            />
            <QuickActionCard
              title="Forum"
              description="Community discussion and follow-up cases."
              href="/forum"
            />
            <QuickActionCard
              title="Subsidy Checker"
              description="Check government assistance eligibility."
              href="/recovery/subsidy-checker"
            />
            <QuickActionCard
              title="Mental Health Aids"
              description="Access support and recovery resources."
              href="/recovery/mental-health-support"
            />
            <QuickActionCard
              title="Emergency Dashboard"
              description="Real-time emergency information and updates."
              href="/emergency"
            />
            <QuickActionCard
              title="Safety Status"
              description="Report room-level resident safety status."
              href="/emergency/status"
            />
          </div>
        </section>

        <section className="grid grid-cols-4 gap-3">
          <StatusCard
            title="Risk"
            value="High"
            subtitle="Tai Po"
            tone="danger"
          />
          <StatusCard
            title="Shelter"
            value="Open"
            subtitle="2 nearby"
            tone="normal"
          />
          <StatusCard
            title="Reports"
            value="12"
            subtitle="24 hrs"
            tone="normal"
          />
          <StatusCard
            title="Stock"
            value="Low"
            subtitle="1 shelter"
            tone="warning"
          />
        </section>

        <section className="rounded-[2rem] border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-extrabold text-gray-900">
              Recent Updates
            </h2>

            <Link href="/alerts" className="text-base font-bold text-gray-700">
              See all
            </Link>
          </div>

          <div className="mt-4 space-y-3">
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

        <section className="rounded-[2rem] border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-base font-bold text-gray-500">
            Prevention & Awareness
          </p>

          <h2 className="mt-2 text-3xl font-extrabold text-gray-900">
            Complete today’s safety check
          </h2>

          <p className="mt-2 text-lg leading-8 text-gray-600">
            Learn fire safety, review escape routes, and identify hazards early.
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <Link href="/learn">
              <button className="w-full rounded-2xl bg-black px-5 py-4 text-base font-bold text-white">
                Start Checklist
              </button>
            </Link>

            <Link href="/learn">
              <button className="w-full rounded-2xl border border-gray-300 px-5 py-4 text-base font-bold text-gray-800">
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
      <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-gray-300 hover:bg-gray-50">
        <h3 className="text-xl font-extrabold leading-tight text-gray-900">
          {title}
        </h3>
        <p className="mt-2 text-base leading-6 text-gray-600">{description}</p>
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
    <div className="rounded-3xl border border-gray-200 bg-white p-4 shadow-sm">
      <p className="text-base font-bold text-gray-500">{title}</p>

      <div
        className={`mt-2 inline-flex rounded-full px-3 py-1 text-base font-extrabold ${toneClass}`}
      >
        {value}
      </div>

      <p className="mt-2 text-sm font-semibold text-gray-500">{subtitle}</p>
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
    <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-extrabold text-gray-900">{title}</h3>
          <p className="mt-1 text-base text-gray-600">{meta}</p>
        </div>

        <span className="shrink-0 rounded-full bg-white px-3 py-1 text-xs font-bold text-gray-700">
          {tag}
        </span>
      </div>
    </div>
  );
}
