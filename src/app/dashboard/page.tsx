"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface Entry {
  id: string;
  amount: number;
  note: string;
  date: string;
  createdAt: string;
}

interface UserData {
  name: string;
  email: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserData | null>(null);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [total, setTotal] = useState(0);
  const [goal] = useState(10000);
  const [error, setError] = useState("");
  const [csrfToken, setCsrfToken] = useState("");

  const fetchCsrf = useCallback(async () => {
    const res = await fetch("/api/csrf-token");
    const json = await res.json();
    setCsrfToken(json.token);
  }, []);

  const fetchData = useCallback(async () => {
    const [meRes, savingsRes] = await Promise.all([
      fetch("/api/me"),
      fetch("/api/savings"),
    ]);

    if (!meRes.ok) {
      router.push("/login");
      return;
    }

    const meJson = await meRes.json();
    setUser(meJson.user);

    const savingsJson = await savingsRes.json();
    setEntries(savingsJson.entries);
    setTotal(savingsJson.total);
  }, [router]);

  useEffect(() => {
    fetchCsrf();
    fetchData();
  }, [fetchCsrf, fetchData]);

  async function handleAddEntry(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const form = new FormData(e.currentTarget);
    const data = {
      amount: parseFloat(form.get("amount") as string),
      note: form.get("note") as string,
      date: form.get("date") as string,
    };

    const res = await fetch("/api/savings", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-csrf-token": csrfToken,
      },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const json = await res.json();
      setError(json.error ?? "Failed to add entry");
      return;
    }

    await fetchCsrf();
    await fetchData();
    (e.target as HTMLFormElement).reset();
  }

  const progress = Math.min((total / goal) * 100, 100);

  return (
    <div className="flex-1 max-w-4xl w-full mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Kolo Kept</h1>
          {user && <p className="text-gray-600">Welcome, {user.name}</p>}
        </div>
        <Link
          href="/dashboard/settings"
          className="text-sm text-gray-600 hover:text-gray-900 underline"
        >
          Settings
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-2">Total Saved</h2>
        <p className="text-4xl font-bold text-blue-600">${total.toFixed(2)}</p>
        <div className="mt-4">
          <div className="flex justify-between text-sm text-gray-600 mb-1">
            <span>Goal: ${goal.toFixed(2)}</span>
            <span>{progress.toFixed(0)}%</span>
          </div>
          <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 rounded-full transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Add Entry</h2>
        <form onSubmit={handleAddEntry} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            name="amount"
            type="number"
            step="0.01"
            min="0.01"
            required
            placeholder="Amount"
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            name="note"
            type="text"
            required
            placeholder="Note"
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            name="date"
            type="date"
            required
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="py-2 px-4 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Add
          </button>
        </form>
        {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Savings Entries</h2>
        {entries.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No entries yet. Start saving!</p>
        ) : (
          <div className="space-y-3">
            {entries.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div>
                  <p className="font-medium text-gray-900">${entry.amount.toFixed(2)}</p>
                  <p className="text-sm text-gray-600">{entry.note}</p>
                </div>
                <p className="text-sm text-gray-500">{entry.date}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
