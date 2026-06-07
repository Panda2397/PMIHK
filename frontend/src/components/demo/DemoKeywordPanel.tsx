"use client";

import { useState, useEffect } from "react";

type DemoPage = {
  problem: string;
  subtitle: string;
  features: {
    title: string;
    description: string;
  }[];
  concepts: {
    title: string;
    description: string;
  }[];
};
const pages: DemoPage[] = [
  {
    problem: "Low Public Awareness",
    subtitle:
      "Residents often notice hazards, but there is no simple habit or channel for early prevention.",
    features: [
      {
        title: "Issue Reporting System",
        description:
          "Residents can report hazards early with photos, descriptions, building location, comments, confirmations, and solved status.",
      },
      {
        title: "Education Dashboard",
        description:
          "Provides safety knowledge and prevention guidance so residents understand risks before an emergency happens.",
      },
    ],
    concepts: [
      {
        title: "Crowdsourced Quality Control",
        description:
          "Community members collectively identify and verify hazards, improving accuracy and reducing reliance on a single reporting source.",
      },
      {
        title: "Stakeholder Incentivization Loops",
        description:
          "Residents are encouraged to participate through visibility, confirmations, and feedback mechanisms that reinforce engagement.",
      },
    ],
  },

  {
    problem: "Fragmented Hazard Information",
    subtitle:
      "During a crisis, information is scattered across reports, messages, maps, and informal updates.",
    features: [
      {
        title: "Safety Reporting System",
        description:
          "Residents report room-level safety status, number of people, elderly, children, disabled residents, animals, and emergency messages.",
      },
      {
        title: "Emergency Response Map & Alert System",
        description:
          "Shows hazard pins, shelter pins, emergency mode, and alert messages in one operational view.",
      },
    ],
    concepts: [
      {
        title: "Micro-level Stakeholder Status Mapping",
        description:
          "Provides room-level visibility of resident conditions, enabling targeted assistance and more efficient emergency response.",
      },
      {
        title: "Integrated Information Management System",
        description:
          "Consolidates hazard, shelter, alert, and status information into a unified operational platform for better decision making.",
      },
    ],
  },

  {
    problem: "Absence of Integrated Digital Tools",
    subtitle:
      "Residents, volunteers, and shelter operators need one shared system during response and recovery.",
    features: [
      {
        title: "Integrated System that combines phases and stakeholders",
        description:
          "Residents report room-level safety status, number of people, elderly, children, disabled residents, animals, and emergency messages.",
      },
      {
        title: "Resource Information & Coordination System",
        description:
          "Shelters manage capacity, supplies, resource needs, volunteer offers, and owner approval workflow.",
      },
    ],
    concepts: [
      {
        title: "Stakeholder Integration",
        description:
          "Tracks resource availability, distribution, and replenishment to ensure shelters receive the supplies they need.",
      },
      {
        title: "Operational Resource Logistics",
        description:
          "Tracks resource availability, distribution, and replenishment to ensure shelters receive the supplies they need.",
      },
    ],
  },
];
export default function DemoKeywordPanel() {
  const [pageIndex, setPageIndex] = useState(0);
  const [completed, setCompleted] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const stored = localStorage.getItem(DEMO_STORAGE_KEY);

    if (!stored) return;

    try {
      const parsed = JSON.parse(stored);

      if (typeof parsed.pageIndex === "number") {
        setPageIndex(parsed.pageIndex);
      }

      if (parsed.completed && typeof parsed.completed === "object") {
        setCompleted(parsed.completed);
      }
    } catch (error) {
      console.error("Failed to load demo panel state", error);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(
      DEMO_STORAGE_KEY,
      JSON.stringify({
        pageIndex,
        completed,
      }),
    );
  }, [pageIndex, completed]);

  const DEMO_STORAGE_KEY = "pmihk-demo-panel-state";

  const page = pages[pageIndex];

  function goPrevious() {
    setPageIndex((current) => Math.max(0, current - 1));
  }

  function goNext() {
    setPageIndex((current) => Math.min(pages.length - 1, current + 1));
  }

  function toggleFeature(title: string) {
    const key = `${page.problem}-${title}`;

    setCompleted((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  }

  return (
    <aside className="sticky top-0 flex h-screen flex-col border-l border-gray-200 bg-blue-100">
      <div className="flex-1 overflow-y-auto p-6 ">
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
          PMIHK Demo
          <button
            type="button"
            onClick={() => {
              setPageIndex(0);
              setCompleted({});
              localStorage.removeItem(DEMO_STORAGE_KEY);
            }}
            className=" w-0.7 rounded-2xl border border-gray-300 px-4 py-3 text-sm font-bold text-gray-700 transition hover:bg-gray-100"
          >
            Reset Demo Progress
          </button>
        </p>

        <div className="mt-3 flex items-center gap-2">
          <span className="rounded-full bg-black px-3 py-1 text-xs font-bold text-white">
            {pageIndex + 1} / {pages.length}
          </span>

          <span className="text-s font-medium text-gray-500">
            Problem-Solution Flow
          </span>
        </div>

        <h2 className="mt-5 text-4xl font-extrabold leading-tight text-gray-900">
          {page.problem}
        </h2>

        <div className="mt-7 space-y-4">
          {page.features.map((feature) => {
            const key = `${page.problem}-${feature.title}`;
            const isDone = completed[key];

            return (
              <button
                key={feature.title}
                type="button"
                onClick={() => toggleFeature(feature.title)}
                className={`w-full rounded-3xl border p-5 text-left transition ${
                  isDone
                    ? "border-green-200 bg-green-50"
                    : "border-gray-200 bg-white hover:bg-gray-50"
                }`}
              >
                <div className="flex items-start gap-4">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                      isDone
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {isDone ? "✓" : "•"}
                  </span>

                  <div>
                    <h2
                      className={`text-3xl font-bold ${
                        isDone ? "text-green-800" : "text-gray-900"
                      }`}
                    >
                      {feature.title}
                    </h2>

                    {/* <p className="mt-2 text-sm leading-6 text-gray-600">
                      {feature.description}
                    </p> */}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-7 rounded-4xl bg-purple-50 p-5">
          <p className="text-m font-semibold uppercase tracking-wide text-purple-500">
            Related PM Concepts
          </p>

          <div className="mt-4 space-y-3">
            {page.concepts.map((concept) => (
              <div key={concept.title} className="rounded-3xl bg-white p-3">
                <p className="text-3xl font-bold text-purple-700">
                  {concept.title}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-gray-200 bg-white p-4 ">
        <div className="mb-3 flex justify-center gap-2">
          {pages.map((item, index) => (
            <button
              key={item.problem}
              type="button"
              onClick={() => setPageIndex(index)}
              className={`h-2.5 rounded-full transition ${
                pageIndex === index ? "w-8 bg-black" : "w-2.5 bg-gray-300"
              }`}
              aria-label={`Go to page ${index + 1}`}
            />
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={goPrevious}
            disabled={pageIndex === 0}
            className="rounded-2xl border border-gray-300 px-4 py-3 text-sm font-bold text-gray-700 transition hover:bg-gray-100 disabled:opacity-40"
          >
            ← Previous
          </button>

          <button
            type="button"
            onClick={goNext}
            disabled={pageIndex === pages.length - 1}
            className="rounded-2xl bg-black px-4 py-3 text-sm font-bold text-white transition hover:bg-gray-800 disabled:bg-gray-300"
          >
            Next →
          </button>
        </div>
      </div>
    </aside>
  );
}
