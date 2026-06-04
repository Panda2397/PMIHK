import Link from "next/link";

import type { BuildingIssue } from "@/src/types/issues";
import { formatDateTime } from "@/src/lib/formatDateTime";
import {
  EmergencyBadge,
  StatusBadge,
  TypeBadge,
  UrgencyBadge,
} from "@/src/components/issues/IssueBadges";
import { api } from "@/src/lib/api";

export function IssueRow({
  buildingId,
  blockId,
  issue,
}: {
  buildingId: string | number;
  blockId?: string | number;
  issue: BuildingIssue;
}) {
  const detailHref = blockId
    ? `/buildings/${buildingId}/blocks/${blockId}/issues/${issue.id}`
    : `/buildings/${buildingId}/issues/${issue.id}`;

  const followUpHref = blockId
    ? `/reports/new?buildingId=${buildingId}&blockId=${blockId}&duplicateIssueId=${issue.id}`
    : `/reports/new?buildingId=${buildingId}&duplicateIssueId=${issue.id}`;

  return (
    <div className="border-b border-gray-200 last:border-b-0">
      <div className="flex flex-col gap-4 px-5 py-4 hover:bg-gray-50 lg:flex-row lg:items-start">
        <Link href={detailHref} className="flex min-w-0 flex-1 gap-4">
          <div className="hidden h-20 w-28 shrink-0 overflow-hidden rounded-2xl bg-gray-100 sm:block">
            {issue.imageUrl && (
              <img
                src={toImageSrc(issue.imageUrl)}
                alt={issue.title}
                className="h-full w-full object-cover"
              />
            )}
          </div>

          <div className="min-w-0 flex-2 gap-2">
            <div className="flex items-center gap-2">
              {issue.block ? (
                <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-medium text-blue-700">
                  {issue.block.name}
                </span>
              ) : (
                <span className="rounded-full bg-gray-900 px-2.5 py-0.5 text-[11px] font-medium text-white">
                  Building-wide
                </span>
              )}
              <UrgencyBadge type={issue.urgency} />
              <StatusBadge isSolved={issue.isSolved} />
              <TypeBadge type={issue.issueType} />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="pl-1 text-base font-semibold text-gray-900">
                {issue.title}
              </h2>
            </div>
            <p className="pl-1 mt-2 line-clamp-2 text-sm leading-6 text-gray-600">
              {issue.description}
            </p>

            <div className="pl-1 mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-500">
              <span>Posted: {formatDateTime(issue.postedAt)}</span>
              <span>Updated: {formatDateTime(issue.updatedAt)}</span>
            </div>
          </div>
        </Link>

        <div className="flex shrink-0 flex-col items-start gap-3 lg:items-end">
          <div className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
            {issue.sameIssueCount} confirmations
          </div>

          {/* <div className="flex gap-2">
            <button className="rounded-xl bg-black px-4 py-2 text-sm font-semibold text-white hover:bg-gray-800">
              Same Issue
            </button>

            <Link href={followUpHref}>
              <button className="rounded-xl border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-800 hover:bg-gray-100">
                Follow Up
              </button>
            </Link>
          </div> */}
        </div>
      </div>
    </div>
  );
}

function toImageSrc(imageUrl: string) {
  return `${api.defaults.baseURL?.replace("/api/v1", "")}${imageUrl}`;
}
