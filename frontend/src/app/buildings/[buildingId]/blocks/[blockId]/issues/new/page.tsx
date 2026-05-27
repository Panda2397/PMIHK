"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";

import api from "@/src/lib/api";
import type { IssueType } from "@/src/types/issues";
import type { BlockDetail } from "@/src/types/blocks";
import { LinkIcon } from "@/src/components/issues/LinkIcon";

type UrgencyLevel = "Low" | "Medium" | "High";

const issueTypes: IssueType[] = [
  "Fire Hazard",
  "Blocked Escape Route",
  "Fire Equipment Problem",
  "Electrical / Utility Risk",
  "Structural / Facility Damage",
  "Suspicious / Dangerous Behaviour",
  "Environmental / Hygiene Problem",
  "Emergency Access Obstruction",
  "Water Leakage / Flooding",
  "Other",
];

type ParentIssue = {
  id: number;
  title: string;
  issueType: string;
  isSolved: boolean;
  description: string;
};
const urgencyLevels: UrgencyLevel[] = ["Low", "Medium", "High"];

export default function NewBlockIssuePage() {
  const params = useParams();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const buildingId = Number(params.buildingId);
  const blockId = Number(params.blockId);

  const [block, setBlock] = useState<BlockDetail | null>(null);
  const [issueType, setIssueType] = useState<IssueType>("Fire Hazard");
  const [urgency, setUrgency] = useState<UrgencyLevel>("Medium");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [locationNote, setLocationNote] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const searchParams = useSearchParams();
  const parentIssueId = searchParams.get("parentIssueId");

  const [parentIssue, setParentIssue] = useState<ParentIssue | null>(null);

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

        setBlock(response.data);
      } catch (error) {
        console.error(error);
        toast.error("Failed to load block information.");
      }
    }

    if (buildingId && blockId) {
      fetchBlock();
    }
  }, [buildingId, blockId]);

  useEffect(() => {
    async function fetchParentIssue() {
      if (!parentIssueId) return;

      try {
        const response = await api.get(
          `/buildings/${buildingId}/blocks/${blockId}/issues/${parentIssueId}`,
        );

        setParentIssue(response.data);
      } catch (error) {
        console.error(error);
        toast.error("Failed to load parent issue.");
      }
    }

    if (buildingId && blockId && parentIssueId) {
      fetchParentIssue();
    }
  }, [buildingId, blockId, parentIssueId]);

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
      toast.error("Please enter an issue title.");
      return;
    }

    if (!description.trim()) {
      toast.error("Please enter a description.");
      return;
    }

    try {
      setIsSubmitting(true);

      const formData = new FormData();

      formData.append("title", title.trim());
      formData.append("description", description.trim());
      formData.append("issueType", issueType);
      formData.append("urgency", urgency);
      formData.append("locationNote", locationNote.trim());
      formData.append("isAnonymous", String(isAnonymous));

      if (parentIssueId) {
        formData.append("parentIssueId", parentIssueId);
      }

      if (imageFile) {
        formData.append("image", imageFile);
      }

      await api.post(
        `/buildings/${buildingId}/blocks/${blockId}/issues`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );

      toast.success("Issue reported.");
      router.push(`/buildings/${buildingId}/blocks/${blockId}/issues`);
    } catch (error) {
      console.error(error);
      toast.error("Failed to submit issue.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const buildingName = block?.buildingName ?? "Estate";
  const blockName = block?.name ?? "Block";

  return (
    <main className="min-h-screen bg-[#f8fafc] px-4 pb-32 pt-5 text-black">
      <div className="mx-auto max-w-3xl space-y-4">
        <Link
          href={`/buildings/${buildingId}/blocks/${blockId}/issues`}
          className="inline-flex items-center gap-2 rounded-xl px-2 py-1 text-sm font-medium text-gray-600 transition hover:bg-gray-100 hover:text-black"
        >
          ← Back to block issues
        </Link>

        <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Report Issue</p>

          <h1 className="mt-1 text-3xl font-bold text-gray-900">{blockName}</h1>

          <div className="mt-2 flex flex-wrap items-center gap-x-2 text-sm text-gray-500">
            <Link
              href={`/buildings/${buildingId}/issues`}
              className="hover:text-black hover:underline"
            >
              {buildingName}
            </Link>

            <span>·</span>

            <Link
              href={`/buildings/${buildingId}/blocks/${blockId}/issues`}
              className="hover:text-black hover:underline"
            >
              {blockName}
            </Link>

            <span>·</span>

            <span>New Issue</span>
          </div>

          <p className="mt-3 text-sm leading-6 text-gray-600">
            {parentIssueId
              ? "Submit a follow-up report linked to an existing issue."
              : "Report a safety, facility, or emergency-related issue."}
          </p>
        </section>

        {parentIssue && (
          <section className="rounded-3xl border border-blue-200 bg-blue-50 p-5 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-blue-700 shadow-sm">
                <LinkIcon />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-blue-900">
                  Creating follow-up issue
                </p>

                <h2 className="mt-1 text-lg font-bold text-gray-900">
                  {parentIssue.title}
                </h2>

                <div className="mt-2 flex flex-wrap gap-2">
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-blue-700">
                    {parentIssue.issueType}
                  </span>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      parentIssue.isSolved
                        ? "bg-green-100 text-green-700"
                        : "bg-orange-100 text-orange-700"
                    }`}
                  >
                    {parentIssue.isSolved ? "Solved" : "Open"}
                  </span>
                </div>

                <p className="mt-3 line-clamp-2 text-sm leading-6 text-blue-800">
                  {parentIssue.description}
                </p>
              </div>
            </div>
          </section>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-3xl border border-gray-200 bg-white p-5 shadow-sm"
        >
          <section>
            <label className="mb-2 block text-sm font-semibold text-gray-800">
              Issue Type
            </label>

            <div className="grid gap-2 sm:grid-cols-2">
              {issueTypes.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setIssueType(type)}
                  className={`rounded-2xl border px-4 py-3 text-left text-sm font-medium transition ${
                    issueType === type
                      ? "border-orange-300 bg-orange-50 text-orange-800"
                      : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </section>

          <section>
            <label className="mb-2 block text-sm font-semibold text-gray-800">
              Urgency
            </label>

            <div className="flex gap-2">
              {urgencyLevels.map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setUrgency(level)}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                    urgency === level
                      ? level === "High"
                        ? "bg-red-600 text-white"
                        : level === "Medium"
                          ? "bg-orange-500 text-white"
                          : "bg-green-600 text-white"
                      : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  {level}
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
                Issue Title
              </label>

              <input
                id="title"
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. Smoke door left open on 12/F"
                className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-black"
              />
            </div>

            <div>
              <label
                htmlFor="locationNote"
                className="mb-2 block text-sm font-semibold text-gray-800"
              >
                Location Note
              </label>

              <input
                id="locationNote"
                type="text"
                value={locationNote}
                onChange={(event) => setLocationNote(event.target.value)}
                placeholder="e.g. 12/F lift lobby, staircase near Unit 12A"
                className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-black"
              />
            </div>

            <div>
              <label
                htmlFor="description"
                className="mb-2 block text-sm font-semibold text-gray-800"
              >
                Description
              </label>

              <textarea
                id="description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Describe what happened, how often it occurs, and whether it creates safety risk."
                rows={7}
                className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-black"
              />
            </div>
          </section>

          <section>
            <label className="mb-2 block text-sm font-semibold text-gray-800">
              Photo Evidence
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
                <span className="text-sm font-semibold text-gray-900">
                  Upload Photo
                </span>

                <span className="mt-1 text-xs text-gray-500">
                  JPG, PNG, or WEBP · Max 5MB
                </span>
              </button>
            ) : (
              <div className="overflow-hidden rounded-3xl border border-gray-200 bg-black/5">
                <img
                  src={imagePreviewUrl}
                  alt="Selected issue evidence"
                  className="max-h-[500px] w-full object-contain"
                />

                <div className="flex flex-col gap-2 border-t border-gray-200 bg-white p-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 rounded-2xl border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-800 hover:bg-gray-100"
                  >
                    Change Photo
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
                    Remove Photo
                  </button>
                </div>
              </div>
            )}
          </section>

          <section className="flex items-start gap-3 rounded-2xl bg-gray-50 p-4">
            <input
              id="anonymous"
              type="checkbox"
              checked={isAnonymous}
              onChange={(event) => setIsAnonymous(event.target.checked)}
              className="mt-1"
            />

            <label htmlFor="anonymous" className="text-sm text-gray-700">
              Submit anonymously to other users. Your account can still be used
              internally for moderation.
            </label>
          </section>

          <section className="rounded-2xl bg-orange-50 p-4">
            <p className="text-sm font-semibold text-orange-800">
              Reporting Guidance
            </p>

            <ul className="mt-2 space-y-1 text-sm leading-6 text-orange-700">
              <li>• Report urgent danger to emergency services first.</li>
              <li>
                • Add exact floor, lobby, staircase, or unit area if known.
              </li>
              <li>• Upload a photo only if it is safe to take one.</li>
            </ul>
          </section>

          <section className="flex flex-col gap-3 pt-2 sm:flex-row">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 rounded-2xl bg-black px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800 disabled:bg-gray-400"
            >
              {isSubmitting ? "Submitting..." : "Submit Issue"}
            </button>

            <Link
              href={`/buildings/${buildingId}/blocks/${blockId}/issues`}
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
