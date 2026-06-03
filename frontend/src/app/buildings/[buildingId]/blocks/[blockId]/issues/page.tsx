"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo, useState, useEffect } from "react";
import api from "@/src/lib/api";

import type {
  BuildingIssue,
  SolvedFilter,
  SortFilter,
  TimeFilter,
} from "@/src/types/issues";

import { IssueRow } from "@/src/components/issues/IssueRow";
import { FilterSelect, StatCard } from "@/src/components/issues/IssueFilters";
import { BlockDetail } from "@/src/types/blocks";

export default function BlockIssuesPage() {
  const params = useParams();

  const buildingId = String(params.buildingId);
  const blockId = String(params.blockId);

  const [search, setSearch] = useState("");
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("all");
  const [solvedFilter, setSolvedFilter] = useState<SolvedFilter>("all");
  const [sortFilter, setSortFilter] = useState<SortFilter>("updated_desc");

  const [issues, setIssues] = useState<BuildingIssue[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [block, setBlock] = useState<BlockDetail | null>(null);

  useEffect(() => {
    async function fetchBlockIssues() {
      try {
        setIsLoading(true);

        const [blockResponse, issuesResponse] = await Promise.all([
          api.get(`/buildings/${buildingId}/blocks/${blockId}`),
          api.get(`/buildings/${buildingId}/blocks/${blockId}/issues`),
        ]);

        setBlock(blockResponse.data);
        setIssues(issuesResponse.data.items);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    }

    if (buildingId && blockId) {
      fetchBlockIssues();
    }
  }, [buildingId, blockId]);

  const blockName = block?.name || "Block";
  const buildingName = block?.buildingName || "Building";

  const filteredIssues = useMemo(() => {
    const now = new Date();

    let next = issues.filter((issue) => {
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
  }, [issues, search, timeFilter, solvedFilter, sortFilter]);

  const openCount = issues.filter((issue) => !issue.isSolved).length;
  const solvedCount = issues.filter((issue) => issue.isSolved).length;

  return (
    <main className="min-h-screen bg-[#f8fafc] px-4 pb-32 pt-5 text-black">
      <div className="mx-auto max-w-6xl space-y-4">
        <Link
          href={`/buildings/${buildingId}/blocks/${blockId}`}
          className="inline-flex items-center gap-2 rounded-xl px-2 py-1 text-sm font-medium text-gray-600 transition hover:bg-gray-100 hover:text-black"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>

          <span>Back to block</span>
        </Link>

        <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Block Issues</p>

              <h1 className="mt-1 text-3xl font-bold text-gray-900">
                {blockName}
              </h1>

              <div className="mt-2 flex flex-wrap items-center gap-x-2 text-sm text-gray-500">
                <Link
                  href={`/buildings/${buildingId}/issues`}
                  className="hover:text-black hover:underline"
                >
                  {buildingName}
                </Link>

                <span>·</span>

                <Link
                  href={`/buildings/${buildingId}/blocks/${blockId}/forum`}
                  className="hover:text-black hover:underline"
                >
                  Go To Block Forum
                </Link>
              </div>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-600">
                Track reported safety and facility issues for this specific
                block. Residents can confirm repeated issues or submit follow-up
                reports.
              </p>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3">
              <StatCard label="Total Issues" value={String(issues.length)} />
              <StatCard label="Open" value={String(openCount)} />
              <StatCard label="Solved" value={String(solvedCount)} />
            </div>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <Link
              href={`/buildings/${buildingId}/blocks/${blockId}/issues/new`}
            >
              <div className="rounded-2xl border border-gray-200 bg-white px-4 py-4 transition hover:bg-gray-50">
                <p className="text-sm font-semibold text-gray-900">
                  Report Issue
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  Create normal block issue
                </p>
              </div>
            </Link>

            <Link
              href={`/buildings/${buildingId}/blocks/${blockId}/issues/emergency/new`}
            >
              <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-4 transition hover:bg-red-100">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-red-700">
                    🚨
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-red-900">
                      Report Emergency
                    </p>
                    <p className="text-xs text-red-700">
                      Fire, smoke, trapped person, urgent danger
                    </p>
                  </div>
                </div>
              </div>
            </Link>
          </div>
        </section>

        <section className="rounded-3xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <input
              type="text"
              placeholder="Search block issues..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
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

          {isLoading ? (
            <div className="px-5 py-10 text-center text-sm text-gray-500">
              Loading block issues...
            </div>
          ) : filteredIssues.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm text-gray-500">
              No block issues match the current filters.
            </div>
          ) : (
            filteredIssues.map((issue) => (
              <IssueRow
                key={issue.id}
                buildingId={buildingId}
                blockId={blockId}
                issue={issue}
              />
            ))
          )}
        </section>
      </div>
    </main>
  );
}
