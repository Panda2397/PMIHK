"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import api from "@/src/lib/api";

type BlockOption = {
  id: number;
  name: string;
};

export function BlockChooserCard({
  buildingId,
  mode,
}: {
  buildingId: number | string;
  mode: "issues" | "forum";
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [blocks, setBlocks] = useState<BlockOption[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    async function fetchBlocks() {
      try {
        setIsLoading(true);

        const response = await api.get(`/buildings/${buildingId}/blocks`);
        setBlocks(response.data.items ?? response.data);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchBlocks();
  }, [isOpen, buildingId]);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="rounded-2xl border border-gray-200 bg-white px-4 py-4 text-left transition hover:bg-gray-50"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-700">
            <BuildingIcon />
          </div>

          <div>
            <p className="text-sm font-semibold text-gray-900">Choose Block</p>
            <p className="text-xs text-gray-500">
              View block {mode === "issues" ? "issues" : "forum"}
            </p>
          </div>
        </div>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-[3000] flex items-end justify-center bg-black/40 px-4 pb-4 sm:items-center sm:pb-0">
          <div className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Select Block
                </p>
                <h2 className="mt-1 text-2xl font-bold text-gray-900">
                  Choose a block
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-full bg-gray-100 px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-200"
              >
                ✕
              </button>
            </div>

            <div className="mt-5 space-y-2">
              {isLoading ? (
                <div className="rounded-2xl bg-gray-50 p-4 text-sm text-gray-500">
                  Loading blocks...
                </div>
              ) : blocks.length === 0 ? (
                <div className="rounded-2xl bg-gray-50 p-4 text-sm text-gray-500">
                  No blocks found.
                </div>
              ) : (
                blocks.map((block) => (
                  <Link
                    key={block.id}
                    href={`/buildings/${buildingId}/blocks/${block.id}/${mode}`}
                    className="block rounded-2xl border border-gray-200 bg-white p-4 transition hover:bg-gray-50"
                  >
                    <p className="text-sm font-semibold text-gray-900">
                      {block.name}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Open block {mode}
                    </p>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function BuildingIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
    >
      <path d="M3 21h18" />
      <path d="M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16" />
      <path d="M9 8h1" />
      <path d="M14 8h1" />
      <path d="M9 12h1" />
      <path d="M14 12h1" />
      <path d="M9 16h1" />
      <path d="M14 16h1" />
    </svg>
  );
}
