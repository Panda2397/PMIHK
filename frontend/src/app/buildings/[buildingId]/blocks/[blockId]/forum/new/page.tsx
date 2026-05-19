"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

type ForumCategory =
  | "General"
  | "Fire Safety"
  | "Building Facilities"
  | "Follow-up"
  | "Emergency Update";

const forumCategories: ForumCategory[] = [
  "General",
  "Fire Safety",
  "Building Facilities",
  "Follow-up",
  "Emergency Update",
];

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

export default function NewBlockForumPostPage() {
  const params = useParams();
  const router = useRouter();

  const buildingId = Number(params.buildingId);
  const blockId = Number(params.blockId);

  const [category, setCategory] = useState<ForumCategory>("General");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [block, setBlock] = useState<BlockDetail | null>(null);

  useEffect(() => {
    async function fetchBlock() {
      try {
        const response = await fetch(
          `http://127.0.0.1:8000/api/v1/buildings/${buildingId}/blocks/${blockId}`,
        );

        if (!response.ok) {
          throw new Error("Failed to fetch block");
        }

        const blockData = await response.json();
        setBlock(blockData);
      } catch (error) {
        console.error(error);
        toast.error("Failed to load block information.");
      }
    }

    if (buildingId && blockId) {
      fetchBlock();
    }
  }, [buildingId, blockId]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (!title.trim()) {
      toast.error("Please enter a post title.");
      return;
    }

    if (!content.trim()) {
      toast.error("Please enter post content.");
      return;
    }

    try {
      setIsSubmitting(true);

      const response = await fetch(
        `http://127.0.0.1:8000/api/v1/buildings/${buildingId}/blocks/${blockId}/forum`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            // Later:
            // Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            title: title.trim(),
            content: content.trim(),
            postType: category,
            isAnonymous,
          }),
        },
      );

      if (!response.ok) {
        throw new Error("Failed to create forum post");
      }

      toast.success("Forum post published.");

      router.push(`/buildings/${buildingId}/blocks/${blockId}/forum`);
    } catch (error) {
      console.error(error);
      toast.error("Failed to publish forum post.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f8fafc] px-4 pb-24 pt-5 text-black">
      <div className="mx-auto max-w-3xl space-y-4">
        <Link
          href={`/buildings/${buildingId}/blocks/${blockId}/forum`}
          className="inline-flex text-sm font-medium text-gray-600 underline"
        >
          ← Back to block forum
        </Link>

        <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">New Forum Post</p>

          <h1 className="mt-1 text-3xl font-bold text-gray-900">
            {block ? block.name : "Loading block information..."}
          </h1>

          {block?.nameZhHant && (
            <p className="mt-1 text-lg text-gray-600">{block.nameZhHant}</p>
          )}

          <p className="mt-2 text-sm leading-6 text-gray-600">
            Share updates, ask follow-up questions, or start a block-specific
            discussion.
          </p>
        </section>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-3xl border border-gray-200 bg-white p-5 shadow-sm"
        >
          <section>
            <label className="mb-2 block text-sm font-semibold text-gray-800">
              Category
            </label>

            <div className="flex flex-wrap gap-2">
              {forumCategories.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCategory(item)}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                    category === item
                      ? "bg-black text-white"
                      : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </section>

          <section className="space-y-4">
            <div>
              <label
                htmlFor="title"
                className="mb-2 block text-sm font-semibold text-gray-800"
              >
                Post Title
              </label>

              <input
                id="title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Smoke door on 12/F is still open"
                className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-black"
              />
            </div>

            <div>
              <label
                htmlFor="content"
                className="mb-2 block text-sm font-semibold text-gray-800"
              >
                Content
              </label>

              <textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your question, update, follow-up, or discussion here."
                rows={8}
                className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-black"
              />
            </div>
          </section>

          <section className="rounded-2xl bg-gray-50 p-4">
            <div className="flex items-start gap-3">
              <input
                id="anonymous"
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="mt-1"
              />

              <label htmlFor="anonymous" className="text-sm text-gray-700">
                Post anonymously to other users. Your account can still be used
                internally for moderation and credibility.
              </label>
            </div>
          </section>

          <section className="rounded-2xl bg-orange-50 p-4">
            <p className="text-sm font-semibold text-orange-800">
              Posting Guidance
            </p>

            <ul className="mt-2 space-y-1 text-sm leading-6 text-orange-700">
              <li>• Keep discussion related to this block or estate.</li>
              <li>• Use the Issues page for structured hazard tracking.</li>
              <li>• Use the forum for updates, questions, and follow-up.</li>
            </ul>
          </section>

          <section className="flex flex-col gap-3 pt-2 sm:flex-row">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 rounded-2xl bg-black px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-400"
            >
              {isSubmitting ? "Publishing..." : "Publish Post"}
            </button>

            <Link
              href={`/buildings/${buildingId}/blocks/${blockId}/forum`}
              className="flex-1"
            >
              <button
                type="button"
                className="w-full rounded-2xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-800 hover:bg-gray-100"
              >
                Cancel
              </button>
            </Link>
          </section>
        </form>
      </div>
    </main>
  );
}
