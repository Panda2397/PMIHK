import Link from "next/link";
import { formatDateTime } from "@/src/lib/formatDateTime";

export function ForumPostHeader({
  post,
  buildingId,
  blockId,
}: {
  post: any;
  buildingId: number;
  blockId: number;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      {/* LEFT */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-3">
          {post.isAnonymous ? (
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gray-200 text-sm font-bold text-gray-700">
              {post.author.name.charAt(0).toUpperCase()}
            </div>
          ) : (
            <Link href={`/users/${post.author.id}`}>
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gray-200 text-sm font-bold text-gray-700 transition hover:bg-gray-300">
                {post.author.name.charAt(0).toUpperCase()}
              </div>
            </Link>
          )}

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {post.isAnonymous ? (
                <div className="text-sm font-semibold text-gray-900">
                  {post.author.name}
                </div>
              ) : (
                <Link
                  href={`/users/${post.author.id}`}
                  className="text-sm font-semibold text-gray-900 hover:underline"
                >
                  {post.author.name}
                </Link>
              )}

              <span className="text-xs text-gray-500">
                {formatDateTime(post.createdAt)}
              </span>

              <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-700">
                {post.postType}
              </span>
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-gray-500">
              <Link
                href={`/buildings/${buildingId}/forum`}
                className="hover:text-black hover:underline"
              >
                {post.building.name}
              </Link>

              <span>·</span>

              <Link
                href={`/buildings/${buildingId}/blocks/${blockId}/forum`}
                className="hover:text-black hover:underline"
              >
                {post.block.name}
              </Link>

              <span>·</span>

              <span>Updated {formatDateTime(post.updatedAt)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT */}
      <div className="shrink-0">
        <Link href={`/buildings/${buildingId}/blocks/${blockId}/forum/new`}>
          <button className="flex h-10 min-w-[30px] items-center justify-center rounded-2xl border border-gray-300 px-4 text-sm font-semibold text-gray-800 transition hover:bg-gray-100">
            + Post
          </button>
        </Link>
      </div>
    </div>
  );
}
