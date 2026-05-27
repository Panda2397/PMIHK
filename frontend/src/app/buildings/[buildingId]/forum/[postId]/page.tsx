"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import api from "@/src/lib/api";
import { ForumPostDetail, ReactionValue, Reply } from "@/src/types/forum";

export default function BuildingForumPostDetailPage() {
  const params = useParams();

  const buildingId = Number(params.buildingId);
  const postId = Number(params.postId);

  const [post, setPost] = useState<ForumPostDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [replyingTo, setReplyingTo] = useState<Reply | null>(null);
  const [isReplying, setIsReplying] = useState(false);

  const [newReplyContent, setNewReplyContent] = useState("");
  const [inlineReplyContent, setInlineReplyContent] = useState("");

  useEffect(() => {
    async function fetchPost() {
      try {
        setIsLoading(true);

        const response = await api.get(
          `/buildings/${buildingId}/forum/${postId}`,
        );

        setPost(response.data);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    }

    if (buildingId && postId) fetchPost();
  }, [buildingId, postId]);

  async function handleReactToPost(reaction: ReactionValue) {
    if (!post) return;

    try {
      const response = await api.post(
        `/buildings/${buildingId}/forum/${postId}/reaction`,
        { reaction },
      );

      setPost((prev) =>
        prev
          ? {
              ...prev,
              likeCount: response.data.likeCount,
              dislikeCount: response.data.dislikeCount,
              myReaction: response.data.myReaction,
            }
          : prev,
      );
    } catch (error) {
      console.error(error);
    }
  }

  async function handleSubmitReply(
    event: React.FormEvent,
    parentReplyId?: number,
  ) {
    event.preventDefault();

    const content = parentReplyId
      ? inlineReplyContent.trim()
      : newReplyContent.trim();

    if (!content) return;

    try {
      setIsReplying(true);

      await api.post(`/buildings/${buildingId}/forum/${postId}/replies`, {
        content: content,
        parentReplyId: parentReplyId ?? null,
      });

      setNewReplyContent("");
      setInlineReplyContent("");
      setReplyingTo(null);

      const response = await api.get(
        `/buildings/${buildingId}/forum/${postId}`,
      );
      setPost(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setIsReplying(false);
    }
  }

  async function handleReactToReply(replyId: number, reaction: ReactionValue) {
    try {
      const response = await api.post(
        `/buildings/${buildingId}/forum/${postId}/replies/${replyId}/reaction`,
        { reaction },
      );

      setPost((prev) => {
        if (!prev) return prev;

        return {
          ...prev,
          replies: updateReplyTree(prev.replies, replyId, (reply) => ({
            ...reply,
            likeCount: response.data.likeCount,
            dislikeCount: response.data.dislikeCount,
            myReaction: response.data.myReaction,
          })),
        };
      });
    } catch (error) {
      console.error(error);
    }
  }

  if (isLoading) {
    return (
      <main className="min-h-screen bg-[#f8fafc] px-4 py-5 text-black">
        <div className="mx-auto max-w-4xl rounded-3xl bg-white p-5">
          Loading post...
        </div>
      </main>
    );
  }

  if (!post) {
    return (
      <main className="min-h-screen bg-[#f8fafc] px-4 py-5 text-black">
        <div className="mx-auto max-w-4xl rounded-3xl bg-white p-5">
          Post not found.
        </div>
      </main>
    );
  }

  const imageSrc = post.imageUrl
    ? `${api.defaults.baseURL?.replace("/api/v1", "")}${post.imageUrl}`
    : null;

  return (
    <main className="min-h-screen bg-[#f8fafc] px-4 pb-32 pt-5 text-black">
      <div className="mx-auto max-w-4xl space-y-4">
        <Link
          href={`/buildings/${buildingId}/forum`}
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
          Back to building forum
        </Link>

        <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-3">
                {post.author.id ? (
                  <Link href={`/users/${post.author.id}`}>
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gray-200 text-sm font-bold text-gray-700 hover:bg-gray-300">
                      {post.author.name.charAt(0).toUpperCase()}
                    </div>
                  </Link>
                ) : (
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gray-200 text-sm font-bold text-gray-700">
                    {post.author.name.charAt(0).toUpperCase()}
                  </div>
                )}

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    {post.author.id ? (
                      <Link
                        href={`/users/${post.author.id}`}
                        className="text-sm font-semibold text-gray-900 hover:underline"
                      >
                        {post.author.name}
                      </Link>
                    ) : (
                      <span className="text-sm font-semibold text-gray-900">
                        {post.author.name}
                      </span>
                    )}

                    <span className="text-xs text-gray-500">
                      {formatDateTime(post.createdAt)}
                    </span>

                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-700">
                      {post.postType}
                    </span>
                  </div>

                  <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-gray-500">
                    <Link
                      href={`/buildings/${buildingId}/forum`}
                      className="hover:text-black hover:underline"
                    >
                      {post.building.name}
                    </Link>

                    {/* {post.block?.id && (
                      <>
                        <span>·</span>
                        <Link
                          href={`/buildings/${buildingId}/blocks/${post.block.id}/forum`}
                          className="hover:text-black hover:underline"
                        >
                          {post.block.name}
                        </Link>
                      </>
                    )} */}

                    <span>·</span>
                    <span>Updated {formatDateTime(post.updatedAt)}</span>
                  </div>
                </div>
              </div>

              <h1 className="mt-5 text-3xl font-bold leading-tight text-gray-900">
                {post.title}
              </h1>
            </div>
          </div>

          {imageSrc && (
            <div className="mt-5 overflow-hidden rounded-3xl border border-gray-200 bg-black/5">
              <img
                src={imageSrc}
                alt={post.title}
                className="max-h-[520px] w-full object-contain"
              />
            </div>
          )}

          <div className="mt-5 rounded-2xl bg-gray-50 p-4">
            <p className="whitespace-pre-line text-sm leading-7 text-gray-700">
              {post.content}
            </p>
          </div>

          <div className="mt-5 flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-full bg-gray-100 px-2 py-1">
              <button
                type="button"
                onClick={() => handleReactToPost(1)}
                className={`flex h-8 w-8 items-center justify-center rounded-full transition ${
                  post.myReaction === 1
                    ? "bg-orange-100 text-orange-600"
                    : "text-gray-500 hover:bg-gray-200"
                }`}
              >
                <ArrowIcon />
              </button>

              <span className="min-w-[2rem] text-center text-sm font-semibold text-gray-800">
                {post.likeCount - post.dislikeCount}
              </span>

              <button
                type="button"
                onClick={() => handleReactToPost(-1)}
                className={`flex h-8 w-8 items-center justify-center rounded-full transition ${
                  post.myReaction === -1
                    ? "bg-blue-100 text-blue-600"
                    : "text-gray-500 hover:bg-gray-200"
                }`}
              >
                <ArrowIcon className="rotate-180" />
              </button>
            </div>

            <span className="text-sm text-gray-500">
              {post.replyCount} replies
            </span>
          </div>
        </section>

        <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">Replies</h2>

            <span className="text-sm text-gray-500">
              {post.replies.length} replies
            </span>
          </div>

          <form
            onSubmit={(event) => handleSubmitReply(event)}
            className="mt-4 rounded-2xl border border-gray-200 bg-gray-50 p-4"
          >
            <textarea
              value={newReplyContent}
              onChange={(event) => setNewReplyContent(event.target.value)}
              rows={4}
              placeholder="Write a reply..."
              className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-black"
            />

            <button
              type="submit"
              disabled={isReplying}
              className="mt-3 rounded-2xl bg-black px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800 disabled:bg-gray-400"
            >
              {isReplying ? "Posting..." : "Post Reply"}
            </button>
          </form>

          <div className="mt-5 space-y-4">
            {post.replies.length === 0 ? (
              <div className="rounded-2xl bg-gray-50 p-4 text-sm text-gray-500">
                No replies yet.
              </div>
            ) : (
              post.replies.map((reply) => (
                <ReplyCard
                  key={reply.id}
                  reply={reply}
                  replyingTo={replyingTo}
                  setReplyingTo={setReplyingTo}
                  replyContent={inlineReplyContent}
                  setReplyContent={setInlineReplyContent}
                  handleSubmitReply={handleSubmitReply}
                  onReactReply={handleReactToReply}
                />
              ))
            )}
          </div>
        </section>
      </div>
    </main>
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

function updateReplyTree(
  replies: Reply[],
  replyId: number,
  update: (reply: Reply) => Reply,
): Reply[] {
  return replies.map((reply) => {
    if (reply.id === replyId) {
      return update(reply);
    }

    return {
      ...reply,
      children: updateReplyTree(reply.children, replyId, update),
    };
  });
}

function ReplyCard({
  reply,
  replyingTo,
  setReplyingTo,
  replyContent,
  setReplyContent,
  handleSubmitReply,
  onReactReply,
}: {
  reply: Reply;
  replyingTo: Reply | null;
  setReplyingTo: (reply: Reply | null) => void;
  replyContent: string;
  setReplyContent: (value: string) => void;
  handleSubmitReply: (event: React.FormEvent, parentReplyId?: number) => void;
  onReactReply: (replyId: number, reaction: ReactionValue) => void;
}) {
  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-center">
        {reply.author.id ? (
          <Link href={`/users/${reply.author.id}`}>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-300">
              {reply.author.name.charAt(0).toUpperCase()}
            </div>
          </Link>
        ) : (
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-200 text-xs font-bold text-gray-700">
            {reply.author.name.charAt(0).toUpperCase()}
          </div>
        )}

        {reply.children.length > 0 && (
          <div className="mt-1 w-px flex-1 bg-gray-300" />
        )}
      </div>

      <div className="min-w-0 flex-1 pb-4">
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

        <div className="mt-3 flex items-center gap-3 text-sm">
          <button
            type="button"
            onClick={() => onReactReply(reply.id, 1)}
            className={`flex h-8 w-8 items-center justify-center rounded-full transition ${
              reply.myReaction === 1
                ? "bg-orange-100 text-orange-600"
                : "text-gray-500 hover:bg-gray-200"
            }`}
          >
            <ArrowIcon />
          </button>

          <span className="min-w-[2rem] text-center text-sm font-semibold text-gray-800">
            {reply.likeCount - reply.dislikeCount}
          </span>

          <button
            type="button"
            onClick={() => onReactReply(reply.id, -1)}
            className={`flex h-8 w-8 items-center justify-center rounded-full transition ${
              reply.myReaction === -1
                ? "bg-blue-100 text-blue-600"
                : "text-gray-500 hover:bg-gray-200"
            }`}
          >
            <ArrowIcon className="rotate-180" />
          </button>

          <button
            type="button"
            onClick={() => {
              setReplyingTo(reply);
              setReplyContent("");
            }}
            className="font-medium text-gray-500 hover:text-black"
          >
            Reply
          </button>
        </div>

        {replyingTo?.id === reply.id && (
          <form
            onSubmit={(event) => handleSubmitReply(event, reply.id)}
            className="mt-4 rounded-2xl border border-gray-200 bg-gray-50 p-4"
          >
            <textarea
              value={replyContent}
              onChange={(event) => setReplyContent(event.target.value)}
              rows={3}
              placeholder={`Reply to ${reply.author.name}`}
              className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-black"
            />

            <div className="mt-3 flex gap-2">
              <button
                type="submit"
                className="rounded-2xl bg-black px-4 py-2 text-sm font-semibold text-white"
              >
                Reply
              </button>

              <button
                type="button"
                onClick={() => {
                  setReplyingTo(null);
                  setReplyContent("");
                }}
                className="rounded-2xl border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {reply.children.length > 0 && (
          <div className="mt-4 space-y-4 border-l border-gray-200 pl-4">
            {reply.children.map((child) => (
              <ReplyCard
                key={child.id}
                reply={child}
                replyingTo={replyingTo}
                setReplyingTo={setReplyingTo}
                replyContent={replyContent}
                setReplyContent={setReplyContent}
                handleSubmitReply={handleSubmitReply}
                onReactReply={onReactReply}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
