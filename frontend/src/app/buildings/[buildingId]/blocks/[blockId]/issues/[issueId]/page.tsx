"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import api from "@/src/lib/api";
import { ForumImage } from "@/src/components/forum/ForumImage";
import { ForumReplyForm } from "@/src/components/forum/ForumReplyForm";
import { StatusBadge, TypeBadge } from "@/src/components/issues/IssueBadges";
import { formatDateTime } from "@/src/lib/formatDateTime";
import type { IssueType } from "@/src/types/issues";

type IssueReply = {
  id: number;
  author: {
    id: number | null;
    name: string;
  };
  content: string;
  createdAt: string;
};

type LinkedIssue = {
  id: number;
  title: string;
  issueType: IssueType;
  isSolved: boolean;
  postedAt: string;
};

type IssueDetail = {
  id: number;
  buildingId: number;
  blockId: number;
  title: string;
  description: string;
  issueType: IssueType;
  urgency: "Low" | "Medium" | "High";
  locationNote?: string | null;
  isSolved: boolean;
  sameIssueCount: number;
  myConfirmation: boolean;
  imageUrl?: string | null;
  parentIssueId?: number | null;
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
  followUpIssues: LinkedIssue[];
};

export default function BlockIssueDetailPage() {
  const params = useParams();

  const buildingId = Number(params.buildingId);
  const blockId = Number(params.blockId);
  const issueId = Number(params.issueId);

  const [issue, setIssue] = useState<IssueDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [replyContent, setReplyContent] = useState("");
  const [isReplying, setIsReplying] = useState(false);
  const [isUpdatingSameIssue, setIsUpdatingSameIssue] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const imageSrc = issue?.imageUrl
    ? `${api.defaults.baseURL?.replace("/api/v1", "")}${issue.imageUrl}`
    : null;

  useEffect(() => {
    async function fetchIssue() {
      try {
        setIsLoading(true);

        const response = await api.get(
          `/buildings/${buildingId}/blocks/${blockId}/issues/${issueId}`,
        );

        setIssue(response.data);
      } catch (error) {
        console.error(error);
        toast.error("Failed to load issue.");
      } finally {
        setIsLoading(false);
      }
    }

    if (buildingId && blockId && issueId) {
      fetchIssue();
    }
  }, [buildingId, blockId, issueId]);

  async function refreshIssue() {
    const response = await api.get(
      `/buildings/${buildingId}/blocks/${blockId}/issues/${issueId}`,
    );

    setIssue(response.data);
  }

  async function handleSameIssue() {
    if (!issue) return;

    try {
      setIsUpdatingSameIssue(true);

      const response = await api.post(
        `/buildings/${buildingId}/blocks/${blockId}/issues/${issue.id}/same`,
      );

      setIssue((prev) =>
        prev
          ? {
              ...prev,
              sameIssueCount: response.data.sameIssueCount,
              myConfirmation: response.data.myConfirmation,
            }
          : prev,
      );
    } catch (error) {
      console.error(error);
      toast.error("Failed to update confirmation.");
    } finally {
      setIsUpdatingSameIssue(false);
    }
  }

  async function handleToggleSolved() {
    if (!issue) return;

    try {
      setIsUpdatingStatus(true);

      const response = await api.post(
        `/buildings/${buildingId}/blocks/${blockId}/issues/${issue.id}/status`,
        {
          isSolved: !issue.isSolved,
        },
      );

      setIssue((prev) =>
        prev
          ? {
              ...prev,
              isSolved: response.data.isSolved,
              updatedAt: response.data.updatedAt,
            }
          : prev,
      );

      toast.success(response.data.isSolved ? "Marked solved." : "Reopened.");
    } catch (error) {
      console.error(error);
      toast.error("Failed to update issue status.");
    } finally {
      setIsUpdatingStatus(false);
    }
  }

  async function handleSubmitReply(event: React.FormEvent) {
    event.preventDefault();

    const content = replyContent.trim();

    if (!content) {
      toast.error("Please enter a reply.");
      return;
    }

    try {
      setIsReplying(true);

      await api.post(
        `/buildings/${buildingId}/blocks/${blockId}/issues/${issueId}/replies`,
        {
          content,
        },
      );

      setReplyContent("");
      toast.success("Reply posted.");
      await refreshIssue();
    } catch (error) {
      console.error(error);
      toast.error("Failed to post reply.");
    } finally {
      setIsReplying(false);
    }
  }

  if (isLoading) {
    return (
      <main className="min-h-screen bg-[#f8fafc] px-4 pb-32 pt-5 text-black">
        <div className="mx-auto max-w-4xl rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          Loading issue...
        </div>
      </main>
    );
  }

  if (!issue) {
    return (
      <main className="min-h-screen bg-[#f8fafc] px-4 pb-32 pt-5 text-black">
        <div className="mx-auto max-w-4xl rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          Issue not found.
        </div>
      </main>
    );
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

                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    issue.urgency === "High"
                      ? "bg-red-100 text-red-700"
                      : issue.urgency === "Medium"
                        ? "bg-orange-100 text-orange-700"
                        : "bg-green-100 text-green-700"
                  }`}
                >
                  {issue.urgency} urgency
                </span>
              </div>

              <h1 className="mt-4 text-3xl font-bold leading-tight text-gray-900">
                {issue.title}
              </h1>

              {issue.locationNote && (
                <p className="mt-2 text-sm text-gray-500">
                  Location: {issue.locationNote}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handleToggleSolved}
              disabled={isUpdatingStatus}
              className={`shrink-0 rounded-2xl px-4 py-2.5 text-sm font-semibold transition disabled:opacity-60 ${
                issue.isSolved
                  ? "border border-gray-300 bg-white text-gray-800 hover:bg-gray-100"
                  : "bg-green-50 text-green-700 ring-1 ring-green-200 hover:bg-green-100"
              }`}
            >
              {issue.isSolved ? "Reopen" : "Mark solved"}
            </button>
          </div>

          {imageSrc && <ForumImage imageSrc={imageSrc} alt={issue.title} />}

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
              disabled={isUpdatingSameIssue}
              className={`group rounded-2xl border px-4 py-4 text-left transition disabled:opacity-60 ${
                issue.myConfirmation
                  ? "border-orange-200 bg-orange-50"
                  : "border-gray-200 bg-white hover:bg-gray-50"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full ${
                    issue.myConfirmation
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
                    {issue.myConfirmation
                      ? "Confirmed by you"
                      : `${issue.sameIssueCount} confirmations`}
                  </p>
                </div>
              </div>
            </button>

            <Link
              href={`/buildings/${buildingId}/blocks/${blockId}/issues/new?parentIssueId=${issue.id}`}
              className="rounded-2xl border border-gray-200 bg-white px-4 py-4 transition hover:bg-gray-50"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-700">
                  <PlusIcon />
                </div>

                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    Follow-up Issue
                  </p>
                  <p className="text-xs text-gray-500">Create linked issue</p>
                </div>
              </div>
            </Link>

            <button
              type="button"
              onClick={() => setShowConfirmationModal(true)}
              className="rounded-2xl border border-gray-200 bg-white px-4 py-4 text-left transition hover:bg-gray-50"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-50 text-orange-700">
                  📷
                </div>

                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    Confirm with Photo
                  </p>
                  <p className="text-xs text-gray-500">
                    View or upload evidence
                  </p>
                </div>
              </div>
            </button>
          </div>

          {issue.followUpIssues.length > 0 && (
            <section className="mt-5 rounded-2xl bg-gray-50 p-4">
              <p className="text-sm font-semibold text-gray-900">
                Linked Follow-up Issues
              </p>

              <div className="mt-3 space-y-2">
                {issue.followUpIssues.map((item) => (
                  <Link
                    key={item.id}
                    href={`/buildings/${buildingId}/blocks/${blockId}/issues/${item.id}`}
                    className="block rounded-2xl border border-gray-200 bg-white p-3 transition hover:bg-gray-50"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge isSolved={item.isSolved} />
                      <TypeBadge type={item.issueType} />
                    </div>

                    <p className="mt-2 text-sm font-semibold text-gray-900">
                      {item.title}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      Posted {formatDateTime(item.postedAt)}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}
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

        {showConfirmationModal && issue && (
          <IssueConfirmationModal
            buildingId={buildingId}
            blockId={blockId}
            issueId={issue.id}
            onClose={() => setShowConfirmationModal(false)}
            onSubmitted={(sameIssueCount) => {
              setIssue((prev) =>
                prev
                  ? {
                      ...prev,
                      sameIssueCount,
                      myConfirmation: true,
                    }
                  : prev,
              );
            }}
          />
        )}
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

function IssueConfirmationModal({
  buildingId,
  blockId,
  issueId,
  onClose,
  onSubmitted,
}: {
  buildingId: number;
  blockId: number;
  issueId: number;
  onClose: () => void;
  onSubmitted: (sameIssueCount: number) => void;
}) {
  const [items, setItems] = useState<
    Array<{
      id: number;
      note: string | null;
      imageUrl: string | null;
      createdAt: string;
      author: {
        id: number;
        name: string;
      };
    }>
  >([]);

  const [note, setNote] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchConfirmations();
  }, []);

  async function fetchConfirmations() {
    const response = await api.get(
      `/buildings/${buildingId}/blocks/${blockId}/issues/${issueId}/confirmations`,
    );

    setItems(response.data.items);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    try {
      setIsSubmitting(true);

      const formData = new FormData();
      formData.append("note", note.trim());

      if (imageFile) {
        formData.append("image", imageFile);
      }

      const response = await api.post(
        `/buildings/${buildingId}/blocks/${blockId}/issues/${issueId}/confirmations`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );

      toast.success("Confirmation submitted.");
      onSubmitted(response.data.sameIssueCount);

      setNote("");
      setImageFile(null);
      await fetchConfirmations();
    } catch (error) {
      console.error(error);
      toast.error("Failed to submit confirmation.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function toImageSrc(imageUrl: string) {
    return `${api.defaults.baseURL?.replace("/api/v1", "")}${imageUrl}`;
  }

  return (
    <div className="fixed inset-0 z-[3000] flex items-end justify-center bg-black/40 px-4 pb-4 sm:items-center sm:pb-0">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-gray-500">
              Same Issue Evidence
            </p>
            <h2 className="mt-1 text-2xl font-bold text-gray-900">
              Confirm with Photo
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-gray-100 px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-200"
          >
            ✕
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-5 rounded-2xl border border-gray-200 bg-gray-50 p-4"
        >
          <textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            rows={3}
            placeholder="Add a short note, e.g. Same issue seen on 13/F today..."
            className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-black"
          />

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => setImageFile(event.target.files?.[0] ?? null)}
            className="mt-3 block w-full text-sm text-gray-600"
          />

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-3 rounded-2xl bg-black px-5 py-3 text-sm font-semibold text-white disabled:bg-gray-400"
          >
            {isSubmitting ? "Submitting..." : "Submit Confirmation"}
          </button>
        </form>

        <div className="mt-5 space-y-3">
          {items.length === 0 ? (
            <div className="rounded-2xl bg-gray-50 p-4 text-sm text-gray-500">
              No confirmation photos yet.
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-gray-200 bg-white p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-gray-900">
                    {item.author.name}
                  </p>

                  <p className="text-xs text-gray-500">
                    {formatDateTime(item.createdAt)}
                  </p>
                </div>

                {item.note && (
                  <p className="mt-2 whitespace-pre-line text-sm leading-6 text-gray-700">
                    {item.note}
                  </p>
                )}

                {item.imageUrl && (
                  <div className="mt-3 overflow-hidden rounded-2xl border border-gray-200 bg-black/5">
                    <img
                      src={toImageSrc(item.imageUrl)}
                      alt="Issue confirmation evidence"
                      className="max-h-[360px] w-full object-contain"
                    />
                  </div>
                )}
              </div>
            ))
          )}
        </div>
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
