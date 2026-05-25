"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";

import { ForumImage } from "@/src/components/forum/ForumImage";
import { ForumReplyForm } from "@/src/components/forum/ForumReplyForm";
import { StatusBadge, TypeBadge } from "@/src/components/issues/IssueBadges";
import { formatDateTime } from "@/src/lib/formatDateTime";

type IssueReply = {
  id: number;
  author: {
    id: number | null;
    name: string;
  };
  content: string;
  createdAt: string;
};

type IssueDetail = {
  id: number;
  title: string;
  description: string;
  issueType:
    | "Fire Hazard"
    | "Blocked Escape Route"
    | "Fire Equipment Problem"
    | "Electrical / Utility Risk"
    | "Structural / Facility Damage"
    | "Suspicious / Dangerous Behaviour"
    | "Environmental / Hygiene Problem"
    | "Emergency Access Obstruction"
    | "Water Leakage / Flooding"
    | "Other";
  isSolved: boolean;
  sameIssueCount: number;
  imageUrl?: string | null;
  postedAt: string;
  updatedAt: string;
  author: {
    id: number | null;
    name: string;
  };
  building: {
    id: number;
    name: string;
  };
  block: {
    id: number;
    name: string;
  };
  replies: IssueReply[];
};

const mockIssue: IssueDetail = {
  id: 101,
  title: "Smoke door left open on 12/F",
  description:
    "The smoke door near the lift lobby has been left open repeatedly during evening hours. This may affect fire compartmentation and smoke control during emergency evacuation.",
  issueType: "Fire Hazard",
  isSolved: false,
  sameIssueCount: 8,
  imageUrl:
    "https://images.unsplash.com/photo-1504208434309-cb69f4fe52b0?w=1200&q=80&auto=format&fit=crop",
  postedAt: "2026-04-20T10:30:00",
  updatedAt: "2026-04-26T14:20:00",
  author: {
    id: null,
    name: "Anonymous",
  },
  building: {
    id: 69,
    name: "Tai Wo Estate",
  },
  block: {
    id: 1512,
    name: "Fook Wo House",
  },
  replies: [
    {
      id: 1,
      author: {
        id: 6,
        name: "harry",
      },
      content:
        "I saw this yesterday too. The door was still open at around 8pm.",
      createdAt: "2026-04-21T19:40:00",
    },
  ],
};

export default function BlockIssueDetailPage() {
  const params = useParams();

  const buildingId = String(params.buildingId);
  const blockId = String(params.blockId);

  const [issue, setIssue] = useState<IssueDetail>(mockIssue);
  const [replyContent, setReplyContent] = useState("");
  const [isReplying, setIsReplying] = useState(false);
  const [hasConfirmed, setHasConfirmed] = useState(false);

  function handleSameIssue() {
    setIssue((prev) => ({
      ...prev,
      sameIssueCount: hasConfirmed
        ? Math.max(0, prev.sameIssueCount - 1)
        : prev.sameIssueCount + 1,
    }));

    setHasConfirmed((prev) => !prev);
  }

  function handleToggleSolved() {
    setIssue((prev) => ({
      ...prev,
      isSolved: !prev.isSolved,
      updatedAt: new Date().toISOString(),
    }));
  }

  function handleSubmitReply(event: React.FormEvent) {
    event.preventDefault();

    const content = replyContent.trim();
    if (!content) return;

    setIsReplying(true);

    setIssue((prev) => ({
      ...prev,
      replies: [
        ...prev.replies,
        {
          id: Date.now(),
          author: {
            id: 6,
            name: "Current User",
          },
          content,
          createdAt: new Date().toISOString(),
        },
      ],
      updatedAt: new Date().toISOString(),
    }));

    setReplyContent("");
    setIsReplying(false);
  }

  return (
    <main className="min-h-screen bg-[#f8fafc] px-4 pb-32 pt-5 text-black">
      <div className="mx-auto max-w-4xl space-y-4">
        <Link
          href={`/buildings/${buildingId}/blocks/${blockId}/issues`}
          className="inline-flex items-center gap-2 rounded-xl px-2 py-1 text-sm font-medium text-gray-600 transition hover:bg-gray-100 hover:text-black"
        >
          <BackIcon />
          <span>Back to block issues</span>
        </Link>

        <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <AuthorHeader issue={issue} />

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <StatusBadge isSolved={issue.isSolved} />
                <TypeBadge type={issue.issueType} />
              </div>

              <h1 className="mt-4 text-3xl font-bold leading-tight text-gray-900">
                {issue.title}
              </h1>
            </div>

            <button
              type="button"
              onClick={handleToggleSolved}
              className={`shrink-0 rounded-2xl px-4 py-2.5 text-sm font-semibold transition ${
                issue.isSolved
                  ? "border border-gray-300 bg-white text-gray-800 hover:bg-gray-100"
                  : "bg-green-50 text-green-700 ring-1 ring-green-200 hover:bg-green-100"
              }`}
            >
              {issue.isSolved ? "Reopen" : "Mark solved"}
            </button>
          </div>

          {issue.imageUrl && (
            <ForumImage imageSrc={issue.imageUrl} alt={issue.title} />
          )}

          <div className="mt-5 rounded-2xl bg-gray-50 p-4">
            <p className="whitespace-pre-line text-sm leading-7 text-gray-700">
              {issue.description}
            </p>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3">
            <IssueStat
              label="Status"
              value={issue.isSolved ? "Solved" : "Open"}
            />
            <IssueStat label="Confirmed" value={String(issue.sameIssueCount)} />
            <IssueStat label="Replies" value={String(issue.replies.length)} />
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <button
              type="button"
              onClick={handleSameIssue}
              className={`group rounded-2xl border px-4 py-4 text-left transition ${
                hasConfirmed
                  ? "border-orange-200 bg-orange-50"
                  : "border-gray-200 bg-white hover:bg-gray-50"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full ${
                    hasConfirmed
                      ? "bg-orange-100 text-orange-700"
                      : "bg-gray-100 text-gray-700 group-hover:bg-gray-200"
                  }`}
                >
                  <CheckIcon />
                </div>

                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    Same Issue
                  </p>
                  <p className="text-xs text-gray-500">
                    {hasConfirmed ? "Confirmed by you" : "Confirm this report"}
                  </p>
                </div>
              </div>
            </button>

            <Link
              href={`/reports/new?buildingId=${buildingId}&blockId=${blockId}&duplicateIssueId=${issue.id}`}
              className="rounded-2xl border border-gray-200 bg-white px-4 py-4 transition hover:bg-gray-50"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-700">
                  <PlusIcon />
                </div>

                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    Follow-up
                  </p>
                  <p className="text-xs text-gray-500">Add more evidence</p>
                </div>
              </div>
            </Link>

            <Link
              href={`/buildings/${buildingId}/blocks/${blockId}/forum/new`}
              className="rounded-2xl border border-gray-200 bg-white px-4 py-4 transition hover:bg-gray-50"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-50 text-purple-700">
                  <ChatIcon />
                </div>

                <div>
                  <p className="text-sm font-semibold text-gray-900">Discuss</p>
                  <p className="text-xs text-gray-500">Open forum post</p>
                </div>
              </div>
            </Link>
          </div>
        </section>

        <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">Replies</h2>

            <span className="text-sm text-gray-500">
              {issue.replies.length} replies
            </span>
          </div>

          <ForumReplyForm
            value={replyContent}
            onChange={setReplyContent}
            onSubmit={handleSubmitReply}
            isSubmitting={isReplying}
            placeholder="Share an update, follow-up, or management response..."
            submitLabel="Post Reply"
          />

          <div className="mt-5 space-y-4">
            {issue.replies.length === 0 ? (
              <div className="rounded-2xl bg-gray-50 p-4 text-sm text-gray-500">
                No replies yet.
              </div>
            ) : (
              issue.replies.map((reply) => (
                <IssueReplyCard key={reply.id} reply={reply} />
              ))
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

function AuthorHeader({ issue }: { issue: IssueDetail }) {
  return (
    <div className="flex items-center gap-3">
      {issue.author.id ? (
        <Link href={`/users/${issue.author.id}`}>
          <Avatar name={issue.author.name} />
        </Link>
      ) : (
        <Avatar name={issue.author.name} />
      )}

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          {issue.author.id ? (
            <Link
              href={`/users/${issue.author.id}`}
              className="text-sm font-semibold text-gray-900 hover:underline"
            >
              {issue.author.name}
            </Link>
          ) : (
            <span className="text-sm font-semibold text-gray-900">
              {issue.author.name}
            </span>
          )}

          <span className="text-xs text-gray-500">
            {formatDateTime(issue.postedAt)}
          </span>
        </div>

        <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-gray-500">
          <Link
            href={`/buildings/${issue.building.id}/issues`}
            className="hover:text-black hover:underline"
          >
            {issue.building.name}
          </Link>

          <span>→</span>

          <Link
            href={`/buildings/${issue.building.id}/blocks/${issue.block.id}/issues`}
            className="hover:text-black hover:underline"
          >
            {issue.block.name}
          </Link>

          <span>→</span>

          <span>Issue</span>

          <span>·</span>

          <span>Updated {formatDateTime(issue.updatedAt)}</span>
        </div>
      </div>
    </div>
  );
}

function IssueReplyCard({ reply }: { reply: IssueReply }) {
  return (
    <div className="flex gap-3 rounded-2xl border border-gray-200 bg-gray-50 p-4">
      {reply.author.id ? (
        <Link href={`/users/${reply.author.id}`}>
          <Avatar name={reply.author.name} size="sm" />
        </Link>
      ) : (
        <Avatar name={reply.author.name} size="sm" />
      )}

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          {reply.author.id ? (
            <Link
              href={`/users/${reply.author.id}`}
              className="text-sm font-semibold text-gray-900 hover:underline"
            >
              {reply.author.name}
            </Link>
          ) : (
            <span className="text-sm font-semibold text-gray-900">
              {reply.author.name}
            </span>
          )}

          <span className="text-xs text-gray-500">
            {formatDateTime(reply.createdAt)}
          </span>
        </div>

        <p className="mt-2 whitespace-pre-line text-sm leading-6 text-gray-700">
          {reply.content}
        </p>
      </div>
    </div>
  );
}

function Avatar({ name, size = "md" }: { name: string; size?: "sm" | "md" }) {
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full bg-gray-200 font-bold text-gray-700 transition hover:bg-gray-300 ${
        size === "sm" ? "h-8 w-8 text-xs" : "h-11 w-11 text-sm"
      }`}
    >
      {name.charAt(0).toUpperCase()}
    </div>
  );
}

function IssueStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-gray-50 p-4">
      <p className="text-xs font-medium text-gray-500">{label}</p>
      <p className="mt-2 text-sm font-semibold text-gray-900">{value}</p>
    </div>
  );
}

function BackIcon() {
  return (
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
  );
}

function CheckIcon() {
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
      <path d="M20 6 9 17l-5-5" />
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

function ChatIcon() {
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
      <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" />
    </svg>
  );
}
