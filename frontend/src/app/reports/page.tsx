"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/src/lib/api";

type ReportFilter = "all" | "unsolved" | "solved" | "emergency";

type MyReport = {
  id: number;
  title: string;
  description: string;
  issueType: string;
  isSolved: boolean;
  isEmergency: boolean;
  buildingId: number;
  buildingName: string;
  blockId: number | null;
  blockName: string | null;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
};

export default function ReportsPage() {
  const [reports, setReports] = useState<MyReport[]>([]);
  const [filter, setFilter] = useState<ReportFilter>("all");
  const [isLoading, setIsLoading] = useState(true);

  async function fetchReports() {
    try {
      setIsLoading(true);

      const response = await api.get("/me/reports", {
        params: {
          status:
            filter === "solved"
              ? "solved"
              : filter === "unsolved"
                ? "unsolved"
                : "all",
        },
      });

      setReports(response.data.items);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load reports.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchReports();
  }, [filter]);

  const filteredReports = useMemo(() => {
    if (filter === "emergency") {
      return reports.filter((report) => report.isEmergency);
    }

    return reports;
  }, [reports, filter]);

  const groupedReports = useMemo(() => {
    return filteredReports.reduce<Record<string, MyReport[]>>((acc, report) => {
      if (!acc[report.buildingName]) {
        acc[report.buildingName] = [];
      }

      acc[report.buildingName].push(report);
      return acc;
    }, {});
  }, [filteredReports]);

  const stats = useMemo(() => {
    return {
      total: reports.length,
      unsolved: reports.filter((report) => !report.isSolved).length,
      solved: reports.filter((report) => report.isSolved).length,
      emergency: reports.filter((report) => report.isEmergency).length,
    };
  }, [reports]);

  return (
    <main className="min-h-screen bg-[#f8fafc] px-4 pb-32 pt-5 text-black">
      <div className="mx-auto max-w-5xl space-y-4">
        <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">My Reports</p>

          <h1 className="mt-1 text-3xl font-bold text-gray-900">
            Report Dashboard
          </h1>

          <p className="mt-2 text-sm leading-6 text-gray-600">
            View your submitted issue reports grouped by building.
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <Link
              href="/reports/select-building"
              className="rounded-2xl border border-gray-200 bg-white px-4 py-4 transition hover:bg-gray-50"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-700">
                  +
                </div>

                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    New Report
                  </p>
                  <p className="text-xs text-gray-500">
                    Submit a normal issue report
                  </p>
                </div>
              </div>
            </Link>

            <Link
              href="/emergency/select-affected-building"
              className="rounded-2xl border border-red-200 bg-red-50 px-4 py-4 transition hover:bg-red-100"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-red-700">
                  🚨
                </div>

                <div>
                  <p className="text-sm font-semibold text-red-900">
                    Emergency Report
                  </p>
                  <p className="text-xs text-red-700">
                    Report fire, smoke, or urgent danger
                  </p>
                </div>
              </div>
            </Link>
          </div>
        </section>

        <section className="grid gap-3 sm:grid-cols-4">
          <StatCard label="Total" value={stats.total} />
          <StatCard label="Unsolved" value={stats.unsolved} />
          <StatCard label="Solved" value={stats.solved} />
          <StatCard label="Emergency" value={stats.emergency} />
        </section>

        <section className="rounded-3xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap gap-2">
            {(["all", "unsolved", "solved", "emergency"] as ReportFilter[]).map(
              (item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setFilter(item)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold capitalize transition ${
                    filter === item
                      ? "bg-black text-white"
                      : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  {item}
                </button>
              ),
            )}
          </div>
        </section>

        {isLoading ? (
          <section className="rounded-3xl border border-gray-200 bg-white p-5 text-sm text-gray-500 shadow-sm">
            Loading reports...
          </section>
        ) : filteredReports.length === 0 ? (
          <section className="rounded-3xl border border-gray-200 bg-white p-5 text-sm text-gray-500 shadow-sm">
            No reports match this filter.
          </section>
        ) : (
          Object.entries(groupedReports).map(([buildingName, items]) => (
            <section
              key={buildingName}
              className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm"
            >
              <div className="border-b border-gray-200 px-5 py-4">
                <h2 className="text-lg font-bold text-gray-900">
                  {buildingName}
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  {items.length} report(s)
                </p>
              </div>

              {items.map((report) => (
                <ReportRow key={report.id} report={report} />
              ))}
            </section>
          ))
        )}
      </div>
    </main>
  );
}

function ReportRow({ report }: { report: MyReport }) {
  const href = report.blockId
    ? `/buildings/${report.buildingId}/blocks/${report.blockId}/issues/${report.id}`
    : `/buildings/${report.buildingId}/issues/${report.id}`;

  return (
    <Link
      href={href}
      className="block border-b border-gray-200 px-5 py-4 transition last:border-b-0 hover:bg-gray-50"
    >
      <div className="flex gap-4">
        <div className="h-20 w-24 shrink-0 overflow-hidden rounded-2xl bg-gray-100">
          {report.imageUrl && (
            <img
              src={report.imageUrl}
              alt={report.title}
              className="h-full w-full object-cover"
            />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {report.isEmergency && (
              <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">
                Emergency
              </span>
            )}

            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                report.isSolved
                  ? "bg-green-100 text-green-700"
                  : "bg-orange-100 text-orange-700"
              }`}
            >
              {report.isSolved ? "Solved" : "Unsolved"}
            </span>

            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
              {report.issueType}
            </span>
          </div>

          <h3 className="mt-3 truncate text-base font-bold text-gray-900">
            {report.title}
          </h3>

          <p className="mt-1 line-clamp-2 text-sm leading-6 text-gray-600">
            {report.description}
          </p>

          <p className="mt-2 text-xs text-gray-500">
            {report.blockName ?? "Building-wide"} · Updated{" "}
            {formatDateTime(report.updatedAt)}
          </p>
        </div>
      </div>
    </Link>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-gray-500">{label}</p>
      <p className="mt-2 text-3xl font-bold text-gray-900">{value}</p>
    </div>
  );
}

function formatDateTime(value: string) {
  return new Date(value).toLocaleString("en-HK", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
