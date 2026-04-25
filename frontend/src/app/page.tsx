"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/src/store/useAppStore";
import { translations } from "@/src/lib/translations";
import { useAuthStore } from "@/src/store/useAuthStore";

export default function HomePage() {
  const language = useAppStore((state) => state.language);
  const t = translations[language];

  const router = useRouter();
  const token = useAuthStore((s) => s.token);

  useEffect(() => {
    if (token) {
      router.replace("/map");
    }
  }, [token, router]);

  if (token) {
    return null;
  }

  return (
    <main className="min-h-screen bg-[#f8fafc] px-5 py-8 text-black">
      <section className="mx-auto flex max-w-md flex-col">
        <div className="rounded-3xl bg-black px-6 py-8 text-white shadow-lg">
          <span className="inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-medium">
            Community Fire Safety Platform
          </span>

          <h1 className="mt-4 text-3xl font-bold leading-tight">
            Prevent fire risks earlier. Respond faster during emergencies.
          </h1>

          <p className="mt-4 text-sm leading-6 text-white/80">
            VSFire helps residents report hazards, check building risks, locate
            nearby shelters, and access emergency support through one
            mobile-friendly platform.
          </p>

          <div className="mt-6 flex gap-3">
            <Link href="/register" className="flex-1">
              <button className="w-full rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-black">
                {t.register}
              </button>
            </Link>

            <Link href="/login" className="flex-1">
              <button className="w-full rounded-2xl border border-white/30 px-4 py-3 text-sm font-semibold text-white">
                {t.login}
              </button>
            </Link>
          </div>
        </div>

        <div className="mt-6 space-y-3">
          <FeatureCard
            title="Hazard Reporting"
            description="Residents can report blocked exits, broken alarms, and other fire hazards with photo and location details."
          />
          <FeatureCard
            title="Risk Awareness"
            description="Users can view nearby estates and understand building risk levels based on recent safety reports."
          />
          <FeatureCard
            title="Emergency Support"
            description="During incidents, users can access maps, shelters, and essential support information quickly."
          />
        </div>
      </section>
    </main>
  );
}

function FeatureCard({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
      <h2 className="text-base font-semibold text-gray-900">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-gray-600">{description}</p>
    </div>
  );
}