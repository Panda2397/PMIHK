import { ArrowVoteIcon } from "./ArrowVoteIcon";

export function ForumVoteBar({
  score,
  myReaction,
  onUpvote,
  onDownvote,
}: {
  score: number;
  myReaction: 1 | -1 | null;
  onUpvote: () => void;
  onDownvote: () => void;
}) {
  return (
    <div className="flex items-center gap-2 rounded-full bg-gray-100 px-2 py-1">
      <button
        type="button"
        onClick={onUpvote}
        className={`flex h-8 w-8 items-center justify-center rounded-full transition ${
          myReaction === 1
            ? "bg-orange-100 text-orange-600"
            : "text-gray-500 hover:bg-gray-200"
        }`}
      >
        <ArrowVoteIcon />
      </button>

      <span className="min-w-[2rem] text-center text-sm font-semibold text-gray-800">
        {score}
      </span>

      <button
        type="button"
        onClick={onDownvote}
        className={`flex h-8 w-8 items-center justify-center rounded-full transition ${
          myReaction === -1
            ? "bg-blue-100 text-blue-600"
            : "text-gray-500 hover:bg-gray-200"
        }`}
      >
        <ArrowVoteIcon className="rotate-180" />
      </button>
    </div>
  );
}
