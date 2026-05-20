"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import api from "@/src/lib/api";
import toast from "react-hot-toast";

type ForumPostDetail = {
  id: number;
  buildingId: number;
  blockId: number;
  title: string;
  content: string;
  postType: string;
  isAnonymous: boolean;
  isPinned: boolean;
  likeCount: number;
  dislikeCount: number;
  replyCount: number;
  createdAt: string;
  updatedAt: string;
  author: {
    id: number;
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
  replies: Reply[];
  myReaction: 1 | -1 | null;
};

type Reply = {
  id: number;
  parentReplyId: number | null;
  author: {
    id: number;
    name: string;
  };
  content: string;
  createdAt: string;
  children: Reply[];
  likeCount: number;
  dislikeCount: number;
  myReaction: 1 | -1 | null;
};

export default function BlockForumPostDetailPage() {
  const params = useParams();

  const buildingId = Number(params.buildingId);
  const blockId = Number(params.blockId);
  const postId = Number(params.postId);

  const [post, setPost] = useState<ForumPostDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [replyContent, setReplyContent] = useState("");
  const [replyingTo, setReplyingTo] = useState<Reply | null>(null);
  const [isReplying, setIsReplying] = useState(false);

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

  useEffect(() => {
    async function fetchPost() {
      try {
        setIsLoading(true);

        const response = await api.get(
          `/buildings/${buildingId}/blocks/${blockId}/forum/${postId}`,
        );

        setPost(response.data);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    }

    if (buildingId && blockId && postId) {
      fetchPost();
    }
  }, [buildingId, blockId, postId]);

  async function handleSubmitReply(event: React.FormEvent) {
    event.preventDefault();

    if (!replyContent.trim()) {
      toast.error("Please enter a reply.");
      return;
    }

    try {
      setIsReplying(true);

      await api.post(
        `/buildings/${buildingId}/blocks/${blockId}/forum/${postId}/replies`,
        {
          content: replyContent.trim(),
          parentReplyId: replyingTo?.id ?? null,
        },
      );

      toast.success("Reply posted.");
      setReplyContent("");
      setReplyingTo(null);

      const response = await api.get(
        `/buildings/${buildingId}/blocks/${blockId}/forum/${postId}`,
      );

      setPost(response.data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to post reply.");
    } finally {
      setIsReplying(false);
    }
  }

  async function handleReactToPost(reaction: 1 | -1) {
    if (!post) return;

    try {
      const response = await api.post(
        `/buildings/${buildingId}/blocks/${blockId}/forum/${postId}/reaction`,
        {
          reaction,
        },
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

  async function handleReactToReply(replyId: number, reaction: 1 | -1) {
    if (!post) return;

    try {
      const response = await api.post(
        `/buildings/${buildingId}/blocks/${blockId}/forum/${postId}/replies/${replyId}/reaction`,
        {
          reaction,
        },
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

      setReplyingTo((prev) => {
        if (!prev || prev.id !== replyId) return prev;

        return {
          ...prev,
          likeCount: response.data.likeCount,
          dislikeCount: response.data.dislikeCount,
          myReaction: response.data.myReaction,
        };
      });
    } catch (error) {
      console.error(error);
    }
  }

  if (isLoading) {
    return (
      <main className="min-h-screen bg-[#f8fafc] px-4 pb-24 pt-5 text-black">
        <div className="mx-auto max-w-4xl rounded-3xl bg-white p-5 shadow-sm">
          Loading post...
        </div>
      </main>
    );
  }

  if (!post) {
    return (
      <main className="min-h-screen bg-[#f8fafc] px-4 pb-24 pt-5 text-black">
        <div className="mx-auto max-w-4xl rounded-3xl bg-white p-5 shadow-sm">
          Forum post not found.
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8fafc] px-4 pb-24 pt-5 text-black">
      <div className="mx-auto max-w-4xl space-y-4">
        <Link
          href={`/buildings/${buildingId}/blocks/${blockId}/forum`}
          className="inline-flex text-sm font-medium text-gray-600 underline"
        >
          ← Back to block forum
        </Link>

        <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center gap-2">
            {post.isPinned && (
              <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
                Pinned
              </span>
            )}

            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
              {post.postType}
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-bold text-gray-900">
            {post.title}
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            {post.building.name} · {post.block.name} · By {post.author.name} ·
            Posted {formatDateTime(post.createdAt)} · Updated{" "}
            {formatDateTime(post.updatedAt)}
          </p>

          <div className="mt-5 rounded-2xl bg-gray-50 p-4">
            <p className="whitespace-pre-line text-sm leading-7 text-gray-700">
              {post.content}
            </p>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3">
            <DetailStat label="Replies" value={String(post.replyCount)} />
            <DetailStat label="Likes" value={String(post.likeCount)} />
            <DetailStat label="Category" value={post.postType} />
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <div className="flex gap-3">
              <button
                onClick={() => handleReactToPost(1)}
                className="rounded-2xl bg-black px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800"
              >
                ↑ {post.likeCount}
              </button>

              <button
                onClick={() => handleReactToPost(-1)}
                className="rounded-2xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-800 hover:bg-gray-100"
              >
                ↓ {post.dislikeCount}
              </button>
            </div>

            <Link
              href={`/buildings/${buildingId}/blocks/${blockId}/issues/new`}
            >
              <button className="rounded-2xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-800 hover:bg-gray-100">
                Report Related Issue
              </button>
            </Link>

            <Link href={`/buildings/${buildingId}/blocks/${blockId}/forum/new`}>
              <button className="rounded-2xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-800 hover:bg-gray-100">
                New Post
              </button>
            </Link>
          </div>
        </section>

        <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">Replies</h2>

            <span className="text-sm text-gray-500">
              {post.replies.length} replies
            </span>
          </div>

          {/* top-level reply form */}
          <form
            onSubmit={(e) => handleSubmitReply(e)}
            className="mt-4 rounded-2xl border border-gray-200 bg-gray-50 p-4"
          >
            <textarea
              value={replyContent}
              onChange={(e) => setReplyContent(e.target.value)}
              rows={4}
              placeholder="Write a reply..."
              className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-black"
            />

            <button
              type="submit"
              disabled={isReplying}
              className="mt-3 rounded-2xl bg-black px-5 py-3 text-sm font-semibold text-white disabled:bg-gray-400"
            >
              {isReplying ? "Posting..." : "Post Reply"}
            </button>
          </form>

          {/* replies */}
          <div className="mt-4 space-y-4">
            {post.replies.map((reply) => (
              <ReplyCard
                key={reply.id}
                reply={reply}
                replyingTo={replyingTo}
                setReplyingTo={setReplyingTo}
                replyContent={replyContent}
                setReplyContent={setReplyContent}
                handleSubmitReply={handleSubmitReply}
                onLikeReply={() => handleReactToReply(reply.id, 1)}
                onDislikeReply={() => handleReactToReply(reply.id, -1)}
              />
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

function ReplyCard({
  reply,
  replyingTo,
  setReplyingTo,
  replyContent,
  setReplyContent,
  handleSubmitReply,
  level = 0,
  onLikeReply,
  onDislikeReply,
}: {
  reply: Reply;

  replyingTo: Reply | null;
  setReplyingTo: (reply: Reply | null) => void;

  replyContent: string;
  setReplyContent: (value: string) => void;

  handleSubmitReply: (event: React.FormEvent, parentReplyId?: number) => void;

  level?: number;

  onLikeReply: (replyId: number) => void;
  onDislikeReply: (replyId: number) => void;
}) {
  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-center">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-200 text-xs font-bold text-gray-700">
          {reply.author.name.charAt(0).toUpperCase()}
        </div>

        {reply.children.length > 0 && (
          <div className="mt-1 w-px flex-1 bg-gray-300" />
        )}
      </div>

      <div className="min-w-0 flex-1 pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-semibold text-gray-900">
            {reply.author.name}
          </p>

          <span className="text-xs text-gray-500">
            {formatDateTime(reply.createdAt)}
          </span>
        </div>

        <p className="mt-2 whitespace-pre-line text-sm leading-6 text-gray-700">
          {reply.content}
        </p>

        <div className="mt-3 flex items-center gap-4 text-sm">
          <div className="mt-3 flex items-center gap-4 text-sm">
            <button
              type="button"
              onClick={() => onLikeReply(reply.id)}
              className="font-medium text-gray-500 hover:text-black"
            >
              ↑ {reply.likeCount}
            </button>

            <button
              type="button"
              onClick={() => onDislikeReply(reply.id)}
              className="font-medium text-gray-500 hover:text-black"
            >
              ↓ {reply.dislikeCount}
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
            <div className="mb-3 flex items-center justify-between rounded-xl bg-white px-3 py-2 text-sm text-gray-600">
              <span>
                Replying to <strong>{reply.author.name}</strong>
              </span>

              <button
                type="button"
                onClick={() => {
                  setReplyingTo(null);
                  setReplyContent("");
                }}
                className="text-gray-500 underline"
              >
                Cancel
              </button>
            </div>

            <textarea
              value={replyContent}
              onChange={(e) => setReplyContent(e.target.value)}
              rows={4}
              placeholder={`Reply to ${reply.author.name}`}
              className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-black"
            />

            <button
              type="submit"
              className="mt-3 rounded-2xl bg-black px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800"
            >
              Post Reply
            </button>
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
                level={level + 1}
                onLikeReply={onLikeReply}
                onDislikeReply={onDislikeReply}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
