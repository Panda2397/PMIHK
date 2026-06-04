"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import api from "@/src/lib/api";
import { Building } from "@/src/types/building";
import { AppBackButton } from "@/src/components/navigation/AppBackButton";

type ReactionValue = 1 | -1 | null;

type ForumCategory = "General" | "Safety" | "Facilities" | "Update";

type BlockFilter = "all" | "building-wide" | number;
type CategoryFilter = "all" | ForumCategory;
type SortFilter = "latest" | "score" | "replies";

type ForumPost = {
  id: number;
  buildingId: number;
  block: {
    id: number;
    name: string;
  } | null;
  title: string;
  content: string;
  authorName: string;
  createdAt: string;
  updatedAt: string;
  postType: ForumCategory;
  replyCount: number;
  likeCount: number;
  dislikeCount: number;
  myReaction: ReactionValue;
  isPinned?: boolean;
};

export default function BuildingForumPage() {
  const params = useParams();
  const buildingId = Number(params.buildingId);

  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [search, setSearch] = useState("");
  const [blockFilter, setBlockFilter] = useState<BlockFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [sortFilter, setSortFilter] = useState<SortFilter>("latest");
  const [isLoading, setIsLoading] = useState(false);
  const [building, setBuilding] = useState<Building | null>(null);

  useEffect(() => {
    async function fetchPostsAndBuilding() {
      try {
        setIsLoading(true);

        const [forumResponse, buildingResponse] = await Promise.all([
          api.get(`/buildings/${buildingId}/forum`),
          api.get(`/buildings/${buildingId}`),
        ]);

        setPosts(forumResponse.data.items);
        setBuilding(buildingResponse.data);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    }

    if (buildingId) {
      fetchPostsAndBuilding();
    }
  }, [buildingId]);

  const blocks = useMemo(() => {
    const map = new Map<number, string>();

    posts.forEach((post) => {
      if (post.block) map.set(post.block.id, post.block.name);
    });

    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [posts]);

  const filteredPosts = useMemo(() => {
    let next = posts.filter((post) => {
      if (blockFilter === "building-wide" && post.block !== null) return false;

      if (typeof blockFilter === "number" && post.block?.id !== blockFilter) {
        return false;
      }

      if (categoryFilter !== "all" && post.postType !== categoryFilter) {
        return false;
      }

      const keyword = search.trim().toLowerCase();
      if (!keyword) return true;

      return (
        post.title.toLowerCase().includes(keyword) ||
        post.content.toLowerCase().includes(keyword) ||
        post.authorName.toLowerCase().includes(keyword) ||
        post.postType.toLowerCase().includes(keyword) ||
        (post.block?.name.toLowerCase().includes(keyword) ?? false)
      );
    });

    next = [...next].sort((a, b) => {
      if ((a.isPinned ?? false) !== (b.isPinned ?? false)) {
        return a.isPinned ? -1 : 1;
      }

      if (sortFilter === "score") {
        return b.likeCount - b.dislikeCount - (a.likeCount - a.dislikeCount);
      }

      if (sortFilter === "replies") return b.replyCount - a.replyCount;

      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });

    return next;
  }, [posts, search, blockFilter, categoryFilter, sortFilter]);

  async function handleReactToPost(postId: number, reaction: ReactionValue) {
    try {
      const response = await api.post(
        `/buildings/${buildingId}/forum/${postId}/reaction`,
        { reaction },
      );

      setPosts((prev) =>
        prev.map((post) =>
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
  }

  const buildingName = building?.name || "Building Forum";

  return (
    <main className="min-h-screen bg-[#f8fafc] px-3 pb-32 pt-4 text-black sm:px-4">
      <div className="mx-auto max-w-6xl space-y-4">
        <AppBackButton href="/map" />
        <section className="rounded-3xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-medium text-gray-500 sm:text-sm">
                Building Forum
              </p>

              <h1 className="mt-1 text-2xl font-bold leading-tight text-gray-900 sm:text-3xl">
                {buildingName}
              </h1>

              <p className="mt-2 text-sm leading-6 text-gray-600">
                Building-wide discussions and block-specific posts in one feed.
              </p>
            </div>

            <Link href={`/buildings/${buildingId}/forum/new`}>
              <button className="flex h-12 shrink-0 items-center justify-center rounded-2xl bg-black px-4 text-sm font-semibold text-white hover:bg-gray-800 sm:h-auto sm:px-5 sm:py-3">
                New
              </button>
            </Link>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
            <StatCard label="Posts" value={String(posts.length)} />
            <StatCard
              label="Building"
              value={String(posts.filter((p) => !p.block).length)}
            />
            <StatCard
              label="Blocks"
              value={String(posts.filter((p) => p.block).length)}
            />
          </div>
        </section>

        <section className="rounded-3xl border border-gray-200 bg-white p-4 shadow-sm">
          <input
            type="text"
            placeholder="Search posts, blocks, categories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-black"
          />

          <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <FilterSelect
              label="Block"
              value={String(blockFilter)}
              onChange={(value) => {
                if (value === "all") setBlockFilter("all");
                else if (value === "building-wide") {
                  setBlockFilter("building-wide");
                } else {
                  setBlockFilter(Number(value));
                }
              }}
              options={[
                { label: "All", value: "all" },
                { label: "Building-wide", value: "building-wide" },
                ...blocks.map((block) => ({
                  label: block.name,
                  value: String(block.id),
                })),
              ]}
            />

            <FilterSelect
              label="Category"
              value={categoryFilter}
              onChange={(value) => setCategoryFilter(value as CategoryFilter)}
              options={[
                { label: "All", value: "all" },
                { label: "General", value: "General" },
                { label: "Safety", value: "Safety" },
                { label: "Facilities", value: "Facilities" },
                { label: "Update", value: "Update" },
              ]}
            />

            <FilterSelect
              label="Sort"
              value={sortFilter}
              onChange={(value) => setSortFilter(value as SortFilter)}
              options={[
                { label: "Latest", value: "latest" },
                { label: "Top", value: "score" },
                { label: "Replies", value: "replies" },
              ]}
            />
          </div>
        </section>

        <section className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-200 bg-gray-50 px-4 py-3 text-sm font-medium text-gray-600">
            {isLoading ? (
              <div className="px-5 py-10 text-center text-sm text-gray-500">
                Loading posts...
              </div>
            ) : filteredPosts.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-gray-500">
                No posts match the current filters.
              </div>
            ) : (
              filteredPosts.map((post) => (
                <ForumRow
                  key={post.id}
                  buildingId={buildingId}
                  post={post}
                  handleReactToPost={handleReactToPost}
                />
              ))
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

function ForumRow({
  buildingId,
  post,
  handleReactToPost,
}: {
  buildingId: number;
  post: ForumPost;
  handleReactToPost: (postId: number, reaction: ReactionValue) => void;
}) {
  const href = post.block
    ? `/buildings/${buildingId}/blocks/${post.block.id}/forum/${post.id}`
    : `/buildings/${buildingId}/forum/${post.id}`;

  return (
    <Link
      href={href}
      className="block border-b border-gray-200 px-4 py-4 last:border-b-0 hover:bg-gray-50"
    >
      <div className="flex gap-3 sm:gap-4">
        <VoteControl post={post} onReact={handleReactToPost} />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {post.block ? (
              <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                {post.block.name}
              </span>
            ) : (
              <span className="rounded-full bg-gray-900 px-2.5 py-0.5 text-xs font-medium text-white">
                Building-wide
              </span>
            )}

            {post.isPinned && (
              <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-medium text-orange-700">
                Pinned
              </span>
            )}

            <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700">
              {post.postType}
            </span>
          </div>

          <h2 className="pl-1 mt-3 text-[15px] font-semibold leading-6 text-gray-900 sm:text-base">
            {post.title}
          </h2>

          <p className="pl-1 mt-1.5 line-clamp-2 text-sm leading-6 text-gray-600">
            {post.content}
          </p>

          <div className="pl-1 mt-2 text-xs text-gray-500 sm:text-sm">
            <div>By {post.authorName}</div>

            <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
              <span>Updated {formatDateTime(post.updatedAt)}</span>
              <span>{post.replyCount} replies</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}

function VoteControl({
  post,
  onReact,
}: {
  post: ForumPost;
  onReact: (postId: number, reaction: ReactionValue) => void;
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
        {post.likeCount - post.dislikeCount}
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

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-gray-50 p-3 sm:p-4">
      <p className="text-xs font-medium text-gray-500 sm:text-xs">{label}</p>
      <p className="mt-1.5 text-xl font-bold text-gray-900 sm:text-2xl">
        {value}
      </p>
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
    <label className="flex w-full items-center justify-between gap-2 rounded-2xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 sm:w-auto sm:min-w-[180px]">
      <span className="font-semibold text-gray-700">{label}</span>

      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-w-0 flex-1 bg-transparent text-right outline-none sm:text-left"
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
