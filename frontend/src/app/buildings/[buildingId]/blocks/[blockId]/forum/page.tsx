"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

type ForumCategory =
  | "General"
  | "Fire Safety"
  | "Building Facilities"
  | "Follow-up"
  | "Emergency Update";

type ForumPost = {
  id: number;
  buildingId: number;
  blockId: number | null;
  title: string;
  content: string;
  authorName?: string;
  createdAt: string;
  updatedAt?: string;
  postType: ForumCategory;
  replyCount?: number;
  likeCount?: number;
  isPinned?: boolean;
};

type BlockDetail = {
  id: number;
  buildingId: number;
  name: string;
  nameZhHant?: string;
  summary: {
    activeIssues: number;
    forumPosts: number;
  };
};

type CategoryFilter = "all" | ForumCategory;
type SortFilter = "latest" | "replies" | "likes";

export default function BlockForumPage() {
  const params = useParams();

  const buildingId = Number(params.buildingId);
  const blockId = Number(params.blockId);

  const [block, setBlock] = useState<BlockDetail | null>(null);
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [sortFilter, setSortFilter] = useState<SortFilter>("latest");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchPageData() {
      try {
        setIsLoading(true);

        const [blockRes, forumRes] = await Promise.all([
          fetch(
            `http://127.0.0.1:8000/api/v1/buildings/${buildingId}/blocks/${blockId}`,
          ),
          fetch(
            `http://127.0.0.1:8000/api/v1/buildings/${buildingId}/blocks/${blockId}/forum`,
          ),
        ]);

        if (!blockRes.ok) throw new Error("Failed to fetch block");
        if (!forumRes.ok) throw new Error("Failed to fetch forum posts");

        const blockData = await blockRes.json();
        const forumData = await forumRes.json();

        setBlock(blockData);

        setPosts(
          forumData.items.map((item: any) => ({
            id: item.id,
            buildingId: item.buildingId,
            blockId: item.blockId,
            title: item.title,
            content: item.content,
            authorId: item.authorId,
            authorName: item.authorName,
            createdAt: item.createdAt,
            updatedAt: item.updatedAt || item.createdAt,
            postType: item.postType || "General",
            replyCount: item.replyCount ?? 0,
            likeCount: item.likeCount ?? 0,
            isPinned: item.isPinned ?? false,
          })),
        );
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    }

    if (buildingId && blockId) {
      fetchPageData();
    }
  }, [buildingId, blockId]);

  const filteredPosts = useMemo(() => {
    let next = posts.filter((post) => {
      if (categoryFilter !== "all" && post.postType !== categoryFilter) {
        return false;
      }

      const keyword = search.trim().toLowerCase();
      if (!keyword) return true;

      return (
        post.title.toLowerCase().includes(keyword) ||
        post.content.toLowerCase().includes(keyword) ||
        (post.authorName || "").toLowerCase().includes(keyword) ||
        post.postType.toLowerCase().includes(keyword)
      );
    });

    next = [...next].sort((a, b) => {
      if ((a.isPinned ?? false) !== (b.isPinned ?? false)) {
        return a.isPinned ? -1 : 1;
      }

      if (sortFilter === "latest") {
        return (
          new Date(b.updatedAt || b.createdAt).getTime() -
          new Date(a.updatedAt || a.createdAt).getTime()
        );
      }

      if (sortFilter === "replies") {
        return (b.replyCount || 0) - (a.replyCount || 0);
      }

      return (b.likeCount || 0) - (a.likeCount || 0);
    });

    return next;
  }, [posts, search, categoryFilter, sortFilter]);

  if (isLoading) {
    return (
      <main className="min-h-screen bg-[#f8fafc] px-4 pb-24 pt-5 text-black">
        <div className="mx-auto max-w-6xl rounded-3xl bg-white p-6 shadow-sm">
          Loading forum...
        </div>
      </main>
    );
  }

  if (!block) {
    return (
      <main className="min-h-screen bg-[#f8fafc] px-4 pb-24 pt-5 text-black">
        <div className="mx-auto max-w-6xl rounded-3xl bg-white p-6 shadow-sm">
          Block not found.
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8fafc] px-4 pb-24 pt-5 text-black">
      <div className="mx-auto max-w-6xl space-y-4">
        <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Block Forum</p>

              <h1 className="mt-1 text-3xl font-bold text-gray-900">
                {block.name}
              </h1>

              {block.nameZhHant && (
                <p className="mt-1 text-lg text-gray-600">{block.nameZhHant}</p>
              )}

              <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-600">
                Discuss block-specific fire safety concerns, facilities,
                follow-up actions, and community updates.
              </p>
            </div>

            <div className="flex gap-3">
              <Link href={`/buildings/${buildingId}/blocks/${blockId}/issues`}>
                <button className="rounded-2xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-800 hover:bg-gray-100">
                  View Issues
                </button>
              </Link>

              <Link
                href={`/buildings/${buildingId}/blocks/${blockId}/forum/new`}
              >
                <button className="rounded-2xl bg-black px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800">
                  New Post
                </button>
              </Link>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3">
            <StatCard label="Posts" value={String(posts.length)} />
            <StatCard
              label="Pinned"
              value={String(posts.filter((p) => p.isPinned).length)}
            />
            <StatCard
              label="Replies"
              value={String(
                posts.reduce((sum, post) => sum + (post.replyCount || 0), 0),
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

          {filteredPosts.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm text-gray-500">
              No forum posts match the current filters.
            </div>
          ) : (
            filteredPosts.map((post) => (
              <ForumRow
                key={post.id}
                buildingId={buildingId}
                blockId={blockId}
                post={post}
              />
            ))
          )}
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
  blockId,
  post,
}: {
  buildingId: number;
  blockId: number;
  post: ForumPost;
}) {
  return (
    <Link
      href={`/buildings/${buildingId}/blocks/${blockId}/forum/${post.id}`}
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
              {post.postType}
            </span>
          </div>

          <p className="mt-2 line-clamp-2 text-sm leading-6 text-gray-600">
            {post.content}
          </p>

          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-500">
            <span>By {post.authorName || "Resident"}</span>
            <span>Posted: {formatDateTime(post.createdAt)}</span>
            <span>
              Updated: {formatDateTime(post.updatedAt || post.createdAt)}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 gap-2 lg:flex-col lg:items-end">
          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
            {post.replyCount || 0} replies
          </span>
          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
            {post.likeCount || 0} likes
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
