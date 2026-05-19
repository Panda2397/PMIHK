"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type ForumCategory =
  | "General"
  | "Fire Safety"
  | "Building Facilities"
  | "Follow-up"
  | "Emergency Update";

type ForumPost = {
  id: number;
  title: string;
  content: string;
  authorName: string;
  createdAt: string;
  updatedAt: string;
  category: ForumCategory;
  replyCount: number;
  likeCount: number;
  isPinned?: boolean;
};

type CategoryFilter = "all" | ForumCategory;
type SortFilter = "latest" | "replies" | "likes";

const mockPosts: ForumPost[] = [
  {
    id: 201,
    title: "Smoke door on 12/F is still left open often",
    content:
      "I noticed the smoke door near the lift lobby is still being kept open in the evening. Has anyone reported this recently?",
    authorName: "Resident A",
    createdAt: "2026-04-25T18:20:00",
    updatedAt: "2026-04-27T10:10:00",
    category: "Fire Safety",
    replyCount: 8,
    likeCount: 12,
    isPinned: true,
  },
  {
    id: 202,
    title: "Any update on blocked corridor near Block B?",
    content:
      "There were boxes and unused items near the staircase last week. Does anyone know whether they have been cleared?",
    authorName: "Resident B",
    createdAt: "2026-04-24T09:00:00",
    updatedAt: "2026-04-26T20:30:00",
    category: "Follow-up",
    replyCount: 5,
    likeCount: 7,
  },
  {
    id: 203,
    title: "Fire drill notice for this month",
    content:
      "I heard there may be a fire drill this weekend. Has anyone seen an official notice in the lobby?",
    authorName: "Resident C",
    createdAt: "2026-04-23T13:45:00",
    updatedAt: "2026-04-23T13:45:00",
    category: "General",
    replyCount: 3,
    likeCount: 4,
  },
  {
    id: 204,
    title: "Ground floor extinguisher cabinet looks damaged",
    content:
      "The cabinet glass looks cracked. Not sure if it has already been reported through the issue page.",
    authorName: "Resident D",
    createdAt: "2026-04-22T08:10:00",
    updatedAt: "2026-04-24T11:00:00",
    category: "Building Facilities",
    replyCount: 6,
    likeCount: 9,
  },
];

export default function BuildingForumPage() {
  const buildingId = "1";
  const buildingName = "Tai Po Estate";

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [sortFilter, setSortFilter] = useState<SortFilter>("latest");

  const filteredPosts = useMemo(() => {
    let next = mockPosts.filter((post) => {
      if (categoryFilter !== "all" && post.category !== categoryFilter) {
        return false;
      }

      const keyword = search.trim().toLowerCase();
      if (!keyword) return true;

      return (
        post.title.toLowerCase().includes(keyword) ||
        post.content.toLowerCase().includes(keyword) ||
        post.authorName.toLowerCase().includes(keyword) ||
        post.category.toLowerCase().includes(keyword)
      );
    });

    next = [...next].sort((a, b) => {
      if ((a.isPinned ?? false) !== (b.isPinned ?? false)) {
        return a.isPinned ? -1 : 1;
      }

      if (sortFilter === "latest") {
        return (
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        );
      }

      if (sortFilter === "replies") {
        return b.replyCount - a.replyCount;
      }

      return b.likeCount - a.likeCount;
    });

    return next;
  }, [search, categoryFilter, sortFilter]);

  return (
    <main className="min-h-screen bg-[#f8fafc] px-4 pb-24 pt-5 text-black">
      <div className="mx-auto max-w-6xl space-y-4">
        <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Building Forum
              </p>
              <h1 className="mt-1 text-3xl font-bold text-gray-900">
                {buildingName}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-600">
                Discuss building-related safety concerns, share updates, ask
                follow-up questions, and exchange community information tied to
                this building.
              </p>
            </div>

            <div className="flex gap-3">
              <Link href={`/buildings/${buildingId}/issues`}>
                <button className="rounded-2xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-800 hover:bg-gray-100">
                  View Issues
                </button>
              </Link>

              <Link
                href={`/buildings/${buildingId}/forum/new?buildingName=${encodeURIComponent(
                  buildingName,
                )}`}
              >
                <button className="rounded-2xl bg-black px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800">
                  New Post
                </button>
              </Link>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3">
            <StatCard label="Posts" value={String(mockPosts.length)} />
            <StatCard
              label="Pinned"
              value={String(mockPosts.filter((p) => p.isPinned).length)}
            />
            <StatCard
              label="Discussions"
              value={String(
                mockPosts.reduce((sum, post) => sum + post.replyCount, 0),
              )}
            />
          </div>
        </section>

        <section className="rounded-3xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <input
              type="text"
              placeholder="Search forum posts..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-black xl:max-w-sm"
            />

            <div className="flex flex-wrap gap-2">
              <FilterSelect
                label="Category"
                value={categoryFilter}
                onChange={(value) => setCategoryFilter(value as CategoryFilter)}
                options={[
                  { label: "All", value: "all" },
                  { label: "General", value: "General" },
                  { label: "Fire Safety", value: "Fire Safety" },
                  {
                    label: "Building Facilities",
                    value: "Building Facilities",
                  },
                  { label: "Follow-up", value: "Follow-up" },
                  { label: "Emergency Update", value: "Emergency Update" },
                ]}
              />

              <FilterSelect
                label="Sort"
                value={sortFilter}
                onChange={(value) => setSortFilter(value as SortFilter)}
                options={[
                  { label: "Latest", value: "latest" },
                  { label: "Most replies", value: "replies" },
                  { label: "Most likes", value: "likes" },
                ]}
              />
            </div>
          </div>
        </section>

        <section className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-200 bg-gray-50 px-5 py-3 text-sm font-medium text-gray-600">
            {filteredPosts.length} posts
          </div>

          <div>
            {filteredPosts.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-gray-500">
                No forum posts match the current filters.
              </div>
            ) : (
              filteredPosts.map((post) => (
                <ForumRow key={post.id} buildingId={buildingId} post={post} />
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

function ForumRow({
  buildingId,
  post,
}: {
  buildingId: string;
  post: ForumPost;
}) {
  return (
    <Link
      href={`/buildings/${buildingId}/forum/${post.id}`}
      className="block border-b border-gray-200 px-5 py-4 last:border-b-0 hover:bg-gray-50"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-semibold text-gray-900">
              {post.title}
            </h2>

            {post.isPinned && (
              <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
                Pinned
              </span>
            )}

            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
              {post.category}
            </span>
          </div>

          <p className="mt-2 line-clamp-2 text-sm leading-6 text-gray-600">
            {post.content}
          </p>

          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-500">
            <span>By {post.authorName}</span>
            <span>Posted: {formatDateTime(post.createdAt)}</span>
            <span>Updated: {formatDateTime(post.updatedAt)}</span>
          </div>
        </div>

        <div className="flex shrink-0 gap-2 lg:flex-col lg:items-end">
          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
            {post.replyCount} replies
          </span>
          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
            {post.likeCount} likes
          </span>
        </div>
      </div>
    </Link>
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
