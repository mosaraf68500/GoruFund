"use client";

import Link from "next/link";
import { useState } from "react";
import { SiteHeader } from "@/components/site-header";

type Method = "email" | "phone";

export default function ForgotPasswordPage() {
  const [method, setMethod] = useState<Method>("email");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [devToken, setDevToken] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setDevToken(null);
    setLoading(true);
    try {
      const res = await fetch("/api/password/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          method,
          ...(method === "email" ? { email } : { phone }),
        }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError((j as { error?: string }).error || "রিকোয়েস্ট ব্যর্থ");
        return;
      }
      setMessage((j as { message?: string }).message || "রিকোয়েস্ট পাঠানো হয়েছে");
      setDevToken((j as { devToken?: string | null }).devToken ?? null);
    } catch {
      setError("কিছু একটা সমস্যা হয়েছে");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-md px-4 py-16">
        <h1 className="mb-2 text-2xl font-bold">পাসওয়ার্ড রিসেট</h1>
        <p className="mb-6 text-sm text-zinc-600 dark:text-zinc-400">
          Email verify বা Phone verify করে নতুন পাসওয়ার্ড সেট করতে পারবেন।
        </p>
        <div className="mb-4 flex gap-2">
          <button
            type="button"
            onClick={() => setMethod("email")}
            className={`rounded-lg px-3 py-1.5 text-sm ${method === "email" ? "bg-emerald-600 text-white" : "border border-zinc-300 dark:border-zinc-600"}`}
          >
            Email verify
          </button>
          <button
            type="button"
            onClick={() => setMethod("phone")}
            className={`rounded-lg px-3 py-1.5 text-sm ${method === "phone" ? "bg-emerald-600 text-white" : "border border-zinc-300 dark:border-zinc-600"}`}
          >
            Phone verify
          </button>
        </div>
        <form onSubmit={submit} className="space-y-4">
          {error && <p className="text-sm text-red-600">{error}</p>}
          {message && <p className="text-sm text-emerald-700 dark:text-emerald-400">{message}</p>}
          {method === "email" ? (
            <div>
              <label className="mb-1 block text-sm font-medium">ইমেইল</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-600 dark:bg-zinc-900"
              />
            </div>
          ) : (
            <div>
              <label className="mb-1 block text-sm font-medium">ফোন নম্বর</label>
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-600 dark:bg-zinc-900"
              />
            </div>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-emerald-600 py-2.5 font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            {loading ? "অপেক্ষা..." : "ভেরিফিকেশন শুরু করুন"}
          </button>
        </form>

        {devToken && (
          <div className="mt-6 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm dark:border-amber-800 dark:bg-amber-950/30">
            <p className="font-medium">Development Token</p>
            <code className="mt-1 block break-all">{devToken}</code>
          </div>
        )}

        <p className="mt-6 text-sm text-zinc-600 dark:text-zinc-400">
          টোকেন পাওয়ার পরে{" "}
          <Link href="/reset-password" className="font-medium text-emerald-700 underline dark:text-emerald-400">
            এখানে
          </Link>{" "}
          নতুন পাসওয়ার্ড সেট করুন।
        </p>
      </main>
    </div>
  );
}

