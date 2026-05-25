"use client";

import { api } from "@/src/lib/api";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState, useMemo, useRef } from "react";
import toast from "react-hot-toast";
import type { BlockDetail } from "@/src/types/blocks";
import type { ForumCategory } from "@/src/types/forum";

const forumCategories: ForumCategory[] = [
  "General",
  "Safety",
  "Facilities",
  "Update",
];

export default function NewBlockForumPostPage() {
  const params = useParams();
  const router = useRouter();

  const buildingId = Number(params.buildingId);
  const blockId = Number(params.blockId);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [category, setCategory] = useState<ForumCategory>("General");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [block, setBlock] = useState<BlockDetail | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const imagePreviewUrl = useMemo(() => {
    if (!imageFile) return null;
    return URL.createObjectURL(imageFile);
  }, [imageFile]);

  useEffect(() => {
    async function fetchBlock() {
      try {
        const response = await api.get(
          `/buildings/${buildingId}/blocks/${blockId}`,
        );

        if (!response.status || response.status >= 400) {
          throw new Error("Failed to fetch block");
        }

        const blockData = await response.data;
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

  function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Only JPG, PNG, or WEBP images are allowed.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be under 5MB.");
      return;
    }

    setImageFile(file);
  }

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
      const formData = new FormData();

      formData.append("title", title.trim());
      formData.append("content", content.trim());
      formData.append("postType", category);
      formData.append("isAnonymous", String(isAnonymous));

      if (imageFile) {
        formData.append("image", imageFile);
      }

      await api.post(
        `/buildings/${buildingId}/blocks/${blockId}/forum`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );

      toast.success("Post published.");
      router.push(`/buildings/${buildingId}/blocks/${blockId}/forum`);
    } catch (error) {
      console.error(error);
      toast.error("Failed to publish post.");
    }
  }

  const blockName = block?.name || "Loading block information...";
  const buildingName = block?.buildingName || "Loading building information...";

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

          <h1 className="mt-1 text-3xl font-bold text-gray-900">{blockName}</h1>

          <div className="mt-2 flex flex-wrap items-center gap-x-2 text-sm text-gray-500">
            <Link
              href={`/buildings/${buildingId}/issues`}
              className="hover:text-black hover:underline"
            >
              {block ? block.buildingName : "Loading building information..."}
            </Link>

            <span>·</span>

            <Link
              href={`/buildings/${buildingId}/blocks/${blockId}/forum`}
              className="hover:text-black hover:underline"
            >
              Block Forum
            </Link>
          </div>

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
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. Estate-wide fire drill notice this weekend"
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
                onChange={(event) => setContent(event.target.value)}
                placeholder="Write your update, question, follow-up, or discussion here."
                rows={8}
                className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-black"
              />
            </div>
          </section>

          <section>
            <label className="mb-2 block text-sm font-semibold text-gray-800">
              Image Attachment
            </label>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="hidden"
            />

            {!imagePreviewUrl ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full flex-col items-center justify-center rounded-3xl border-2 border-dashed border-gray-300 bg-gray-50 px-4 py-10 text-center transition hover:bg-gray-100"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-sm">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-6 w-6 text-gray-600"
                  >
                    <path d="M12 5v14" />
                    <path d="M5 12h14" />
                  </svg>
                </div>

                <p className="mt-3 text-sm font-semibold text-gray-900">
                  Upload Image
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  JPG, PNG, or WEBP · Max 5MB
                </p>
              </button>
            ) : (
              <div className="overflow-hidden rounded-3xl border border-gray-200 bg-gray-50">
                <img
                  src={imagePreviewUrl}
                  alt="Selected upload preview"
                  className="max-h-80 w-full object-contain"
                />

                <div className="flex flex-col gap-2 border-t border-gray-200 bg-white p-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 rounded-2xl border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-800 hover:bg-gray-100"
                  >
                    Change Image
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setImageFile(null);
                      if (fileInputRef.current) {
                        fileInputRef.current.value = "";
                      }
                    }}
                    className="flex-1 rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 hover:bg-red-100"
                  >
                    Remove Image
                  </button>
                </div>
              </div>
            )}
          </section>

          <section className="rounded-2xl bg-gray-50 p-4">
            <div className="flex items-start gap-3">
              <input
                id="anonymous"
                type="checkbox"
                checked={isAnonymous}
                onChange={(event) => setIsAnonymous(event.target.checked)}
                className="mt-1"
              />

              <label htmlFor="anonymous" className="text-sm text-gray-700">
                Post anonymously to other users. Your account can still be used
                internally for moderation.
              </label>
            </div>
          </section>

          <section className="rounded-2xl bg-orange-50 p-4">
            <p className="text-sm font-semibold text-orange-800">
              Posting Guidance
            </p>

            <ul className="mt-2 space-y-1 text-sm leading-6 text-orange-700">
              <li>• Keep posts related to this building or estate.</li>
              <li>
                • Do not upload private documents or sensitive personal data.
              </li>
              <li>• Use the Issues page for structured hazard reporting.</li>
            </ul>
          </section>

          <section className="flex flex-col gap-3 pt-2 sm:flex-row">
            <button
              type="submit"
              className="flex-1 rounded-2xl bg-black px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800"
            >
              Publish Post
            </button>

            <Link href={`/buildings/${buildingId}/forum`} className="flex-1">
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
