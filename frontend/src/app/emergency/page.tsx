"use client";

import Link from "next/link";
import { useEmergencyStore } from "@/src/store/useEmergencyStore";

export default function EmergencyPage() {
  const isEmergencyMode = useEmergencyStore((s) => s.isEmergencyMode);
  const activeIncident = useEmergencyStore((s) => s.activeIncident);
  const clearEmergencyMode = useEmergencyStore((s) => s.clearEmergencyMode);

  if (!isEmergencyMode || !activeIncident) {
    return (
      <main className="min-h-screen bg-[#f8fafc] px-4 pb-24 pt-5 text-black">
        <div className="mx-auto max-w-3xl space-y-4">
          <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-gray-500">Emergency Mode</p>
            <h1 className="mt-1 text-3xl font-bold text-gray-900">
              No active emergency
            </h1>
            <p className="mt-3 text-sm leading-6 text-gray-600">
              There is currently no active incident in emergency mode.
            </p>

            <div className="mt-5 flex gap-3">
              <Link href="/home">
                <button className="rounded-2xl bg-black px-5 py-3 text-sm font-semibold text-white">
                  Back to Home
                </button>
              </Link>

              <Link href="/map">
                <button className="rounded-2xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-800">
                  Open Map
                </button>
              </Link>
            </div>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#fff7f7] px-4 pb-24 pt-5 text-black">
      <div className="mx-auto max-w-4xl space-y-4">
        <section className="rounded-3xl bg-red-600 p-5 text-white shadow-lg">
          <p className="text-sm font-medium text-red-100">
            Emergency Mode Active
          </p>
          <h1 className="mt-1 text-3xl font-bold">{activeIncident.title}</h1>
          <p className="mt-3 text-sm leading-6 text-red-50">
            {activeIncident.description}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <Badge text={activeIncident.type.toUpperCase()} />
            <Badge
              text={`Severity: ${activeIncident.severity.toUpperCase()}`}
            />
            {activeIncident.buildingName && (
              <Badge text={activeIncident.buildingName} />
            )}
            {activeIncident.district && (
              <Badge text={activeIncident.district} />
            )}
          </div>
        </section>

        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <QuickCard
            title="Emergency Map"
            description="View shelters, hospitals, and incident locations."
            href="/map"
          />
          <QuickCard
            title="My Status"
            description="Tell others whether you are safe or need help."
            href="/emergency/status"
          />
          <QuickCard
            title="Shelters"
            description="Check nearby shelter availability and capacity."
            href="/map"
          />
          <QuickCard
            title="Alerts"
            description="Read latest instructions and incident updates."
            href="/alerts"
          />
        </section>

        <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900">What to do now</h2>
          <div className="mt-4 space-y-3">
            <InfoRow
              title="1. Stay calm and confirm your status"
              description="Let family or responders know whether you are safe, injured, or need assistance."
            />
            <InfoRow
              title="2. Check nearby shelter and hospital points"
              description="Use the map to see current shelters, hospitals, and official support locations."
            />
            <InfoRow
              title="3. Follow official instructions"
              description="Do not rely only on community discussion. Prioritize official emergency guidance."
            />
          </div>

          <button
            type="button"
            onClick={clearEmergencyMode}
            className="mt-5 rounded-2xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-800 hover:bg-gray-100"
          >
            Exit Demo Emergency Mode
          </button>
        </section>
      </div>
    </main>
  );
}

function Badge({ text }: { text: string }) {
  return (
    <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white">
      {text}
    </span>
  );
}

function QuickCard({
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
      <div className="rounded-3xl border border-gray-200 bg-white p-4 shadow-sm">
        <h2 className="text-base font-semibold text-gray-900">{title}</h2>
        <p className="mt-2 text-sm leading-5 text-gray-600">{description}</p>
      </div>
    </Link>
  );
}

function InfoRow({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl bg-gray-50 p-4">
      <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-gray-600">{description}</p>
    </div>
  );
}
