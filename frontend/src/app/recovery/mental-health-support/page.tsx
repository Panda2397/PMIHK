"use client";

import { useMemo, useState } from "react";

type Feeling =
  | "Mostly stable"
  | "Anxious"
  | "Overwhelmed"
  | "Numb"
  | "Fearful"
  | "Hopeless";

type Symptom =
  | "Trouble sleeping"
  | "Nightmares"
  | "Panic symptoms"
  | "Unable to focus"
  | "Fear returning home"
  | "Avoiding reminders"
  | "Physical stress symptoms";

type SupportPreference =
  | "Self-help tips"
  | "Talk to someone now"
  | "NGO / social worker support"
  | "Professional counselling"
  | "Community resources";

type FormState = {
  feeling: Feeling | "";
  symptoms: Symptom[];
  affectedByFire: boolean | null;
  feelsUnsafe: boolean | null;
  selfHarmThoughts: boolean | null;
  supportPreference: SupportPreference | "";
};

type SupportLevel =
  | "Self-care"
  | "Talk to Someone"
  | "Professional Support"
  | "Urgent Help";

type Resource = {
  id: string;
  name: string;
  provider: string;
  category: string;
  description: string;
  suitableFor: string[];
  contact: string;
  availability: string;
  actionLabel: string;
  score: (form: FormState) => number;
};

const initialForm: FormState = {
  feeling: "",
  symptoms: [],
  affectedByFire: null,
  feelsUnsafe: null,
  selfHarmThoughts: null,
  supportPreference: "",
};

const resources: Resource[] = [
  {
    id: "urgent_crisis",
    name: "Immediate Crisis Support",
    provider: "Emergency / Crisis Hotline",
    category: "Urgent",
    description:
      "For people who feel unsafe, may hurt themselves, or need immediate emotional crisis support.",
    suitableFor: [
      "Feeling unsafe",
      "Thoughts of self-harm",
      "Unable to cope right now",
    ],
    contact: "Call emergency services or a crisis hotline immediately",
    availability: "Immediate / 24-hour support where available",
    actionLabel: "Get urgent help",
    score: (form) => {
      let score = 0;
      if (form.selfHarmThoughts) score += 100;
      if (form.feelsUnsafe) score += 70;
      if (form.feeling === "Hopeless") score += 40;
      return score;
    },
  },
  {
    id: "emotional_hotline",
    name: "Emotional Support Hotline",
    provider: "NGO / Community Hotline",
    category: "Hotline",
    description:
      "For residents who want to talk to someone confidentially about fear, stress, anxiety, or emotional pressure after a fire.",
    suitableFor: ["Anxiety", "Fear", "Stress", "Need someone to listen"],
    contact: "Contact local emotional support hotline / NGO hotline",
    availability: "Usually phone-based support; hours depend on provider",
    actionLabel: "Find hotline",
    score: (form) => {
      let score = 20;
      if (form.supportPreference === "Talk to someone now") score += 40;
      if (form.feeling === "Anxious" || form.feeling === "Overwhelmed")
        score += 25;
      if (form.symptoms.includes("Panic symptoms")) score += 20;
      return score;
    },
  },
  {
    id: "trauma_counselling",
    name: "Trauma-informed Counselling",
    provider: "Counselling Service / Mental Health NGO",
    category: "Counselling",
    description:
      "For people experiencing ongoing fear, nightmares, panic, avoidance, or distress after a fire incident.",
    suitableFor: [
      "Nightmares",
      "Panic symptoms",
      "Fear returning home",
      "Avoiding reminders",
    ],
    contact:
      "Book counselling through NGO, school, workplace, or community referral",
    availability: "Appointment-based",
    actionLabel: "Explore counselling",
    score: (form) => {
      let score = 0;
      if (form.supportPreference === "Professional counselling") score += 35;
      if (form.symptoms.includes("Nightmares")) score += 20;
      if (form.symptoms.includes("Panic symptoms")) score += 25;
      if (form.symptoms.includes("Fear returning home")) score += 25;
      if (form.symptoms.includes("Avoiding reminders")) score += 15;
      return score;
    },
  },
  {
    id: "social_worker",
    name: "Social Worker / NGO Follow-up",
    provider: "District NGO / Integrated Family Service Centre",
    category: "Community Support",
    description:
      "For households needing emotional support together with housing, subsidy, family, or recovery assistance.",
    suitableFor: [
      "Family affected by fire",
      "Need practical recovery help",
      "Need follow-up support",
    ],
    contact: "Contact district social worker or nearby NGO service unit",
    availability: "Office hours / case-based follow-up",
    actionLabel: "Find community support",
    score: (form) => {
      let score = 15;
      if (form.affectedByFire) score += 25;
      if (form.supportPreference === "NGO / social worker support") score += 40;
      if (form.symptoms.length >= 3) score += 15;
      return score;
    },
  },
  {
    id: "self_help",
    name: "Self-help Recovery Guide",
    provider: "VsFire Recovery Resources",
    category: "Self-care",
    description:
      "Simple grounding, breathing, sleep, and recovery tips for mild stress after an incident.",
    suitableFor: [
      "Mild stress",
      "Stable but affected",
      "Want practical coping tips",
    ],
    contact: "Available in-app",
    availability: "Anytime",
    actionLabel: "View self-help tips",
    score: (form) => {
      let score = 30;
      if (form.supportPreference === "Self-help tips") score += 40;
      if (form.feeling === "Mostly stable") score += 25;
      if (form.symptoms.length <= 2) score += 10;
      return score;
    },
  },
];

export default function MentalHealthSupportPage() {
  const [form, setForm] = useState<FormState>(initialForm);
  const [showResults, setShowResults] = useState(false);

  const supportScore = useMemo(() => calculateSupportScore(form), [form]);
  const supportLevel = getSupportLevel(form, supportScore);

  const matchedResources = useMemo(() => {
    return resources
      .map((resource) => ({
        ...resource,
        matchScore: Math.min(100, resource.score(form)),
      }))
      .filter((resource) => resource.matchScore >= 35)
      .sort((a, b) => b.matchScore - a.matchScore);
  }, [form]);

  function toggleSymptom(symptom: Symptom) {
    setForm((prev) => ({
      ...prev,
      symptoms: prev.symptoms.includes(symptom)
        ? prev.symptoms.filter((item) => item !== symptom)
        : [...prev.symptoms, symptom],
    }));
  }

  return (
    <main className="min-h-screen bg-[#f8fafc] px-4 pb-32 pt-5 text-black">
      <div className="mx-auto max-w-5xl space-y-4">
        <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Recovery Support</p>

          <h1 className="mt-1 text-3xl font-bold text-gray-900">
            Mental Health Support Matcher
          </h1>

          <p className="mt-2 max-w-3xl text-sm leading-6 text-gray-600">
            Answer a few private questions to find suitable emotional support,
            hotlines, counselling, and community resources after a fire or
            emergency incident.
          </p>

          <div className="mt-4 rounded-2xl bg-blue-50 p-4">
            <p className="text-sm font-semibold text-blue-900">
              This is not a medical diagnosis.
            </p>
            <p className="mt-1 text-sm leading-6 text-blue-800">
              If you feel unsafe or may harm yourself or someone else, seek
              urgent help immediately.
            </p>
          </div>
        </section>

        {!showResults ? (
          <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="space-y-6">
              <QuestionBlock
                title="1. How are you feeling recently?"
                description="Choose the option closest to your current feeling."
              >
                <OptionGrid
                  value={form.feeling}
                  options={[
                    "Mostly stable",
                    "Anxious",
                    "Overwhelmed",
                    "Numb",
                    "Fearful",
                    "Hopeless",
                  ]}
                  onSelect={(value) =>
                    setForm((prev) => ({
                      ...prev,
                      feeling: value as Feeling,
                    }))
                  }
                />
              </QuestionBlock>

              <QuestionBlock
                title="2. Are you experiencing any of these symptoms?"
                description="Select all that apply."
              >
                <MultiOptionGrid
                  values={form.symptoms}
                  options={[
                    "Trouble sleeping",
                    "Nightmares",
                    "Panic symptoms",
                    "Unable to focus",
                    "Fear returning home",
                    "Avoiding reminders",
                    "Physical stress symptoms",
                  ]}
                  onToggle={(value) => toggleSymptom(value as Symptom)}
                />
              </QuestionBlock>

              <QuestionBlock
                title="3. Were you directly affected by the fire or emergency?"
                description="For example, your home, family, workplace, or close neighbor was affected."
              >
                <YesNoButtons
                  value={form.affectedByFire}
                  onChange={(value) =>
                    setForm((prev) => ({ ...prev, affectedByFire: value }))
                  }
                />
              </QuestionBlock>

              <QuestionBlock
                title="4. Do you feel unsafe or unable to cope right now?"
                description="This helps us prioritize urgent support."
              >
                <YesNoButtons
                  value={form.feelsUnsafe}
                  onChange={(value) =>
                    setForm((prev) => ({ ...prev, feelsUnsafe: value }))
                  }
                />
              </QuestionBlock>

              <QuestionBlock
                title="5. Are you having thoughts of harming yourself?"
                description="You can answer honestly. This page is designed to guide you toward support."
              >
                <YesNoButtons
                  value={form.selfHarmThoughts}
                  onChange={(value) =>
                    setForm((prev) => ({ ...prev, selfHarmThoughts: value }))
                  }
                />
              </QuestionBlock>

              <QuestionBlock
                title="6. What type of support would you prefer?"
                description="Choose the support style that feels most comfortable."
              >
                <OptionGrid
                  value={form.supportPreference}
                  options={[
                    "Self-help tips",
                    "Talk to someone now",
                    "NGO / social worker support",
                    "Professional counselling",
                    "Community resources",
                  ]}
                  onSelect={(value) =>
                    setForm((prev) => ({
                      ...prev,
                      supportPreference: value as SupportPreference,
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
                  Find Support Resources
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
            <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    Suggested Support Level
                  </p>

                  <h2 className="mt-1 text-2xl font-bold text-gray-900">
                    {supportLevel}
                  </h2>

                  <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-600">
                    Based on your answers, these resources may be suitable. This
                    result is guidance only, not a diagnosis.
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

              {supportLevel === "Urgent Help" && (
                <div className="mt-5 rounded-2xl bg-red-50 p-4">
                  <p className="text-sm font-semibold text-red-800">
                    Urgent support recommended
                  </p>
                  <p className="mt-1 text-sm leading-6 text-red-700">
                    If you feel unsafe, contact emergency services or a crisis
                    hotline immediately. Do not wait for an online response.
                  </p>
                </div>
              )}
            </section>

            {matchedResources.length === 0 ? (
              <div className="rounded-3xl border border-gray-200 bg-white p-8 text-center shadow-sm">
                <p className="text-sm text-gray-500">
                  No strong match found. You can still contact a social worker,
                  NGO hotline, or community support service directly.
                </p>
              </div>
            ) : (
              matchedResources.map((resource) => (
                <ResourceCard key={resource.id} resource={resource} />
              ))
            )}
          </section>
        )}
      </div>
    </main>
  );
}

function calculateSupportScore(form: FormState) {
  let score = 0;

  if (form.feeling === "Anxious") score += 15;
  if (form.feeling === "Overwhelmed") score += 25;
  if (form.feeling === "Fearful") score += 25;
  if (form.feeling === "Numb") score += 20;
  if (form.feeling === "Hopeless") score += 40;

  score += form.symptoms.length * 8;

  if (form.symptoms.includes("Panic symptoms")) score += 15;
  if (form.symptoms.includes("Nightmares")) score += 10;
  if (form.symptoms.includes("Fear returning home")) score += 15;

  if (form.affectedByFire) score += 10;
  if (form.feelsUnsafe) score += 35;
  if (form.selfHarmThoughts) score += 100;

  return Math.min(100, score);
}

function getSupportLevel(form: FormState, score: number): SupportLevel {
  if (form.selfHarmThoughts || form.feelsUnsafe) return "Urgent Help";
  if (score >= 70) return "Professional Support";
  if (score >= 40) return "Talk to Someone";
  return "Self-care";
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
              ? "border-purple-300 bg-purple-50 text-purple-800"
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
                ? "border-purple-300 bg-purple-50 text-purple-800"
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

function YesNoButtons({
  value,
  onChange,
}: {
  value: boolean | null;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <button
        type="button"
        onClick={() => onChange(true)}
        className={`rounded-2xl border px-4 py-3 text-left text-sm font-medium transition ${
          value === true
            ? "border-purple-300 bg-purple-50 text-purple-800"
            : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
        }`}
      >
        Yes
      </button>

      <button
        type="button"
        onClick={() => onChange(false)}
        className={`rounded-2xl border px-4 py-3 text-left text-sm font-medium transition ${
          value === false
            ? "border-purple-300 bg-purple-50 text-purple-800"
            : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
        }`}
      >
        No
      </button>
    </div>
  );
}

function ResourceCard({
  resource,
}: {
  resource: Resource & { matchScore: number };
}) {
  return (
    <article className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-700">
              {resource.category}
            </span>

            <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
              {getPriorityLabel(resource.matchScore)}
            </span>
          </div>

          <h3 className="mt-3 text-xl font-bold text-gray-900">
            {resource.name}
          </h3>

          <p className="mt-1 text-sm font-medium text-gray-500">
            {resource.provider}
          </p>

          <p className="mt-3 text-sm leading-6 text-gray-700">
            {resource.description}
          </p>
        </div>

        <div className="shrink-0 rounded-2xl bg-gray-50 px-4 py-3 text-center">
          <p className="text-xs font-medium text-gray-500">Match</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">
            {resource.matchScore}%
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl bg-gray-50 p-4">
          <p className="text-sm font-semibold text-gray-900">Suitable For</p>

          <ul className="mt-2 space-y-1 text-sm text-gray-600">
            {resource.suitableFor.map((item) => (
              <li key={item}>• {item}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl bg-gray-50 p-4">
          <p className="text-sm font-semibold text-gray-900">Contact</p>

          <p className="mt-2 text-sm text-gray-600">{resource.contact}</p>

          <p className="mt-2 text-sm text-gray-600">
            Availability: {resource.availability}
          </p>

          <button
            type="button"
            className="mt-4 rounded-2xl bg-black px-4 py-2.5 text-sm font-semibold text-white hover:bg-gray-800"
          >
            {resource.actionLabel}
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
