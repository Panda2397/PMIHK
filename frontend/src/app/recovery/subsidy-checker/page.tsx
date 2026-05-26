"use client";

import { useMemo, useState } from "react";

type HousingType =
  | "PRH"
  | "HOS"
  | "Private Housing"
  | "Transitional Housing"
  | "Subdivided Flat"
  | "Other";

type DamageLevel =
  | "No major damage"
  | "Minor damage"
  | "Temporarily uninhabitable"
  | "Completely uninhabitable";

type GovernmentAssistance =
  | "CSSA"
  | "Working Family Allowance"
  | "Disability Allowance"
  | "Elderly Allowance"
  | "None";

type HouseholdNeed =
  | "Temporary shelter"
  | "Food / daily supplies"
  | "Medical support"
  | "Mental health support"
  | "Repair support"
  | "Financial assistance";

type VulnerableMember =
  | "Elderly"
  | "Children"
  | "Disabled person"
  | "Chronic illness patient";

type FormState = {
  housingType: HousingType | "";
  damageLevel: DamageLevel | "";
  assistance: GovernmentAssistance | "";
  vulnerableMembers: VulnerableMember[];
  needs: HouseholdNeed[];
};

type Program = {
  id: string;
  name: string;
  provider: string;
  category: string;
  description: string;
  requiredDocuments: string[];
  estimatedTime: string;
  hotline?: string;
  linkText: string;
  url?: string;
  score: (form: FormState) => number;
};

const initialForm: FormState = {
  housingType: "",
  damageLevel: "",
  assistance: "",
  vulnerableMembers: [],
  needs: [],
};

const programs: Program[] = [
  {
    id: "emergency_relief",
    name: "Emergency Relief / Immediate Hardship Assistance",
    provider: "Social Welfare Department / District Support",
    category: "Emergency Cash Relief",
    description:
      "For households affected by fire, displacement, urgent hardship, or loss of essential belongings.",
    requiredDocuments: [
      "HKID",
      "Proof of address",
      "Photos of damage",
      "Fire incident proof if available",
    ],
    estimatedTime: "Urgent cases may be handled faster after assessment",
    hotline: "Contact local District Office / Social Welfare Department",
    linkText: "View application guidance",
    url: "https://www.swd.gov.hk/tc/pubsvc/socsecu/emergencyr/",
    score: (form) => {
      let score = 20;
      if (
        form.damageLevel === "Temporarily uninhabitable" ||
        form.damageLevel === "Completely uninhabitable"
      )
        score += 40;
      if (form.needs.includes("Financial assistance")) score += 20;
      if (form.assistance === "CSSA") score += 15;
      return score;
    },
  },
  {
    id: "temporary_housing",
    name: "Temporary Housing / Emergency Accommodation Support",
    provider: "Housing Authority / NGOs / District Support",
    category: "Housing",
    description:
      "For residents whose homes are temporarily unsafe or uninhabitable after a fire incident.",
    requiredDocuments: [
      "HKID",
      "Proof of residence",
      "Fire incident proof",
      "Assessment showing the flat is unsafe",
    ],
    estimatedTime: "Depends on urgency and available accommodation",
    linkText: "Check rehousing options",

    score: (form) => {
      let score = 0;
      if (
        form.damageLevel === "Temporarily uninhabitable" ||
        form.damageLevel === "Completely uninhabitable"
      )
        score += 55;
      if (form.needs.includes("Temporary shelter")) score += 25;
      if (form.housingType === "PRH") score += 15;
      if (form.housingType === "Subdivided Flat") score += 10;
      return score;
    },
  },
  {
    id: "prh_support",
    name: "Public Housing Estate Management / Transfer Assistance",
    provider: "Hong Kong Housing Authority",
    category: "Public Housing",
    description:
      "For PRH households needing estate management follow-up, emergency repair, or possible transfer support.",
    requiredDocuments: [
      "PRH tenancy information",
      "Incident details",
      "Photos of damage",
      "Management office reference if available",
    ],
    estimatedTime: "Depends on estate office and case urgency",
    linkText: "Contact estate office",
    score: (form) => {
      let score = 0;
      if (form.housingType === "PRH") score += 45;
      if (
        form.damageLevel === "Temporarily uninhabitable" ||
        form.damageLevel === "Completely uninhabitable"
      )
        score += 30;
      if (form.needs.includes("Repair support")) score += 15;
      return score;
    },
  },
  {
    id: "medical_support",
    name: "Medical / Rehabilitation Support",
    provider: "Hospital Authority / Social Welfare Support",
    category: "Medical",
    description:
      "For residents with injuries, smoke inhalation, chronic illness concerns, or post-incident medical needs.",
    requiredDocuments: [
      "HKID",
      "Medical record if available",
      "Hospital attendance proof",
      "Incident details",
    ],
    estimatedTime: "Depends on medical assessment",
    linkText: "Find medical support",
    score: (form) => {
      let score = 0;
      if (form.needs.includes("Medical support")) score += 60;
      if (form.vulnerableMembers.includes("Chronic illness patient"))
        score += 20;
      if (form.vulnerableMembers.includes("Elderly")) score += 10;
      return score;
    },
  },
  {
    id: "ngo_assistance",
    name: "NGO Emergency Supplies & Community Assistance",
    provider: "Red Cross / Salvation Army / Caritas / District NGOs",
    category: "NGO Support",
    description:
      "For emergency supplies, food, clothing, temporary support, and community recovery assistance.",
    requiredDocuments: [
      "HKID if requested",
      "Brief incident description",
      "Current needs list",
    ],
    estimatedTime: "Often faster for urgent material needs",
    linkText: "View NGO support list",
    score: (form) => {
      let score = 20;
      if (form.needs.includes("Food / daily supplies")) score += 35;
      if (form.needs.includes("Temporary shelter")) score += 15;
      if (form.vulnerableMembers.length > 0) score += 15;
      return score;
    },
  },
  {
    id: "mental_health",
    name: "Post-Fire Emotional Support / Counselling Referral",
    provider: "NGOs / Social Workers / Community Mental Health Services",
    category: "Mental Health",
    description:
      "For residents experiencing anxiety, sleep problems, fear, distress, or trauma after a fire incident.",
    requiredDocuments: [
      "No formal documents required for many hotline services",
      "Basic contact information may be requested",
    ],
    estimatedTime: "Hotline support may be immediate",
    linkText: "Find emotional support",
    score: (form) => {
      let score = 0;
      if (form.needs.includes("Mental health support")) score += 70;
      if (
        form.damageLevel === "Temporarily uninhabitable" ||
        form.damageLevel === "Completely uninhabitable"
      )
        score += 10;
      return score;
    },
  },
];

export default function SubsidyCheckerPage() {
  const [form, setForm] = useState<FormState>(initialForm);
  const [showResults, setShowResults] = useState(false);

  const matchedPrograms = useMemo(() => {
    return programs
      .map((program) => ({
        ...program,
        matchScore: Math.min(100, program.score(form)),
      }))
      .filter((program) => program.matchScore >= 35)
      .sort((a, b) => b.matchScore - a.matchScore);
  }, [form]);

  function toggleArrayValue<T extends string>(
    key: "vulnerableMembers" | "needs",
    value: T,
  ) {
    setForm((prev) => {
      const current = prev[key] as T[];

      return {
        ...prev,
        [key]: current.includes(value)
          ? current.filter((item) => item !== value)
          : [...current, value],
      };
    });
  }

  return (
    <main className="min-h-screen bg-[#f8fafc] px-4 pb-32 pt-5 text-black">
      <div className="mx-auto max-w-5xl space-y-4">
        <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Recovery Support</p>

          <h1 className="mt-1 text-3xl font-bold text-gray-900">
            Smart Subsidy Checker
          </h1>

          <p className="mt-2 max-w-3xl text-sm leading-6 text-gray-600">
            Answer a few questions to find Hong Kong recovery assistance that
            may fit your housing situation, fire impact, household needs, and
            financial background.
          </p>
        </section>

        {!showResults ? (
          <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="space-y-6">
              <QuestionBlock
                title="1. What type of housing are you living in?"
                description="This helps match Housing Authority, NGO, and emergency accommodation support."
              >
                <OptionGrid
                  value={form.housingType}
                  options={[
                    "PRH",
                    "HOS",
                    "Private Housing",
                    "Transitional Housing",
                    "Subdivided Flat",
                    "Other",
                  ]}
                  onSelect={(value) =>
                    setForm((prev) => ({
                      ...prev,
                      housingType: value as HousingType,
                    }))
                  }
                />
              </QuestionBlock>

              <QuestionBlock
                title="2. How serious is the impact on your unit?"
                description="Choose the closest description."
              >
                <OptionGrid
                  value={form.damageLevel}
                  options={[
                    "No major damage",
                    "Minor damage",
                    "Temporarily uninhabitable",
                    "Completely uninhabitable",
                  ]}
                  onSelect={(value) =>
                    setForm((prev) => ({
                      ...prev,
                      damageLevel: value as DamageLevel,
                    }))
                  }
                />
              </QuestionBlock>

              <QuestionBlock
                title="3. Does your household include vulnerable members?"
                description="Select all that apply."
              >
                <MultiOptionGrid
                  values={form.vulnerableMembers}
                  options={[
                    "Elderly",
                    "Children",
                    "Disabled person",
                    "Chronic illness patient",
                  ]}
                  onToggle={(value) =>
                    toggleArrayValue("vulnerableMembers", value)
                  }
                />
              </QuestionBlock>

              <QuestionBlock
                title="4. What support do you currently need?"
                description="Select all immediate needs."
              >
                <MultiOptionGrid
                  values={form.needs}
                  options={[
                    "Temporary shelter",
                    "Food / daily supplies",
                    "Medical support",
                    "Mental health support",
                    "Repair support",
                    "Financial assistance",
                  ]}
                  onToggle={(value) => toggleArrayValue("needs", value)}
                />
              </QuestionBlock>

              <QuestionBlock
                title="5. Are you currently receiving government assistance?"
                description="This may affect priority matching."
              >
                <OptionGrid
                  value={form.assistance}
                  options={[
                    "CSSA",
                    "Working Family Allowance",
                    "Disability Allowance",
                    "Elderly Allowance",
                    "None",
                  ]}
                  onSelect={(value) =>
                    setForm((prev) => ({
                      ...prev,
                      assistance: value as GovernmentAssistance,
                    }))
                  }
                />
              </QuestionBlock>

              <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setShowResults(true)}
                  className="flex-1 rounded-2xl bg-black px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800"
                >
                  Check Recommended Support
                </button>

                <button
                  type="button"
                  onClick={() => setForm(initialForm)}
                  className="flex-1 rounded-2xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-800 hover:bg-gray-100"
                >
                  Reset
                </button>
              </div>
            </div>
          </section>
        ) : (
          <section className="space-y-4">
            <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    Matched Results
                  </p>

                  <h2 className="mt-1 text-2xl font-bold text-gray-900">
                    {matchedPrograms.length} possible support options
                  </h2>

                  <p className="mt-2 text-sm text-gray-600">
                    These are guidance suggestions only. Final eligibility
                    depends on official assessment.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowResults(false)}
                  className="rounded-2xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-800 hover:bg-gray-100"
                >
                  Edit Answers
                </button>
              </div>
            </div>

            {matchedPrograms.length === 0 ? (
              <div className="rounded-3xl border border-gray-200 bg-white p-8 text-center shadow-sm">
                <p className="text-sm text-gray-500">
                  No strong matches found. Try selecting your current needs or
                  contact district support directly for manual assessment.
                </p>
              </div>
            ) : (
              matchedPrograms.map((program) => (
                <ProgramCard key={program.id} program={program} />
              ))
            )}
          </section>
        )}
      </div>
    </main>
  );
}

function QuestionBlock({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2 className="text-lg font-bold text-gray-900">{title}</h2>
      <p className="mt-1 text-sm leading-6 text-gray-600">{description}</p>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function OptionGrid({
  value,
  options,
  onSelect,
}: {
  value: string;
  options: string[];
  onSelect: (value: string) => void;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => onSelect(option)}
          className={`rounded-2xl border px-4 py-3 text-left text-sm font-medium transition ${
            value === option
              ? "border-blue-300 bg-blue-50 text-blue-800"
              : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

function MultiOptionGrid({
  values,
  options,
  onToggle,
}: {
  values: string[];
  options: string[];
  onToggle: (value: string) => void;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {options.map((option) => {
        const selected = values.includes(option);

        return (
          <button
            key={option}
            type="button"
            onClick={() => onToggle(option)}
            className={`rounded-2xl border px-4 py-3 text-left text-sm font-medium transition ${
              selected
                ? "border-blue-300 bg-blue-50 text-blue-800"
                : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
            }`}
          >
            {selected ? "✓ " : ""}
            {option}
          </button>
        );
      })}
    </div>
  );
}

function ProgramCard({
  program,
}: {
  program: Program & { matchScore: number };
}) {
  return (
    <article className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              {program.category}
            </span>

            <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
              {getPriorityLabel(program.matchScore)}
            </span>
          </div>

          <h3 className="mt-3 text-xl font-bold text-gray-900">
            {program.name}
          </h3>

          <p className="mt-1 text-sm font-medium text-gray-500">
            {program.provider}
          </p>

          <p className="mt-3 text-sm leading-6 text-gray-700">
            {program.description}
          </p>
        </div>

        <div className="shrink-0 rounded-2xl bg-gray-50 px-4 py-3 text-center">
          <p className="text-xs font-medium text-gray-500">Match</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">
            {program.matchScore}%
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl bg-gray-50 p-4">
          <p className="text-sm font-semibold text-gray-900">
            Required Documents
          </p>

          <ul className="mt-2 space-y-1 text-sm text-gray-600">
            {program.requiredDocuments.map((doc) => (
              <li key={doc}>• {doc}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl bg-gray-50 p-4">
          <p className="text-sm font-semibold text-gray-900">Next Step</p>

          <p className="mt-2 text-sm text-gray-600">
            Estimated time: {program.estimatedTime}
          </p>

          {program.hotline && (
            <p className="mt-2 text-sm text-gray-600">{program.hotline}</p>
          )}

          <button
            type="button"
            className="mt-4 rounded-2xl bg-black px-4 py-2.5 text-sm font-semibold text-white hover:bg-gray-800"
            onClick={() => {
              if (program.url) {
                window.open(program.url, "_blank");
              }
            }}
          >
            {program.linkText}
          </button>
        </div>
      </div>
    </article>
  );
}

function getPriorityLabel(score: number) {
  if (score >= 75) return "Highly Recommended";
  if (score >= 55) return "Recommended";
  return "Possible Match";
}
