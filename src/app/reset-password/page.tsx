"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { SiteHeader } from "@/components/site-header";

type Method = "email" | "phone";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [method, setMethod] = useState<Method>("email");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setOk(null);
    setLoading(true);
    try {
      const res = await fetch("/api/password/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          method,
          token,
          newPassword,
          ...(method === "email" ? { email } : { phone }),
        }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError((j as { error?: string }).error || "রিসেট ব্যর্থ");
        return;
      }
      setOk("পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে");
      router.push("/login");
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
        <h1 className="mb-2 text-2xl font-bold">নতুন পাসওয়ার্ড সেট করুন</h1>
        <p className="mb-6 text-sm text-zinc-600 dark:text-zinc-400">
          forgot password থেকে পাওয়া token দিয়ে reset করুন।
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
          {ok && <p className="text-sm text-emerald-700 dark:text-emerald-400">{ok}</p>}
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
          <div>
            <label className="mb-1 block text-sm font-medium">ভেরিফিকেশন টোকেন</label>
            <input
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-600 dark:bg-zinc-900"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">নতুন পাসওয়ার্ড</label>
            <div className="flex gap-2">
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-600 dark:bg-zinc-900"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="rounded-lg border border-zinc-300 px-3 text-sm dark:border-zinc-600"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-emerald-600 py-2.5 font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            {loading ? "অপেক্ষা..." : "পাসওয়ার্ড আপডেট"}
          </button>
        </form>
        <p className="mt-6 text-sm text-zinc-600 dark:text-zinc-400">
          টোকেন নেই?{" "}
          <Link href="/forgot-password" className="font-medium text-emerald-700 underline dark:text-emerald-400">
            Forgot Password
          </Link>
        </p>
      </main>
    </div>
  );
}

