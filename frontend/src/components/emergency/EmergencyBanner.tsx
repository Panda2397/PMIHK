export function EmergencyBanner({ message }: { message?: string | null }) {
  return (
    <div className="rounded-3xl border border-red-200 bg-red-50 p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-700">
          🚨
        </div>

        <div>
          <p className="text-sm font-semibold text-red-700">
            Emergency Mode Active
          </p>

          <p className="mt-1 text-sm text-red-600">
            {message ?? "Emergency response features are currently enabled."}
          </p>
        </div>
      </div>
    </div>
  );
}
