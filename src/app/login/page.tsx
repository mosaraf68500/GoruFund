"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { SiteHeader } from "@/components/site-header";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { data, error: err } = await authClient.signIn.email({
        email,
        password,
      });
      if (err) {
        setError(err.message || "লগইন ব্যর্থ");
        return;
      }
      router.refresh();
      const role = (data?.user as { role?: string } | undefined)?.role;
      router.push(role === "admin" ? "/admin" : "/dashboard");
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
        <h1 className="mb-2 text-2xl font-bold">লগইন</h1>
        <p className="mb-8 text-sm text-zinc-600 dark:text-zinc-400">
          এডমিন: <code className="rounded bg-zinc-200 px-1 dark:bg-zinc-800">admin123@gmail.com</code>
        </p>
        <form onSubmit={onSubmit} className="space-y-4">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200">
              {error}
            </div>
          )}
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
          <div>
            <label className="mb-1 block text-sm font-medium">পাসওয়ার্ড</label>
            <div className="flex gap-2">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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
            {loading ? "অপেক্ষা…" : "লগইন"}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-zinc-600 dark:text-zinc-400">
          <Link href="/forgot-password" className="mr-3 font-medium text-emerald-700 underline dark:text-emerald-400">
            পাসওয়ার্ড ভুলে গেছেন?
          </Link>
        </p>
        <p className="mt-3 text-center text-sm text-zinc-600 dark:text-zinc-400">
          অ্যাকাউন্ট নেই?{" "}
          <Link href="/register" className="font-medium text-emerald-700 underline dark:text-emerald-400">
            নিবন্ধন
          </Link>
        </p>
      </main>
    </div>
  );
}
