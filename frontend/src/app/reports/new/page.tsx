"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";

type IssueType =
  | "Fire Safety"
  | "Blocked Exit"
  | "Broken Alarm"
  | "Facility Ageing"
  | "Illegal Behaviour"
  | "Environmental Hygiene";

type UrgencyLevel = "Low" | "Medium" | "High";

const issueTypes: IssueType[] = [
  "Fire Safety",
  "Blocked Exit",
  "Broken Alarm",
  "Facility Ageing",
  "Illegal Behaviour",
  "Environmental Hygiene",
];

const urgencyLevels: UrgencyLevel[] = ["Low", "Medium", "High"];

export default function NewReportPage() {
  const searchParams = useSearchParams();

  const buildingId = searchParams.get("buildingId") ?? "";
  const buildingName = searchParams.get("buildingName") ?? "Unknown Building";
  const duplicateIssueId = searchParams.get("duplicateIssueId") ?? "";

  const [issueType, setIssueType] = useState<IssueType>("Fire Safety");
  const [urgency, setUrgency] = useState<UrgencyLevel>("Medium");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [locationNote, setLocationNote] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState("");

  const pageSubtitle = useMemo(() => {
    if (duplicateIssueId) {
      return `Submitting a follow-up report for issue #${duplicateIssueId}`;
    }
    return "Report a new issue for this building";
  }, [duplicateIssueId]);

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setSelectedFileName(file.name);
    toast.success("Photo selected.");
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (!title.trim()) {
      toast.error("Please enter an issue title.");
      return;
    }

    if (!description.trim()) {
      toast.error("Please enter a description.");
      return;
    }

    toast.success("Report submitted. Backend integration can be added next.");

    console.log({
      buildingId,
      buildingName,
      duplicateIssueId,
      issueType,
      urgency,
      title,
      description,
      locationNote,
      isAnonymous,
      selectedFileName,
    });
  }

  return (
    <main className="min-h-screen bg-[#f8fafc] px-4 pb-24 pt-5 text-black">
      <div className="mx-auto max-w-3xl space-y-4">
        <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Report Issue</p>
          <h1 className="mt-1 text-3xl font-bold text-gray-900">
            {buildingName}
          </h1>
          <p className="mt-2 text-sm leading-6 text-gray-600">{pageSubtitle}</p>

          <div className="mt-4 flex flex-wrap gap-2">
            {buildingId && (
              <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
                Building ID: {buildingId}
              </span>
            )}

            {duplicateIssueId && (
              <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-medium text-orange-700">
                Follow-up for issue #{duplicateIssueId}
              </span>
            )}
          </div>
        </section>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-3xl border border-gray-200 bg-white p-5 shadow-sm"
        >
          <section className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-800">
                Issue Type
              </label>
              <div className="flex flex-wrap gap-2">
                {issueTypes.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setIssueType(type)}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                      issueType === type
                        ? "bg-black text-white"
                        : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <div>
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
                onChange={(e) => setTitle(e.target.value)}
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
                onChange={(e) => setLocationNote(e.target.value)}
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
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the issue clearly. Include what happened, how often it occurs, and whether it creates fire or safety risk."
                rows={6}
                className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-black"
              />
            </div>
          </section>

          <section className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-800">
                Photo Evidence
              </label>

              <label className="flex cursor-pointer flex-col items-center justify-center rounded-3xl border border-dashed border-gray-300 bg-gray-50 px-4 py-8 text-center hover:bg-gray-100">
                <span className="text-sm font-medium text-gray-800">
                  Upload photo
                </span>
                <span className="mt-1 text-xs text-gray-500">
                  JPG, PNG, HEIC — for demo UI only
                </span>

                {selectedFileName && (
                  <span className="mt-3 rounded-full bg-white px-3 py-1 text-xs font-medium text-gray-700 shadow-sm">
                    {selectedFileName}
                  </span>
                )}

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex items-start gap-3 rounded-2xl bg-gray-50 p-4">
              <input
                id="anonymous"
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="mt-1"
              />
              <label htmlFor="anonymous" className="text-sm text-gray-700">
                Submit as anonymous to other users. Your internal account can
                still be used for moderation and credibility calculation later.
              </label>
            </div>
          </section>

          <section className="flex flex-col gap-3 pt-2 sm:flex-row">
            <button
              type="submit"
              className="flex-1 rounded-2xl bg-black px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800"
            >
              Submit Report
            </button>

            <button
              type="button"
              onClick={() => toast("Draft feature can be added later.")}
              className="flex-1 rounded-2xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-800 hover:bg-gray-100"
            >
              Save Draft
            </button>
          </section>
        </form>
      </div>
    </main>
  );
}
