"use client";

import Link from "next/link";
import { useState } from "react";

type Article = {
  title: string;
  category: string;
  readTime: string;
  description: string;
  points: string[];
};

const articles: Article[] = [
  {
    title: "Fire Safety in High-Rise Buildings",
    category: "Fire Prevention",
    readTime: "4 min read",
    description:
      "Understand evacuation routes, smoke risks, fire doors, and safe behaviour during a building fire.",
    points: [
      "Never use lifts during fire incidents.",
      "Close doors behind you to slow smoke spread.",
      "Follow exit signs and avoid returning for belongings.",
      "Report blocked fire exits immediately.",
    ],
  },
  {
    title: "What To Prepare in an Emergency Go-Bag",
    category: "Preparedness",
    readTime: "3 min read",
    description:
      "Prepare essential items before an emergency so your household can evacuate quickly and safely.",
    points: [
      "Water and dry food for at least 3 days.",
      "Medication, first aid kit, and personal hygiene items.",
      "Power bank, flashlight, batteries, and radio.",
      "ID copy, emergency contacts, and small cash.",
    ],
  },
  {
    title: "Typhoon and Severe Weather Readiness",
    category: "Weather Risk",
    readTime: "5 min read",
    description:
      "Learn how to secure your home, protect windows, and monitor official warnings during severe weather.",
    points: [
      "Secure loose items near windows and balconies.",
      "Charge phones and backup batteries.",
      "Stay away from shorelines and flooded areas.",
      "Check shelter and transport updates early.",
    ],
  },
];

const checklistItems = [
  "Water bottle",
  "Non-perishable food",
  "Medication",
  "First aid kit",
  "Flashlight",
  "Power bank",
  "Important documents",
  "Emergency contacts",
  "Mask and hygiene items",
  "Small cash",
];

export default function LearnPage() {
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  function toggleItem(item: string) {
    setCheckedItems((prev) => ({
      ...prev,
      [item]: !prev[item],
    }));
  }

  const completedCount = Object.values(checkedItems).filter(Boolean).length;

  return (
    <main className="min-h-screen bg-[#f8fafc] px-4 pb-32 pt-5 text-black">
      <div className="mx-auto max-w-6xl space-y-4">
        <section className="rounded-[2rem] bg-black p-6 text-white shadow-xl">
          <p className="text-base font-bold text-red-300">
            Prevention & Education
          </p>

          <h1 className="mt-2 text-4xl font-extrabold leading-tight">
            Emergency Education Dashboard
          </h1>

          <p className="mt-3 max-w-3xl text-lg leading-8 text-white/80">
            Learn what to prepare, how to respond, and how to reduce community
            risk before emergencies happen.
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <HeroStat label="Articles" value="3" />
            <HeroStat label="Checklist" value={`${completedCount}/10`} />
            <HeroStat label="Focus" value="Prevention" />
          </div>
        </section>

        <section className="grid gap-4 lg:grid-cols-[1fr_0.9fr]">
          <div className="space-y-4">
            <section className="rounded-[2rem] border border-gray-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-gray-500">
                    Featured Learning
                  </p>
                  <h2 className="mt-1 text-3xl font-extrabold text-gray-900">
                    Safety Articles
                  </h2>
                </div>

                <Link
                  href="/reports/select-building"
                  className="rounded-2xl bg-black px-4 py-3 text-sm font-bold text-white"
                >
                  Report Hazard
                </Link>
              </div>

              <div className="mt-5 space-y-3">
                {articles.map((article) => (
                  <ArticleCard key={article.title} article={article} />
                ))}
              </div>
            </section>
          </div>

          <div className="space-y-4">
            <section className="rounded-[2rem] border border-gray-200 bg-white p-5 shadow-sm">
              <p className="text-sm font-bold text-gray-500">
                Emergency Go-Bag
              </p>

              <h2 className="mt-1 text-3xl font-extrabold text-gray-900">
                What to Bring
              </h2>

              <p className="mt-2 text-base leading-7 text-gray-600">
                Prepare these items before an emergency. Tap items to mark them
                as ready.
              </p>

              <div className="mt-5 space-y-2">
                {checklistItems.map((item) => {
                  const checked = checkedItems[item];

                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleItem(item)}
                      className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left transition ${
                        checked
                          ? "border-green-200 bg-green-50"
                          : "border-gray-200 bg-white hover:bg-gray-50"
                      }`}
                    >
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold ${
                          checked
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {checked ? "✓" : "•"}
                      </span>

                      <span
                        className={`text-base font-bold ${
                          checked ? "text-green-800" : "text-gray-800"
                        }`}
                      >
                        {item}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="rounded-[2rem] border border-red-200 bg-red-50 p-5 shadow-sm">
              <p className="text-sm font-bold text-red-700">During Emergency</p>

              <h2 className="mt-1 text-2xl font-extrabold text-red-900">
                Quick Response Rules
              </h2>

              <div className="mt-4 space-y-3 text-base leading-7 text-red-800">
                <p>1. Stay calm and check official alerts first.</p>
                <p>2. Avoid lifts during fire or smoke incidents.</p>
                <p>3. Move away from affected buildings if instructed.</p>
                <p>
                  4. Report your room safety status if emergency mode is active.
                </p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <Link href="/alerts">
                  <button className="w-full rounded-2xl bg-red-600 px-4 py-3 text-sm font-bold text-white">
                    View Alerts
                  </button>
                </Link>

                <Link href="/emergency/status">
                  <button className="w-full rounded-2xl border border-red-300 px-4 py-3 text-sm font-bold text-red-800">
                    Safety Status
                  </button>
                </Link>
              </div>
            </section>
          </div>
        </section>
      </div>
    </main>
  );
}

function HeroStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl bg-white/10 p-4">
      <p className="text-sm font-bold text-white/60">{label}</p>
      <p className="mt-1 text-2xl font-extrabold text-white">{value}</p>
    </div>
  );
}

function ArticleCard({ article }: { article: Article }) {
  return (
    <article className="rounded-3xl border border-gray-200 bg-gray-50 p-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
          {article.category}
        </span>

        <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-gray-600">
          {article.readTime}
        </span>
      </div>

      <h3 className="mt-3 text-2xl font-extrabold text-gray-900">
        {article.title}
      </h3>

      <p className="mt-2 text-base leading-7 text-gray-600">
        {article.description}
      </p>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {article.points.map((point) => (
          <div
            key={point}
            className="rounded-2xl bg-white px-4 py-3 text-sm font-semibold leading-6 text-gray-700"
          >
            {point}
          </div>
        ))}
      </div>
    </article>
  );
}
