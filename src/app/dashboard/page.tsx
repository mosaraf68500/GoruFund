"use client";

import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { UserBar } from "@/components/user-bar";

type Summary = {
  user: { name: string; email: string; phone: string | null };
  fund: {
    monthlyContributionPerMember: number;
    targetCowAmount: number;
    totalCollected: number;
    memberCount: number;
    myTotal: number;
    nextPurchaseDate: string | null;
    monthsLeft: number | null;
    estimatedPurchaseDate: string | null;
  };
  notices: { message: string; createdAt: string }[];
  reminders: { message: string; createdAt: string }[];
  pendingPaymentRequest: unknown | null;
};

export default function DashboardPage() {
  const { data: sessionData } = authClient.useSession();
  const [data, setData] = useState<Summary | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [amount, setAmount] = useState("200");
  const [bkash, setBkash] = useState("");
  const [txn, setTxn] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setErr(null);
    const res = await fetch("/api/member/summary");
    if (!res.ok) {
      setErr("ডেটা লোড করা যায়নি");
      return;
    }
    const j = (await res.json()) as Summary;
    setData(j);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function sendRequest(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/member/payment-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: Number(amount),
          bkashNumber: bkash || undefined,
          transactionRef: txn || undefined,
        }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErr((j as { error?: string }).error || "অনুরোধ ব্যর্থ");
        return;
      }
      setBkash("");
      setTxn("");
      await load();
    } finally {
      setSubmitting(false);
    }
  }

  if (!data && !err) {
    return (
      <div className="flex min-h-screen items-center justify-center text-zinc-500">
        লোড হচ্ছে…
      </div>
    );
  }

  if (err && !data) {
    return (
      <div className="p-8 text-center text-red-600">
        {err}
      </div>
    );
  }

  if (!data) return null;

  const f = data.fund;
  const remainder = Math.max(0, f.targetCowAmount - f.totalCollected);

  return (
    <div className="min-h-screen">
      <UserBar name={data.user.name || sessionData?.user?.name} />
      <main className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="mb-8 text-2xl font-bold">আমার ড্যাশবোর্ড</h1>

        <div className="mb-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">আমার মোট জমা</p>
            <p className="text-3xl font-bold text-emerald-700 dark:text-emerald-400">
              ৳ {f.myTotal.toLocaleString("bn-BD")}
            </p>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">মোট সদস্য</p>
            <p className="text-3xl font-bold">{f.memberCount}</p>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">সবার মোট জমা</p>
            <p className="text-3xl font-bold">৳ {f.totalCollected.toLocaleString("bn-BD")}</p>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">গরুর লক্ষ্য টাকা</p>
            <p className="text-3xl font-bold">৳ {f.targetCowAmount.toLocaleString("bn-BD")}</p>
          </div>
        </div>

        <section className="mb-10 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-2 text-lg font-semibold">গরু কেনার আনুমানিক সময়</h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {f.nextPurchaseDate
              ? `পরিকল্পিত তারিখ: ${new Date(f.nextPurchaseDate).toLocaleDateString("bn-BD")}`
              : f.estimatedPurchaseDate
                ? `আনুমানিক: ${new Date(f.estimatedPurchaseDate).toLocaleDateString("bn-BD")} (${f.monthsLeft ?? "?"} মাস বাকি)`
                : `আনুমানিক মাস বাকি: ${f.monthsLeft ?? "—"}`}
          </p>
          <p className="mt-2 text-sm text-zinc-500">
            মাসিক প্রত্যাশিত চাঁদা (প্রতি জন): ৳ {f.monthlyContributionPerMember} · বাকি টাকা: ৳{" "}
            {remainder.toLocaleString("bn-BD")}
          </p>
        </section>

        <section className="mb-10 rounded-2xl border border-amber-200 bg-amber-50/80 p-6 dark:border-amber-900 dark:bg-amber-950/30">
          <h2 className="mb-3 text-lg font-semibold">বিকাশে টাকা দিয়েছেন?</h2>
          {data.pendingPaymentRequest ? (
            <p className="text-sm text-amber-900 dark:text-amber-200">
              আপনার একটি অনুরোধ অপেক্ষমান আছে। এডমিন নিশ্চিত করলে জমা যোগ হবে।
            </p>
          ) : (
            <form onSubmit={sendRequest} className="space-y-3">
              {err && <p className="text-sm text-red-600">{err}</p>}
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium">টাকার পরিমাণ</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-600 dark:bg-zinc-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">বিকাশ নম্বর (ঐচ্ছিক)</label>
                  <input
                    value={bkash}
                    onChange={(e) => setBkash(e.target.value)}
                    className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-600 dark:bg-zinc-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">ট্রানজেকশন আইডি</label>
                  <input
                    value={txn}
                    onChange={(e) => setTxn(e.target.value)}
                    className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-600 dark:bg-zinc-900"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
              >
                {submitting ? "পাঠানো…" : "এডমিনের কাছে নিশ্চিত করতে অনুরোধ"}
              </button>
            </form>
          )}
        </section>

        {data.notices.length > 0 && (
          <section className="mb-10">
            <h2 className="mb-3 text-lg font-semibold">নোটিশ</h2>
            <ul className="space-y-2">
              {data.notices.map((n, i) => (
                <li
                  key={i}
                  className="rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
                >
                  {n.message}
                </li>
              ))}
            </ul>
          </section>
        )}

        {data.reminders.length > 0 && (
          <section>
            <h2 className="mb-3 text-lg font-semibold">রিমাইন্ডার</h2>
            <ul className="space-y-2">
              {data.reminders.map((r, i) => (
                <li
                  key={i}
                  className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm dark:border-rose-900 dark:bg-rose-950/40"
                >
                  {r.message}
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </div>
  );
}
