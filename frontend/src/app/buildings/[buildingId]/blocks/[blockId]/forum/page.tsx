"use client";

import { AppBackButton } from "@/src/components/navigation/AppBackButton";
import { api } from "@/src/lib/api";
import { BlockDetail } from "@/src/types/blocks";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

type ForumCategory = "General" | "Safety" | "Facilities" | "Update";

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
  likeCount?: number;
  replyCount?: number;
  dislikeCount?: number;
  myReaction?: 1 | -1 | 0;
  isPinned?: boolean;
};

type CategoryFilter = "all" | ForumCategory;
type SortFilter = "latest" | "likes" | "replies";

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
          api.get(`/buildings/${buildingId}/blocks/${blockId}`),
          api.get(`/buildings/${buildingId}/blocks/${blockId}/forum`),
        ]);

        if (!blockRes.status || blockRes.status >= 400)
          throw new Error("Failed to fetch block");
        if (!forumRes.status || forumRes.status >= 400)
          throw new Error("Failed to fetch forum posts");

        const blockData = await blockRes.data;
        const forumData = await forumRes.data;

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
            myReaction: item.myReaction || 0,
            likeCount: item.likeCount - item.dislikeCount || 0,
            replyCount: item.replyCount || 0,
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

  async function handleReactToPost(postId: number, reaction: 1 | -1 | null) {
    const postToReact = posts.find((p) => p.id === postId);
    if (!postToReact) return;

    try {
      const response = await api.post(
        `/buildings/${buildingId}/blocks/${blockId}/forum/${postId}/reaction`,
        {
          reaction,
        },
      );

      setPosts((prevPosts) =>
        prevPosts.map((post) =>
          post.id === postId
            ? {
                ...post,
                likeCount: response.data.likeCount,
                dislikeCount: response.data.dislikeCount,
                myReaction: response.data.myReaction,
              }
            : post,
        ),
      );
    } catch (error) {
      console.error(error);
    }

    return;
  }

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

  const blockName = block?.name || "Loading block information...";
  const buildingName = block?.buildingName || "Loading building information...";

  return (
    <main className="min-h-screen bg-[#f8fafc] px-4 pb-24 pt-5 text-black">
      <div className="mx-auto max-w-6xl space-y-4">
        <AppBackButton href="/map" />
        <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Block Forum</p>

              <h1 className="mt-1 text-3xl font-bold text-gray-900">
                {block.name}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-x-2 text-sm text-gray-500">
                <Link
                  href={`/buildings/${buildingId}/forum`}
                  className="hover:text-black hover:underline"
                >
                  {buildingName}
                </Link>

                <span>·</span>

                <Link
                  href={`/buildings/${buildingId}/blocks/${blockId}/issues`}
                  className="hover:text-black hover:underline"
                >
                  Go To Block Issues
                </Link>
              </div>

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

          <div className="mt-5 grid grid-cols-2 gap-3">
            <StatCard label="Posts" value={String(posts.length)} />
            <StatCard
              label="Pinned"
              value={String(posts.filter((p) => p.isPinned).length)}
            />
          </div>

          <section className="grid gap-3 sm:grid-cols-3">
            <Link
              href={`/buildings/${buildingId}/blocks/${blockId}/forum/new`}
              className="rounded-2xl border border-gray-200 bg-white px-4 py-4 transition hover:bg-gray-50"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-700">
                  <PlusIcon />
                </div>

                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    New Post
                  </p>

                  <p className="text-xs text-gray-500">Start a discussion</p>
                </div>
              </div>
            </Link>

            <Link
              href={`/buildings/${buildingId}/forum`}
              className="rounded-2xl border border-gray-200 bg-white px-4 py-4 transition hover:bg-gray-50"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-50 text-green-700">
                  <BuildingIcon />
                </div>

                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    Building Forum
                  </p>

                  <p className="text-xs text-gray-500">
                    View estate-wide discussions
                  </p>
                </div>
              </div>
            </Link>

            <Link
              href={`/buildings/${buildingId}/blocks/${blockId}/issues`}
              className="rounded-2xl border border-gray-200 bg-white px-4 py-4 transition hover:bg-gray-50"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-50 text-orange-700">
                  <IssueIcon />
                </div>

                <div>
                  <p className="text-sm font-semibold text-gray-900">Issues</p>

                  <p className="text-xs text-gray-500">View reported issues</p>
                </div>
              </div>
            </Link>
          </section>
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
                  { label: "Safety", value: "Safety" },
                  {
                    label: "Facilities",
                    value: "Facilities",
                  },
                  { label: "Update", value: "Update" },
                ]}
              />

              <FilterSelect
                label="Sort"
                value={sortFilter}
                onChange={(value) => setSortFilter(value as SortFilter)}
                options={[
                  { label: "Latest", value: "latest" },
                  { label: "Most likes", value: "likes" },
                  { label: "Most replies", value: "replies" },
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
                handleReactToPost={handleReactToPost}
              />
            ))
          )}
        </section>
      </div>
    </main>
  );
}

function BuildingIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
    >
      <path d="M3 21h18" />
      <path d="M5 21V7l7-4 7 4v14" />
      <path d="M9 10h.01" />
      <path d="M15 10h.01" />
      <path d="M9 14h.01" />
      <path d="M15 14h.01" />
    </svg>
  );
}

function IssueIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v5" />
      <path d="M12 16h.01" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
    >
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </svg>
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
  handleReactToPost,
}: {
  buildingId: number;
  blockId: number;
  post: ForumPost;
  handleReactToPost: (postId: number, value: 1 | -1 | null) => Promise<void>;
}) {
  return (
    <Link
      href={`/buildings/${buildingId}/blocks/${blockId}/forum/${post.id}`}
      className="block border-b border-gray-200 px-5 py-4 last:border-b-0 hover:bg-gray-50"
    >
      <div className="flex gap-4">
        <VoteControl post={post} onReact={handleReactToPost} />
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
            <div className="mt-3 space-y-1 text-sm text-gray-500">
              <div>By {post.authorName || "Resident"}</div>

              <div className="flex flex-wrap gap-x-4 gap-y-1">
                <span>
                  Updated: {formatDateTime(post.updatedAt || post.createdAt)}
                </span>
                <span>Replies: {post.replyCount || 0}</span>
              </div>
            </div>
          </div>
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

function VoteControl({
  post,
  onReact,
}: {
  post: ForumPost;
  onReact: (postId: number, reaction: 1 | -1) => void;
}) {
  return (
    <div
      className="flex h-fit shrink-0 flex-col items-center rounded-full bg-gray-100 px-1.5 py-2"
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
      }}
    >
      <button
        type="button"
        onClick={() => onReact(post.id, 1)}
        className={`flex h-8 w-8 items-center justify-center rounded-full transition ${
          post.myReaction === 1
            ? "bg-orange-100 text-orange-600"
            : "text-gray-500 hover:bg-gray-200"
        }`}
      >
        <ArrowIcon />
      </button>

      <span className="my-1 min-w-[2rem] text-center text-sm font-semibold text-gray-800">
        {(post.likeCount || 0) - (post.dislikeCount || 0)}
      </span>

      <button
        type="button"
        onClick={() => onReact(post.id, -1)}
        className={`flex h-8 w-8 items-center justify-center rounded-full transition ${
          post.myReaction === -1
            ? "bg-blue-100 text-blue-600"
            : "text-gray-500 hover:bg-gray-200"
        }`}
      >
        <ArrowIcon className="rotate-180" />
      </button>
    </div>
  );
}

function ArrowIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={`h-5 w-5 ${className}`}
    >
      <path d="M12 4l-8 8h5v8h6v-8h5z" />
    </svg>
  );
}
