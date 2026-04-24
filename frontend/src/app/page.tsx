"use client";

import Link from "next/link";
import { useAppStore } from "@/src/store/useAppStore";
import { translations } from "@/src/lib/translations";
import { useAuthStore } from "../store/useAuthStore";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function HomePage() {
  const language = useAppStore((state) => state.language);
  const t = translations[language];

  const router = useRouter();
  const token = useAuthStore((s) => s.token);

  useEffect(() => {
    if (token) {
      router.replace("/map"); // or push
    }
  }, [token]);

  if (token) {
    return null; // or a loading spinner
  }

  return (
    <main className="min-h-screen bg-white text-black">
      <section className="mx-auto flex max-w-6xl flex-col items-center px-8 py-20 text-center">
        <span className="mb-4 rounded-full bg-orange-100 px-4 py-1 text-sm font-medium text-orange-700">
          Community Fire Safety & Emergency Response
        </span>

        <h1 className="max-w-4xl text-4xl font-bold leading-tight md:text-6xl">
          Prevent fire risks earlier. Respond faster during emergencies.
        </h1>

        <p className="mt-6 max-w-2xl text-lg leading-8 text-gray-600">
          VSFire helps residents report hazards, track building risk, receive
          emergency updates, and coordinate support during fire incidents
          through one accessible platform.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link href="/register">
            <button className="rounded-xl bg-black px-6 py-3 text-base font-semibold text-white hover:bg-gray-800">
              {t.register}
            </button>
          </Link>

          <Link href="/login">
            <button className="rounded-xl border border-gray-300 px-6 py-3 text-base font-semibold hover:bg-gray-100">
              {t.login}
            </button>
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-8 pb-20">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-gray-200 p-6 shadow-sm">
            <h2 className="text-xl font-semibold">Hazard Reporting</h2>
            <p className="mt-3 text-gray-600">
              Users can report blocked exits, broken alarms, fire hazards, and
              other safety issues with photos and location details.
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 p-6 shadow-sm">
            <h2 className="text-xl font-semibold">Risk Awareness</h2>
            <p className="mt-3 text-gray-600">
              Buildings can be viewed by area and risk level, helping residents
              understand nearby hazards and stay prepared.
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 p-6 shadow-sm">
            <h2 className="text-xl font-semibold">Emergency Support</h2>
            <p className="mt-3 text-gray-600">
              During incidents, users can access emergency information, locate
              shelters and aid points, and receive important alerts.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
