"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

type MyReport = {
  id: number;
  title: string;
  buildingId: number;
  buildingName: string;
  postedAt: string;
  updatedAt: string;
  issueType: string;
  isSolved: boolean;
};

const mockMyReports: MyReport[] = [
  {
    id: 101,
    title: "Smoke door left open on 12/F",
    buildingId: 1,
    buildingName: "Tai Po Estate",
    postedAt: "2026-04-20T10:30:00",
    updatedAt: "2026-04-26T14:20:00",
    issueType: "Fire Safety",
    isSolved: false,
  },
  {
    id: 102,
    title: "Boxes blocking escape route",
    buildingId: 3,
    buildingName: "Fu Heng Estate",
    postedAt: "2026-04-18T09:10:00",
    updatedAt: "2026-04-24T18:40:00",
    issueType: "Blocked Exit",
    isSolved: false,
  },
  {
    id: 103,
    title: "Fire alarm maintenance completed",
    buildingId: 2,
    buildingName: "Kwong Fuk Estate",
    postedAt: "2026-04-10T11:00:00",
    updatedAt: "2026-04-22T16:30:00",
    issueType: "Broken Alarm",
    isSolved: true,
  },
];

const mockBuildings = [
  { id: 1, name: "Tai Po Estate" },
  { id: 2, name: "Kwong Fuk Estate" },
  { id: 3, name: "Fu Heng Estate" },
  { id: 4, name: "Tai Wo Estate" },
];

export default function ReportsHomePage() {
  const router = useRouter();
  const [search, setSearch] = useState("");

  const filteredBuildings = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return [];

    return mockBuildings.filter((building) =>
      building.name.toLowerCase().includes(keyword),
    );
  }, [search]);

  const openReports = mockMyReports.filter((report) => !report.isSolved).length;
  const solvedReports = mockMyReports.filter(
    (report) => report.isSolved,
  ).length;

  function handleUseCurrentLocation() {
    toast("Location-based building selection can be connected next.");
  }

  function handleSelectFromMap() {
    router.push("/reports/select-building");
  }

  return (
    <main className="min-h-screen bg-[#f8fafc] px-4 pb-24 pt-5 text-black">
      <div className="mx-auto max-w-4xl space-y-4">
        <section className="rounded-3xl bg-black p-5 text-white shadow-lg">
          <p className="text-sm font-medium text-white/70">Report Center</p>
          <h1 className="mt-1 text-3xl font-bold">Report a building issue</h1>
          <p className="mt-3 text-sm leading-6 text-white/80">
            Start a new report by selecting a building first. You can use the
            map, search directly, or later connect current location to find the
            nearest estate.
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <SummaryCard
              label="My Reports"
              value={String(mockMyReports.length)}
            />
            <SummaryCard label="Open" value={String(openReports)} />
            <SummaryCard label="Solved" value={String(solvedReports)} />
            <SummaryCard label="Pending" value={String(openReports)} />
          </div>
        </section>

        <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-semibold text-gray-500">Choose Context</p>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <ActionCard
              title="Use Current Location"
              description="Detect your nearest building and start reporting faster."
              onClick={handleUseCurrentLocation}
            />

            <ActionCard
              title="Select from Map"
              description="Open the map and tap the building you want to report."
              onClick={handleSelectFromMap}
            />

            <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
              <h2 className="text-base font-semibold text-gray-900">
                Search Building
              </h2>
              <p className="mt-2 text-sm leading-5 text-gray-600">
                Search by estate or building name.
              </p>

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="e.g. Tai Po Estate"
                className="mt-4 w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-black"
              />

              {search && (
                <div className="mt-3 space-y-2">
                  {filteredBuildings.length === 0 ? (
                    <div className="rounded-2xl bg-white px-4 py-3 text-sm text-gray-500">
                      No building found.
                    </div>
                  ) : (
                    filteredBuildings.map((building) => (
                      <button
                        key={building.id}
                        type="button"
                        onClick={() =>
                          router.push(
                            `/reports/new?buildingId=${building.id}&buildingName=${encodeURIComponent(
                              building.name,
                            )}`,
                          )
                        }
                        className="block w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-left text-sm font-medium text-gray-800 hover:bg-gray-50"
                      >
                        {building.name}
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-gray-500">My Reports</p>
              <h2 className="mt-1 text-xl font-bold text-gray-900">
                Track your submitted issues
              </h2>
            </div>

            <Link href="/profile">
              <button className="rounded-xl border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-800 hover:bg-gray-100">
                View Profile
              </button>
            </Link>
          </div>

          <div className="mt-4 overflow-hidden rounded-2xl border border-gray-200">
            {mockMyReports.length === 0 ? (
              <div className="px-4 py-8 text-center text-sm text-gray-500">
                You have not submitted any report yet.
              </div>
            ) : (
              mockMyReports.map((report) => (
                <Link
                  key={report.id}
                  href={`/buildings/${report.buildingId}/issues/${report.id}`}
                  className="block border-b border-gray-200 px-4 py-4 last:border-b-0 hover:bg-gray-50"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-base font-semibold text-gray-900">
                          {report.title}
                        </p>
                        <StatusBadge isSolved={report.isSolved} />
                      </div>

                      <p className="mt-2 text-sm text-gray-600">
                        {report.buildingName} · {report.issueType}
                      </p>
                    </div>

                    <div className="text-sm text-gray-500 sm:text-right">
                      <p>Posted: {formatDateTime(report.postedAt)}</p>
                      <p className="mt-1">
                        Updated: {formatDateTime(report.updatedAt)}
                      </p>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </section>

        <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-semibold text-gray-500">Reporting Tips</p>

          <div className="mt-4 space-y-3">
            <TipCard
              title="Take a clear photo"
              description="Capture the exact issue clearly so other users and moderators can understand the hazard."
            />
            <TipCard
              title="Be specific about location"
              description="Mention floor, staircase, corridor, or nearby unit number to make follow-up easier."
            />
            <TipCard
              title="Check existing issues first"
              description="If the issue already exists, consider submitting a follow-up instead of creating a duplicate report."
            />
          </div>
        </section>
      </div>
    </main>
  );
}

function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white/10 p-4">
      <p className="text-xs font-medium text-white/70">{label}</p>
      <p className="mt-2 text-2xl font-bold text-white">{value}</p>
    </div>
  );
}

function ActionCard({
  title,
  description,
  onClick,
}: {
  title: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-2xl border border-gray-200 bg-white p-4 text-left shadow-sm transition hover:border-gray-300 hover:bg-gray-50"
    >
      <h2 className="text-base font-semibold text-gray-900">{title}</h2>
      <p className="mt-2 text-sm leading-5 text-gray-600">{description}</p>
    </button>
  );
}

function StatusBadge({ isSolved }: { isSolved: boolean }) {
  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-medium ${
        isSolved
          ? "bg-green-100 text-green-700"
          : "bg-orange-100 text-orange-700"
      }`}
    >
      {isSolved ? "Solved" : "Open"}
    </span>
  );
}

function TipCard({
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

function formatDateTime(value: string) {
  const date = new Date(value);

  return date.toLocaleString("en-HK", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
