import type { IssueType } from "@/src/types/issues";

export function StatusBadge({ isSolved }: { isSolved: boolean }) {
  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-medium ${
        isSolved
          ? "bg-green-100 text-green-700"
          : "bg-orange-100 text-orange-700"
      }`}
    >
      {isSolved ? "Solved" : "Open"}
    </span>
  );
}

export function TypeBadge({ type }: { type: IssueType }) {
  return (
    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
      {type}
    </span>
  );
}

export function UrgencyBadge({ type }: { type: "Low" | "Medium" | "High" }) {
  if (type == "Low")
    return (
      <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
        {type}
      </span>
    );
  if (type == "Medium")
    return (
      <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-700">
        {type}
      </span>
    );
  return (
    <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-700">
      {type}
    </span>
  );
}
