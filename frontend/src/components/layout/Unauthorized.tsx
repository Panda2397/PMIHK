import Link from "next/link";

export default function Unauthorized() {
  return (
    <div className="flex h-[100dvh] items-center justify-center bg-gray-50">
      <div className="rounded-xl bg-white p-8 shadow-lg">
        <h2 className="mb-4 text-2xl font-bold text-gray-900">Unauthorized</h2>
        <p className="mb-6 text-gray-700">
          You must be logged in to view this content. Please{" "}
          <Link
            href="/login"
            className="font-medium text-blue-600 hover:underline"
          >
            log in
          </Link>{" "}
          to continue.
        </p>
        <Link
          href="/login"
          className="inline-block rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Log in
        </Link>
      </div>
    </div>
  );
}
