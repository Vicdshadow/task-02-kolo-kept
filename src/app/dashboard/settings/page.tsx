"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function SettingsPage() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [csrfToken, setCsrfToken] = useState("");

  const fetchCsrf = useCallback(async () => {
    const res = await fetch("/api/csrf-token");
    const json = await res.json();
    setCsrfToken(json.token);
  }, []);

  useEffect(() => {
    fetchCsrf();
  }, [fetchCsrf]);

  async function handleLogoutEverywhere() {
    setMessage("");
    const res = await fetch("/api/logout-everywhere", {
      method: "POST",
      headers: { "x-csrf-token": csrfToken },
    });

    if (res.ok) {
      setMessage("Logged out of all sessions. Redirecting...");
      setTimeout(() => router.push("/login"), 1500);
    } else {
      setMessage("Failed to log out everywhere.");
    }
  }

  async function handleLogout() {
    setMessage("");
    const res = await fetch("/api/logout", {
      method: "POST",
      headers: { "x-csrf-token": csrfToken },
    });

    if (res.ok) {
      router.push("/login");
    } else {
      setMessage("Failed to log out.");
    }
  }

  return (
    <div className="flex-1 max-w-2xl w-full mx-auto px-4 py-8">
      <Link href="/dashboard" className="text-sm text-blue-600 hover:underline mb-4 inline-block">
        &larr; Back to Dashboard
      </Link>
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Settings</h1>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
        <h2 className="text-lg font-semibold text-gray-900">Session Management</h2>
        <p className="text-sm text-gray-600">
          Log out of all devices and sessions.
        </p>
        <div className="flex gap-3">
          <button
            onClick={handleLogout}
            className="py-2 px-4 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
          >
            Log Out
          </button>
          <button
            onClick={handleLogoutEverywhere}
            className="py-2 px-4 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors"
          >
            Log Out Everywhere
          </button>
        </div>
        {message && (
          <p className="text-sm text-green-600">{message}</p>
        )}
      </div>
    </div>
  );
}
