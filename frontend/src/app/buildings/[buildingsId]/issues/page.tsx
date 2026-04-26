"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type IssueType =
  | "Fire Safety"
  | "Blocked Exit"
  | "Broken Alarm"
  | "Facility Ageing"
  | "Illegal Behaviour"
  | "Environmental Hygiene";

type BuildingIssue = {
  id: number;
  title: string;
  description: string;
  postedAt: string;
  updatedAt: string;
  issueType: IssueType;
  isSolved: boolean;
  imageUrl?: string;
  sameIssueCount: number;
};

type TimeFilter = "all" | "7d" | "30d";
type SolvedFilter = "all" | "open" | "solved";
type SortFilter = "updated_desc" | "posted_desc" | "same_issue_desc";

const mockIssues: BuildingIssue[] = [
  {
    id: 101,
    title: "Smoke door left open on 12/F",
    description:
      "The smoke door near the lift lobby has been left open repeatedly, which may affect fire compartmentation.",
    postedAt: "2026-04-20T10:30:00",
    updatedAt: "2026-04-26T14:20:00",
    issueType: "Fire Safety",
    isSolved: false,
    imageUrl:
      "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?w=400&q=80&auto=format&fit=crop",
    sameIssueCount: 8,
  },
  {
    id: 102,
    title: "Boxes blocking escape route",
    description:
      "Cardboard boxes and old furniture are placed near the escape staircase on 8/F.",
    postedAt: "2026-04-18T09:10:00",
    updatedAt: "2026-04-24T18:40:00",
    issueType: "Blocked Exit",
    isSolved: false,
    imageUrl:
      "https://images.unsplash.com/photo-1581093458791-9d15482442f6?w=400&q=80&auto=format&fit=crop",
    sameIssueCount: 5,
  },
  {
    id: 103,
    title: "Fire alarm maintenance completed",
    description:
      "Residents reported the alarm system issue last week. Property management replied that maintenance has been completed.",
    postedAt: "2026-04-10T11:00:00",
    updatedAt: "2026-04-22T16:30:00",
    issueType: "Broken Alarm",
    isSolved: true,
    imageUrl:
      "https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=400&q=80&auto=format&fit=crop",
    sameIssueCount: 3,
  },
  {
    id: 104,
    title: "Old extinguisher cabinet damaged",
    description:
      "The extinguisher cabinet at the ground floor lobby appears damaged and may need replacement.",
    postedAt: "2026-04-12T08:00:00",
    updatedAt: "2026-04-15T13:00:00",
    issueType: "Facility Ageing",
    isSolved: false,
    imageUrl:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&q=80&auto=format&fit=crop",
    sameIssueCount: 2,
  },
];

export default function BuildingIssuesPage() {
  const buildingId = "1";
  const buildingName = "Tai Po Estate";

  const [search, setSearch] = useState("");
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("all");
  const [solvedFilter, setSolvedFilter] = useState<SolvedFilter>("all");
  const [sortFilter, setSortFilter] = useState<SortFilter>("updated_desc");

  const filteredIssues = useMemo(() => {
    const now = new Date();

    let next = mockIssues.filter((issue) => {
      if (solvedFilter === "open" && issue.isSolved) return false;
      if (solvedFilter === "solved" && !issue.isSolved) return false;

      if (timeFilter !== "all") {
        const updatedAt = new Date(issue.updatedAt);
        const diffMs = now.getTime() - updatedAt.getTime();
        const diffDays = diffMs / (1000 * 60 * 60 * 24);

        if (timeFilter === "7d" && diffDays > 7) return false;
        if (timeFilter === "30d" && diffDays > 30) return false;
      }

      const keyword = search.trim().toLowerCase();
      if (!keyword) return true;

      return (
        issue.title.toLowerCase().includes(keyword) ||
        issue.description.toLowerCase().includes(keyword) ||
        issue.issueType.toLowerCase().includes(keyword)
      );
    });

    next = [...next].sort((a, b) => {
      if (sortFilter === "updated_desc") {
        return (
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        );
      }

      if (sortFilter === "posted_desc") {
        return new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime();
      }

      return b.sameIssueCount - a.sameIssueCount;
    });

    return next;
  }, [search, timeFilter, solvedFilter, sortFilter]);

  const openCount = mockIssues.filter((issue) => !issue.isSolved).length;
  const solvedCount = mockIssues.filter((issue) => issue.isSolved).length;

  return (
    <main className="min-h-screen bg-[#f8fafc] px-4 pb-24 pt-5 text-black">
      <div className="mx-auto max-w-6xl space-y-4">
        <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Building Issues
              </p>
              <h1 className="mt-1 text-3xl font-bold text-gray-900">
                {buildingName}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-600">
                View all reported issues for this building, track their latest
                status, and follow existing cases before submitting a new one.
              </p>
            </div>

            <Link
              href={`/reports/new?buildingId=${buildingId}&buildingName=${encodeURIComponent(
                buildingName,
              )}`}
            >
              <button className="rounded-2xl bg-black px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800">
                Report New Issue
              </button>
            </Link>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3">
            <StatCard label="Total Issues" value={String(mockIssues.length)} />
            <StatCard label="Open" value={String(openCount)} />
            <StatCard label="Solved" value={String(solvedCount)} />
          </div>
        </section>

        <section className="rounded-3xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <input
              type="text"
              placeholder="Search issues..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-black xl:max-w-sm"
            />

            <div className="flex flex-wrap gap-2">
              <FilterSelect
                label="Time"
                value={timeFilter}
                onChange={(value) => setTimeFilter(value as TimeFilter)}
                options={[
                  { label: "All time", value: "all" },
                  { label: "Last 7 days", value: "7d" },
                  { label: "Last 30 days", value: "30d" },
                ]}
              />

              <FilterSelect
                label="Status"
                value={solvedFilter}
                onChange={(value) => setSolvedFilter(value as SolvedFilter)}
                options={[
                  { label: "All", value: "all" },
                  { label: "Open only", value: "open" },
                  { label: "Solved only", value: "solved" },
                ]}
              />

              <FilterSelect
                label="Sort"
                value={sortFilter}
                onChange={(value) => setSortFilter(value as SortFilter)}
                options={[
                  { label: "Latest updated", value: "updated_desc" },
                  { label: "Latest posted", value: "posted_desc" },
                  { label: "Most confirmed", value: "same_issue_desc" },
                ]}
              />
            </div>
          </div>
        </section>

        <section className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-200 bg-gray-50 px-5 py-3 text-sm font-medium text-gray-600">
            {filteredIssues.length} issues
          </div>

          <div>
            {filteredIssues.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-gray-500">
                No issues match the current filters.
              </div>
            ) : (
              filteredIssues.map((issue) => (
                <IssueRow
                  key={issue.id}
                  buildingId={buildingId}
                  issue={issue}
                />
              ))
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-gray-50 p-4">
      <p className="text-xs font-medium text-gray-500">{label}</p>
      <p className="mt-2 text-2xl font-bold text-gray-900">{value}</p>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ label: string; value: string }>;
}) {
  return (
    <label className="flex items-center gap-2 rounded-2xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700">
      <span className="font-medium">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-transparent outline-none"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function IssueRow({
  buildingId,
  issue,
}: {
  buildingId: string;
  issue: BuildingIssue;
}) {
  return (
    <div className="border-b border-gray-200 last:border-b-0">
      <div className="flex flex-col gap-4 px-5 py-4 hover:bg-gray-50 lg:flex-row lg:items-start">
        <Link
          href={`/buildings/${buildingId}/issues/${issue.id}`}
          className="flex min-w-0 flex-1 gap-4"
        >
          <div className="hidden h-20 w-28 shrink-0 overflow-hidden rounded-2xl bg-gray-100 sm:block">
            {issue.imageUrl ? (
              <img
                src={issue.imageUrl}
                alt={issue.title}
                className="h-full w-full object-cover"
              />
            ) : null}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-gray-900">
                {issue.title}
              </h2>

              <StatusBadge isSolved={issue.isSolved} />
              <TypeBadge type={issue.issueType} />
            </div>

            <p className="mt-2 line-clamp-2 text-sm leading-6 text-gray-600">
              {issue.description}
            </p>

            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-500">
              <span>Posted: {formatDateTime(issue.postedAt)}</span>
              <span>Updated: {formatDateTime(issue.updatedAt)}</span>
            </div>
          </div>
        </Link>

        <div className="flex shrink-0 flex-col items-start gap-3 lg:items-end">
          <div className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
            {issue.sameIssueCount} confirmations
          </div>

          <div className="flex gap-2">
            <button className="rounded-xl bg-black px-4 py-2 text-sm font-semibold text-white hover:bg-gray-800">
              Same Issue
            </button>
            <Link
              href={`/reports/new?buildingId=${buildingId}&duplicateIssueId=${issue.id}`}
            >
              <button className="rounded-xl border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-800 hover:bg-gray-100">
                Follow Up
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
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

function TypeBadge({ type }: { type: IssueType }) {
  return (
    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
      {type}
    </span>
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
