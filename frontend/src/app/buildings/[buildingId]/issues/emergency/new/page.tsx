"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import api from "@/src/lib/api";
import { useAppStateStore } from "@/src/store/useAppStateStore";

type EmergencyType =
  | "Fire / Smoke"
  | "Trapped Person"
  | "Medical Emergency"
  | "Blocked Evacuation"
  | "Gas / Explosion Risk"
  | "Structural Danger"
  | "Other Urgent Danger";

const emergencyTypes: EmergencyType[] = [
  "Fire / Smoke",
  "Trapped Person",
  "Medical Emergency",
  "Blocked Evacuation",
  "Gas / Explosion Risk",
  "Structural Danger",
  "Other Urgent Danger",
];

export default function NewBlockEmergencyReportPage() {
  const params = useParams();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const buildingId = Number(params.buildingId);

  const [emergencyType, setEmergencyType] =
    useState<EmergencyType>("Fire / Smoke");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [locationNote, setLocationNote] = useState("");
  const [peopleAffected, setPeopleAffected] = useState("");
  const [activateEmergencyMode, setActivateEmergencyMode] = useState(true);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { setAppMode, setEmergencyMessage } = useAppStateStore();

  const imagePreviewUrl = useMemo(() => {
    if (!imageFile) return null;
    return URL.createObjectURL(imageFile);
  }, [imageFile]);

  function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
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
      toast.error("Please enter emergency title.");
      return;
    }

    if (!description.trim()) {
      toast.error("Please describe what is happening.");
      return;
    }

    if (!locationNote.trim()) {
      toast.error("Please enter exact location.");
      return;
    }

    try {
      setIsSubmitting(true);

      const formData = new FormData();

      formData.append("title", title.trim());
      formData.append("description", description.trim());
      formData.append("emergencyType", emergencyType);
      formData.append("locationNote", locationNote.trim());
      formData.append("peopleAffected", peopleAffected.trim());
      formData.append("activateEmergencyMode", String(activateEmergencyMode));

      if (imageFile) {
        formData.append("image", imageFile);
      }

      await api.post(`/buildings/${buildingId}/issues/emergency`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("Emergency report submitted.");
      router.push(`/buildings/${buildingId}/issues`);

      if (activateEmergencyMode) {
        toast.success("Global emergency mode activated.");
        setAppMode("emergency");
        setEmergencyMessage(
          `Emergency reportedat Building ${buildingId}: ${title.trim()}`,
        );
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to submit emergency report.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f8fafc] px-4 pb-32 pt-5 text-black">
      <div className="mx-auto max-w-3xl space-y-4">
        <Link
          href={`/buildings/${buildingId}/issues`}
          className="inline-flex items-center gap-2 rounded-xl px-2 py-1 text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-black"
        >
          ← Back to building issues
        </Link>

        <section className="rounded-3xl border border-red-200 bg-red-50 p-5 shadow-sm">
          <p className="text-sm font-semibold text-red-700">Emergency Report</p>
          <h1 className="mt-1 text-3xl font-bold text-red-950">
            Report urgent danger
          </h1>
          <p className="mt-2 text-sm leading-6 text-red-700">
            Use this only for immediate danger such as fire, smoke, trapped
            persons, blocked evacuation, gas smell, or structural risk. Call
            emergency services first if life is at risk.
          </p>
        </section>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-3xl border border-gray-200 bg-white p-5 shadow-sm"
        >
          <section>
            <label className="mb-2 block text-sm font-semibold text-gray-800">
              Emergency Type
            </label>
            <div className="grid gap-2 sm:grid-cols-2">
              {emergencyTypes.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setEmergencyType(type)}
                  className={`rounded-2xl border px-4 py-3 text-left text-sm font-medium transition ${
                    emergencyType === type
                      ? "border-red-300 bg-red-50 text-red-800"
                      : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </section>

          <InputField
            label="Emergency Title"
            value={title}
            onChange={setTitle}
            placeholder="e.g. Smoke seen near 12/F lift lobby"
          />

          <InputField
            label="Exact Location"
            value={locationNote}
            onChange={setLocationNote}
            placeholder="e.g. 12/F lift lobby, staircase B, near Unit 1205"
          />

          <InputField
            label="People Affected"
            value={peopleAffected}
            onChange={setPeopleAffected}
            placeholder="e.g. 2 trapped, elderly resident nearby, unknown"
          />

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-800">
              Description
            </label>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={6}
              placeholder="Describe what happened, visible smoke/fire, whether evacuation is blocked, and immediate risk."
              className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-black"
            />
          </div>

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
                className="flex w-full flex-col items-center justify-center rounded-3xl border-2 border-dashed border-gray-300 bg-gray-50 px-4 py-10 text-center hover:bg-gray-100"
              >
                <span className="text-sm font-semibold text-gray-900">
                  Upload Photo
                </span>
                <span className="mt-1 text-xs text-gray-500">
                  Only if safe to take photo
                </span>
              </button>
            ) : (
              <div className="overflow-hidden rounded-3xl border border-gray-200 bg-black/5">
                <img
                  src={imagePreviewUrl}
                  alt="Emergency evidence preview"
                  className="max-h-[500px] w-full object-contain"
                />
                <button
                  type="button"
                  onClick={() => setImageFile(null)}
                  className="w-full border-t border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-red-700 hover:bg-red-50"
                >
                  Remove Photo
                </button>
              </div>
            )}
          </section>

          <section className="rounded-2xl bg-red-50 p-4">
            <label className="flex items-start gap-3 text-sm text-red-800">
              <input
                type="checkbox"
                checked={activateEmergencyMode}
                onChange={(event) =>
                  setActivateEmergencyMode(event.target.checked)
                }
                className="mt-1"
              />
              <span>
                Activate global emergency mode after submitting this report.
              </span>
            </label>
          </section>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-2xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:bg-gray-400"
          >
            {isSubmitting ? "Submitting..." : "Submit Emergency Report"}
          </button>
        </form>
      </div>
    </main>
  );
}

function InputField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-gray-800">
        {label}
      </label>
      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-black"
      />
    </div>
  );
}
