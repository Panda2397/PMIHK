export function ForumReplyForm({
  value,
  onChange,
  onSubmit,
  isSubmitting,
  placeholder,
  submitLabel = "Post Reply",
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (event: React.FormEvent) => void;
  isSubmitting?: boolean;
  placeholder?: string;
  submitLabel?: string;
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="mt-4 rounded-2xl border border-gray-200 bg-gray-50 p-4"
    >
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={4}
        placeholder={placeholder}
        className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-black"
      />

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-3 rounded-2xl bg-black px-5 py-3 text-sm font-semibold text-white disabled:bg-gray-400"
      >
        {isSubmitting ? "Posting..." : submitLabel}
      </button>
    </form>
  );
}
