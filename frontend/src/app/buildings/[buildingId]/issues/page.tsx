"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import type {
  BuildingIssue,
  TimeFilter,
  SolvedFilter,
  SortFilter,
} from "@/src/types/issues";

import { IssueRow } from "@/src/components/issues/IssueRow";
import { FilterSelect, StatCard } from "@/src/components/issues/IssueFilters";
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
      "https://media.discordapp.net/attachments/898739278350286869/1498257546446635038/image.png?ex=69f08093&is=69ef2f13&hm=a308f24d0a481da6e8aacce08938a33e7b16a9b0df0f7c600259840411a9cef2&=&format=webp&quality=lossless&width=663&height=911",
    sameIssueCount: 8,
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
