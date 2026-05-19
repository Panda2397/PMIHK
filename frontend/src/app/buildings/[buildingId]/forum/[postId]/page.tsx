"use client";

import Link from "next/link";

type Reply = {
  id: number;
  authorName: string;
  content: string;
  createdAt: string;
};

export default function BuildingForumPostDetailPage() {
  const buildingId = "1";
  const buildingName = "Tai Po Estate";

  const post = {
    id: 201,
    title: "Smoke door on 12/F is still left open often",
    content:
      "I noticed the smoke door near the lift lobby is still being kept open in the evening. Has anyone reported this recently? This may affect smoke control in an emergency and seems to happen repeatedly during busy hours.",
    authorName: "Resident A",
    createdAt: "2026-04-25T18:20:00",
    updatedAt: "2026-04-27T10:10:00",
    category: "Fire Safety",
    replyCount: 8,
    likeCount: 12,
    isPinned: true,
  };

  const replies: Reply[] = [
    {
      id: 1,
      authorName: "Resident B",
      content:
        "I saw the same issue yesterday around 8pm. It was still open when I passed by the lift lobby.",
      createdAt: "2026-04-26T09:30:00",
    },
    {
      id: 2,
      authorName: "Resident C",
      content:
        "I think this has already been reported in the issue page. Maybe we should submit a follow-up if it still happens.",
      createdAt: "2026-04-26T12:45:00",
    },
    {
      id: 3,
      authorName: "Resident D",
      content:
        "It would help if someone could attach a recent photo and indicate the exact floor location again.",
      createdAt: "2026-04-27T08:15:00",
    },
  ];

  return (
    <main className="min-h-screen bg-[#f8fafc] px-4 pb-24 pt-5 text-black">
      <div className="mx-auto max-w-4xl space-y-4">
        <Link
          href={`/buildings/${buildingId}/forum`}
          className="inline-flex text-sm font-medium text-gray-600 underline"
        >
          ← Back to building forum
        </Link>

        <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center gap-2">
            {post.isPinned && (
              <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
                Pinned
              </span>
            )}

            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
              {post.category}
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-bold text-gray-900">
            {post.title}
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            {buildingName} · By {post.authorName} · Posted{" "}
            {formatDateTime(post.createdAt)} · Updated{" "}
            {formatDateTime(post.updatedAt)}
          </p>

          <div className="mt-5 rounded-2xl bg-gray-50 p-4">
            <p className="text-sm leading-7 text-gray-700">{post.content}</p>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3">
            <DetailStat label="Replies" value={String(post.replyCount)} />
            <DetailStat label="Likes" value={String(post.likeCount)} />
            <DetailStat label="Category" value={post.category} />
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button className="rounded-2xl bg-black px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800">
              Like Post
            </button>

            <Link
              href={`/reports/new?buildingId=${buildingId}&buildingName=${encodeURIComponent(buildingName)}`}
            >
              <button className="rounded-2xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-800 hover:bg-gray-100">
                Report Related Issue
              </button>
            </Link>

            <Link href={`/buildings/${buildingId}/forum/new`}>
              <button className="rounded-2xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-800 hover:bg-gray-100">
                Reply with New Post
              </button>
            </Link>
          </div>
        </section>

        <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">Replies</h2>
            <span className="text-sm text-gray-500">
              {replies.length} replies
            </span>
          </div>

          <div className="mt-4 space-y-3">
            {replies.map((reply) => (
              <div
                key={reply.id}
                className="rounded-2xl border border-gray-200 bg-gray-50 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-gray-900">
                    {reply.authorName}
                  </p>
                  <p className="text-xs text-gray-500">
                    {formatDateTime(reply.createdAt)}
                  </p>
                </div>

                <p className="mt-3 text-sm leading-6 text-gray-700">
                  {reply.content}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

function DetailStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-gray-50 p-4">
      <p className="text-xs font-medium text-gray-500">{label}</p>
      <p className="mt-2 text-sm font-semibold text-gray-900">{value}</p>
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
