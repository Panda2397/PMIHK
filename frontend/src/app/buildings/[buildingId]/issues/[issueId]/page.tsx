"use client";

import Link from "next/link";

export default function BuildingIssueDetailPage() {
  const buildingName = "Tai Po Estate";

  const issue = {
    id: 101,
    title: "Smoke door left open on 12/F",
    description:
      "The smoke door near the lift lobby has been left open repeatedly, which may affect fire compartmentation. Residents mentioned that it often stays open during peak hours and may reduce smoke control effectiveness during emergencies.",
    postedAt: "2026-04-20T10:30:00",
    updatedAt: "2026-04-26T14:20:00",
    issueType: "Fire Safety",
    isSolved: false,
    imageUrl:
      "https://media.discordapp.net/attachments/898739278350286869/1498257546446635038/image.png?ex=69f08093&is=69ef2f13&hm=a308f24d0a481da6e8aacce08938a33e7b16a9b0df0f7c600259840411a9cef2&=&format=webp&quality=lossless&width=663&height=911",
    sameIssueCount: 8,
  };

  return (
    <main className="min-h-screen bg-[#f8fafc] px-4 pb-24 pt-5 text-black">
      <div className="mx-auto max-w-4xl space-y-4">
        <Link
          href="/buildings/1/issues"
          className="inline-flex text-sm font-medium text-gray-600 underline"
        >
          ← Back to building issues
        </Link>

        <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                issue.isSolved
                  ? "bg-green-100 text-green-700"
                  : "bg-orange-100 text-orange-700"
              }`}
            >
              {issue.isSolved ? "Solved" : "Open"}
            </span>

            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
              {issue.issueType}
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-bold text-gray-900">
            {issue.title}
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            {buildingName} · Posted {formatDateTime(issue.postedAt)} · Updated{" "}
            {formatDateTime(issue.updatedAt)}
          </p>

          <div className="mt-5 overflow-hidden rounded-3xl bg-gray-100">
            <img
              src={issue.imageUrl}
              alt={issue.title}
              className="h-72 w-full object-cover"
            />
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Description
              </h2>
              <p className="mt-2 text-sm leading-7 text-gray-600">
                {issue.description}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <DetailStat
                label="Confirmations"
                value={String(issue.sameIssueCount)}
              />
              <DetailStat
                label="Status"
                value={issue.isSolved ? "Solved" : "Open"}
              />
              <DetailStat label="Type" value={issue.issueType} />
              <DetailStat label="Building" value={buildingName} />
            </div>

            <div className="flex flex-wrap gap-3">
              <button className="rounded-2xl bg-black px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800">
                Same Issue
              </button>

              <Link href="/reports/new?buildingId=1&duplicateIssueId=101">
                <button className="rounded-2xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-800 hover:bg-gray-100">
                  Submit Follow-up
                </button>
              </Link>
            </div>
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
