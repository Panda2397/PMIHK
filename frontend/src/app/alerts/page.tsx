"use client";

import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/src/lib/api";
import { AppBackButton } from "@/src/components/navigation/AppBackButton";
import { EnableNotificationsButton } from "@/src/components/firebase/EnableNotificationsButton";

type AlertType = "Emergency" | "Shelter" | "Medical" | "Community";
type AlertPriority = "Low" | "Medium" | "High" | "Critical";
type AlertFilter = "all" | AlertType;

type AlertItem = {
  id: number;
  title: string;
  content: string;
  alertType: AlertType;
  priority: AlertPriority;
  buildingId: number | null;
  blockId: number | null;
  isActive: boolean;
  createdAt: string;
};

const alertTypes: AlertType[] = [
  "Emergency",
  "Shelter",
  "Medical",
  "Community",
];
const priorities: AlertPriority[] = ["Low", "Medium", "High", "Critical"];

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [filter, setFilter] = useState<AlertFilter>("all");
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  async function fetchAlerts() {
    try {
      setIsLoading(true);

      const response = await api.get("/alerts", {
        params: {
          alert_type: filter,
          active_only: true,
        },
      });

      setAlerts(response.data.items);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load alerts.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchAlerts();
  }, [filter]);

  async function handleCreateAlert(payload: {
    title: string;
    content: string;
    alertType: AlertType;
    priority: AlertPriority;
  }) {
    try {
      await api.post("/alerts", payload);

      toast.success("Alert created.");
      setIsCreateOpen(false);
      await fetchAlerts();
    } catch (error) {
      console.error(error);
      toast.error("Failed to create alert.");
    }
  }

  async function handleArchiveAlert(alertId: number) {
    try {
      await api.patch(`/alerts/${alertId}/status`, {
        isActive: false,
      });

      toast.success("Alert archived.");
      await fetchAlerts();
    } catch (error) {
      console.error(error);
      toast.error("Failed to archive alert.");
    }
  }

  const totalCount = useMemo(() => alerts.length, [alerts]);

  return (
    <main className="min-h-screen bg-[#f8fafc] px-4 pb-32 pt-5 text-black">
      <div className="mx-auto max-w-5xl space-y-4">
        <AppBackButton href="/map" />
        <EnableNotificationsButton />
        <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Emergency Communication
              </p>

              <h1 className="mt-1 text-3xl font-bold text-gray-900">
                Alert Center
              </h1>

              <p className="mt-2 text-sm leading-6 text-gray-600">
                View emergency announcements, shelter updates, medical notices,
                and community instructions.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsCreateOpen(true)}
              className="rounded-2xl bg-black px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800"
            >
              Create Alert
            </button>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {(["all", ...alertTypes] as AlertFilter[]).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setFilter(item)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  filter === item
                    ? "bg-black text-white"
                    : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </section>

        <section className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
            <p className="text-sm font-semibold text-gray-700">
              {totalCount} active alert(s)
            </p>

            <p className="text-xs text-gray-500">Latest first</p>
          </div>

          {isLoading ? (
            <div className="p-5 text-sm text-gray-500">Loading alerts...</div>
          ) : alerts.length === 0 ? (
            <div className="p-5 text-sm text-gray-500">
              No active alerts match this filter.
            </div>
          ) : (
            alerts.map((alert) => (
              <AlertRow
                key={alert.id}
                alert={alert}
                onArchive={() => handleArchiveAlert(alert.id)}
              />
            ))
          )}
        </section>
      </div>

      {isCreateOpen && (
        <CreateAlertModal
          data-modal="true"
          onClose={() => setIsCreateOpen(false)}
          onSubmit={handleCreateAlert}
        />
      )}
    </main>
  );
}

function AlertRow({
  alert,
  onArchive,
}: {
  alert: AlertItem;
  onArchive: () => void;
}) {
  return (
    <article className="border-b border-gray-200 px-5 py-4 last:border-b-0 hover:bg-gray-50">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <AlertTypeBadge type={alert.alertType} />
            <PriorityBadge priority={alert.priority} />
          </div>

          <h2 className="mt-3 text-lg font-bold text-gray-900">
            {alert.title}
          </h2>

          <p className="mt-2 whitespace-pre-line text-sm leading-6 text-gray-600">
            {alert.content}
          </p>

          <p className="mt-3 text-xs text-gray-500">
            {formatDateTime(alert.createdAt)}
          </p>
        </div>

        <button
          type="button"
          onClick={onArchive}
          className="rounded-2xl border border-gray-300 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-100"
        >
          Archive
        </button>
      </div>
    </article>
  );
}

function CreateAlertModal({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (payload: {
    title: string;
    content: string;
    alertType: AlertType;
    priority: AlertPriority;
  }) => void;
}) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [alertType, setAlertType] = useState<AlertType>("Emergency");
  const [priority, setPriority] = useState<AlertPriority>("High");

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (!title.trim()) {
      toast.error("Please enter alert title.");
      return;
    }

    if (!content.trim()) {
      toast.error("Please enter alert content.");
      return;
    }

    onSubmit({
      title: title.trim(),
      content: content.trim(),
      alertType,
      priority,
    });
  }

  return (
    <div className="fixed inset-0 z-[3000] flex items-end justify-center bg-black/40 px-4 pb-4 sm:items-center sm:pb-0">
      <form
        onSubmit={handleSubmit}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-gray-500">Alert Center</p>
            <h2 className="mt-1 text-2xl font-bold text-gray-900">
              Create Alert
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-xl text-gray-600 hover:bg-gray-200"
          >
            ×
          </button>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <SelectButtonGroup
            label="Alert Type"
            value={alertType}
            options={alertTypes}
            onChange={(value) => setAlertType(value as AlertType)}
          />

          <SelectButtonGroup
            label="Priority"
            value={priority}
            options={priorities}
            onChange={(value) => setPriority(value as AlertPriority)}
          />
        </div>

        <div className="mt-5">
          <label className="mb-2 block text-sm font-semibold text-gray-800">
            Title
          </label>

          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g. Fire reported at Tai Wo Estate"
            className="w-full rounded-2xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-black"
          />
        </div>

        <div className="mt-5">
          <label className="mb-2 block text-sm font-semibold text-gray-800">
            Content
          </label>

          <textarea
            value={content}
            onChange={(event) => setContent(event.target.value)}
            rows={6}
            placeholder="Write clear instructions for residents..."
            className="w-full rounded-2xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-black"
          />
        </div>

        <button
          type="submit"
          className="mt-5 w-full rounded-2xl bg-black px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800"
        >
          Publish Alert
        </button>
      </form>
    </div>
  );
}

function SelectButtonGroup({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-gray-800">
        {label}
      </label>

      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => onChange(option)}
            className={`rounded-full px-3 py-2 text-xs font-semibold transition ${
              value === option
                ? "bg-black text-white"
                : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
            }`}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}

function AlertTypeBadge({ type }: { type: AlertType }) {
  const style =
    type === "Emergency"
      ? "bg-red-100 text-red-700"
      : type === "Shelter"
        ? "bg-green-100 text-green-700"
        : type === "Medical"
          ? "bg-blue-100 text-blue-700"
          : "bg-purple-100 text-purple-700";

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${style}`}>
      {type}
    </span>
  );
}

function PriorityBadge({ priority }: { priority: AlertPriority }) {
  const style =
    priority === "Critical"
      ? "bg-red-600 text-white"
      : priority === "High"
        ? "bg-orange-100 text-orange-700"
        : priority === "Medium"
          ? "bg-yellow-100 text-yellow-700"
          : "bg-gray-100 text-gray-700";

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${style}`}>
      {priority}
    </span>
  );
}

function formatDateTime(value: string) {
  return new Date(value).toLocaleString("en-HK", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
