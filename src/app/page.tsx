import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-1 items-center justify-center">
      <div className="max-w-md w-full mx-4 text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Kolo Kept</h1>
        <p className="text-lg text-gray-600 mb-8">
          Track your savings, reach your goals.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/signup"
            className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors"
          >
            Sign Up
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center justify-center px-6 py-3 rounded-lg border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
          >
            Log In
          </Link>
        </div>
      </div>
    </div>
  );
}
