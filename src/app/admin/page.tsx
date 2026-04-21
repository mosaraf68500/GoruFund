"use client";

import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { UserBar } from "@/components/user-bar";

type Member = {
  id: string;
  name: string;
  email: string;
  phone?: string;
};

type Fund = {
  monthlyContributionPerMember: number;
  targetCowAmount: number;
  nextPurchaseDate: string | null;
  totalCollected: number;
  memberCount: number;
  monthsLeft: number | null;
  estimatedPurchaseDate: string | null;
  pendingPayments: number;
};

export default function AdminPage() {
  const { data: sessionData } = authClient.useSession();
  const [fund, setFund] = useState<Fund | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [contributions, setContributions] = useState<
    { userId: string; amount: number; note?: string; createdAt: string }[]
  >([]);
  const [payReqs, setPayReqs] = useState<
    {
      _id: string;
      userId: string;
      amount: number;
      status: string;
      bkashNumber?: string;
      transactionRef?: string;
      user: { name?: string; email?: string } | null;
    }[]
  >([]);
  const [notices, setNotices] = useState<{ message: string; createdAt: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  const [newMember, setNewMember] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
  });
  const [fundForm, setFundForm] = useState({
    monthlyContributionPerMember: 200,
    targetCowAmount: 80000,
    nextPurchaseDate: "",
  });
  const [contrib, setContrib] = useState({
    userId: "",
    amount: "200",
    note: "",
  });
  const [noticeText, setNoticeText] = useState("");
  const [reminder, setReminder] = useState({ userId: "", message: "" });

  const loadAll = useCallback(async () => {
    setMsg(null);
    try {
      const [s, m, c, p, n, f] = await Promise.all([
        fetch("/api/admin/summary"),
        fetch("/api/admin/members"),
        fetch("/api/admin/contributions"),
        fetch("/api/admin/payment-requests"),
        fetch("/api/admin/notices"),
        fetch("/api/admin/fund"),
      ]);
      if (s.ok) {
        const j = await s.json();
        setFund(j.fund);
        setFundForm({
          monthlyContributionPerMember: j.fund.monthlyContributionPerMember,
          targetCowAmount: j.fund.targetCowAmount,
          nextPurchaseDate: j.fund.nextPurchaseDate || "",
        });
      }
      if (m.ok) {
        const j = await m.json();
        setMembers(j.members);
      }
      if (c.ok) {
        const j = await c.json();
        setContributions(j.contributions);
      }
      if (p.ok) {
        const j = await p.json();
        setPayReqs(j.requests);
      }
      if (n.ok) {
        const j = await n.json();
        setNotices(j.notices);
      }
      if (f.ok) {
        const j = await f.json();
        setFundForm({
          monthlyContributionPerMember: j.config.monthlyContributionPerMember,
          targetCowAmount: j.config.targetCowAmount,
          nextPurchaseDate: j.config.nextPurchaseDate || "",
        });
      }
    } catch {
      setMsg("লোড করা যায়নি");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  async function addMember(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/admin/members", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newMember.name,
        email: newMember.email,
        password: newMember.password,
        phone: newMember.phone || undefined,
      }),
    });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) {
      setMsg((j as { error?: string }).error || "ব্যর্থ");
      return;
    }
    setNewMember({ name: "", email: "", password: "", phone: "" });
    await loadAll();
  }

  async function saveFund(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/admin/fund", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        monthlyContributionPerMember: fundForm.monthlyContributionPerMember,
        targetCowAmount: fundForm.targetCowAmount,
        nextPurchaseDate: fundForm.nextPurchaseDate || null,
      }),
    });
    await loadAll();
  }

  async function addContrib(e: React.FormEvent) {
    e.preventDefault();
    if (!contrib.userId) return;
    await fetch("/api/admin/contributions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: contrib.userId,
        amount: Number(contrib.amount),
        note: contrib.note || undefined,
      }),
    });
    setContrib({ ...contrib, note: "" });
    await loadAll();
  }

  async function updateMember(m: Member) {
    await fetch(`/api/admin/members/${m.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: m.name, phone: m.phone ?? "" }),
    });
    await loadAll();
  }

  async function removeMember(id: string) {
    if (!confirm("নিশ্চিত?")) return;
    await fetch(`/api/admin/members/${id}`, { method: "DELETE" });
    await loadAll();
  }

  async function postNotice(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/admin/notices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: noticeText }),
    });
    setNoticeText("");
    await loadAll();
  }

  async function sendReminder(e: React.FormEvent) {
    e.preventDefault();
    if (!reminder.userId) return;
    await fetch("/api/admin/reminders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(reminder),
    });
    setReminder({ userId: "", message: "" });
    await loadAll();
  }

  async function handlePay(id: string, action: "approve" | "reject") {
    await fetch("/api/admin/payment-requests", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ requestId: id, action }),
    });
    await loadAll();
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-zinc-500">
        লোড হচ্ছে…
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <UserBar name={sessionData?.user?.name} isAdmin />
      <main className="mx-auto max-w-4xl space-y-10 px-4 py-10">
        <h1 className="text-2xl font-bold">এডমিন ড্যাশবোর্ড</h1>
        {msg && <p className="text-red-600">{msg}</p>}

        {fund && (
          <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="mb-4 text-lg font-semibold">হিসাব সারাংশ</h2>
            <div className="grid gap-3 text-sm sm:grid-cols-2">
              <p>
                মোট জমা: <strong>৳ {fund.totalCollected.toLocaleString("bn-BD")}</strong>
              </p>
              <p>
                সদস্য: <strong>{fund.memberCount}</strong>
              </p>
              <p>
                অপেক্ষমান বিকাশ অনুরোধ: <strong>{fund.pendingPayments}</strong>
              </p>
              <p>
                আনুমানিক গরু কেনা:{" "}
                <strong>
                  {fund.estimatedPurchaseDate
                    ? new Date(fund.estimatedPurchaseDate).toLocaleDateString("bn-BD")
                    : "—"}
                </strong>
              </p>
            </div>
          </section>
        )}

        <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-4 text-lg font-semibold">ফান্ড সেটিং</h2>
          <form onSubmit={saveFund} className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs">মাসিক চাঁদা (জন প্রতি)</label>
              <input
                type="number"
                className="w-full rounded border border-zinc-300 px-2 py-1 dark:border-zinc-600 dark:bg-zinc-950"
                value={fundForm.monthlyContributionPerMember}
                onChange={(e) =>
                  setFundForm({
                    ...fundForm,
                    monthlyContributionPerMember: Number(e.target.value),
                  })
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-xs">গরুর লক্ষ্য টাকা</label>
              <input
                type="number"
                className="w-full rounded border border-zinc-300 px-2 py-1 dark:border-zinc-600 dark:bg-zinc-950"
                value={fundForm.targetCowAmount}
                onChange={(e) =>
                  setFundForm({ ...fundForm, targetCowAmount: Number(e.target.value) })
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-xs">পরবর্তী কেনার তারিখ (ISO)</label>
              <input
                className="w-full rounded border border-zinc-300 px-2 py-1 dark:border-zinc-600 dark:bg-zinc-950"
                placeholder="2026-06-01"
                value={fundForm.nextPurchaseDate}
                onChange={(e) =>
                  setFundForm({ ...fundForm, nextPurchaseDate: e.target.value })
                }
              />
            </div>
            <div className="sm:col-span-3">
              <button
                type="submit"
                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm text-white"
              >
                সেভ
              </button>
            </div>
          </form>
        </section>

        <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-4 text-lg font-semibold">নতুন সদস্য</h2>
          <form onSubmit={addMember} className="grid gap-2 sm:grid-cols-2">
            <input
              placeholder="নাম"
              required
              className="rounded border border-zinc-300 px-2 py-1 dark:border-zinc-600 dark:bg-zinc-950"
              value={newMember.name}
              onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
            />
            <input
              placeholder="ইমেইল"
              type="email"
              required
              className="rounded border border-zinc-300 px-2 py-1 dark:border-zinc-600 dark:bg-zinc-950"
              value={newMember.email}
              onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
            />
            <input
              placeholder="পাসওয়ার্ড"
              type="password"
              required
              className="rounded border border-zinc-300 px-2 py-1 dark:border-zinc-600 dark:bg-zinc-950"
              value={newMember.password}
              onChange={(e) => setNewMember({ ...newMember, password: e.target.value })}
            />
            <input
              placeholder="ফোন"
              className="rounded border border-zinc-300 px-2 py-1 dark:border-zinc-600 dark:bg-zinc-950"
              value={newMember.phone}
              onChange={(e) => setNewMember({ ...newMember, phone: e.target.value })}
            />
            <button
              type="submit"
              className="rounded-lg bg-zinc-800 px-4 py-2 text-sm text-white dark:bg-zinc-200 dark:text-zinc-900"
            >
              যোগ করুন
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-4 text-lg font-semibold">সদস্য তালিকা</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-700">
                  <th className="p-2">নাম</th>
                  <th className="p-2">ইমেইল</th>
                  <th className="p-2">ফোন</th>
                  <th className="p-2"></th>
                </tr>
              </thead>
              <tbody>
                {members.map((m) => (
                  <tr key={m.id} className="border-b border-zinc-100 dark:border-zinc-800">
                    <td className="p-2">
                      <input
                        className="w-full min-w-[8rem] rounded border px-1 dark:bg-zinc-950"
                        defaultValue={m.name}
                        onBlur={(e) =>
                          void updateMember({ ...m, name: e.target.value })
                        }
                      />
                    </td>
                    <td className="p-2 text-zinc-600">{m.email}</td>
                    <td className="p-2">
                      <input
                        className="w-full min-w-[6rem] rounded border px-1 dark:bg-zinc-950"
                        defaultValue={m.phone ?? ""}
                        onBlur={(e) =>
                          void updateMember({ ...m, phone: e.target.value })
                        }
                      />
                    </td>
                    <td className="p-2">
                      <button
                        type="button"
                        className="text-red-600 text-xs"
                        onClick={() => void removeMember(m.id)}
                      >
                        মুছুন
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-4 text-lg font-semibold">টাকা যোগ করুন (নগদ/হিসাব)</h2>
          <form onSubmit={addContrib} className="flex flex-wrap gap-2">
            <select
              className="rounded border border-zinc-300 px-2 py-1 dark:border-zinc-600 dark:bg-zinc-950"
              value={contrib.userId}
              onChange={(e) => setContrib({ ...contrib, userId: e.target.value })}
              required
            >
              <option value="">সদস্য বেছে নিন</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
            <input
              type="number"
              placeholder="টাকা"
              className="w-28 rounded border px-2 py-1 dark:bg-zinc-950"
              value={contrib.amount}
              onChange={(e) => setContrib({ ...contrib, amount: e.target.value })}
            />
            <input
              placeholder="নোট"
              className="min-w-[8rem] flex-1 rounded border px-2 py-1 dark:bg-zinc-950"
              value={contrib.note}
              onChange={(e) => setContrib({ ...contrib, note: e.target.value })}
            />
            <button type="submit" className="rounded bg-emerald-600 px-3 py-1 text-sm text-white">
              জমা রাখুন
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-amber-200 bg-amber-50/50 p-6 dark:border-amber-900 dark:bg-amber-950/20">
          <h2 className="mb-4 text-lg font-semibold">বিকাশ অনুরোধ</h2>
          {payReqs.filter((p) => p.status === "pending").length === 0 ? (
            <p className="text-sm text-zinc-600">কোনো অপেক্ষমান অনুরোধ নেই।</p>
          ) : (
            <ul className="space-y-3">
              {payReqs
                .filter((p) => p.status === "pending")
                .map((p) => (
                  <li
                    key={p._id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-white px-3 py-2 text-sm dark:border-amber-800 dark:bg-zinc-900"
                  >
                    <span>
                      {p.user?.name ?? p.userId} · ৳ {p.amount}{" "}
                      {p.transactionRef ? `· ${p.transactionRef}` : ""}
                    </span>
                    <span className="flex gap-2">
                      <button
                        type="button"
                        className="rounded bg-emerald-600 px-2 py-1 text-white"
                        onClick={() => void handlePay(p._id, "approve")}
                      >
                        গ্রহণ
                      </button>
                      <button
                        type="button"
                        className="rounded border border-red-300 px-2 py-1 text-red-700"
                        onClick={() => void handlePay(p._id, "reject")}
                      >
                        প্রত্যাখ্যান
                      </button>
                    </span>
                  </li>
                ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-4 text-lg font-semibold">নোটিশ পাঠান</h2>
          <form onSubmit={postNotice} className="space-y-2">
            <textarea
              className="w-full rounded border border-zinc-300 p-2 dark:border-zinc-600 dark:bg-zinc-950"
              rows={3}
              value={noticeText}
              onChange={(e) => setNoticeText(e.target.value)}
              required
            />
            <button type="submit" className="rounded bg-zinc-800 px-4 py-2 text-sm text-white">
              প্রকাশ করুন
            </button>
          </form>
          <ul className="mt-4 space-y-2 text-sm">
            {notices.map((n, i) => (
              <li key={i} className="rounded border border-zinc-100 px-2 py-1 dark:border-zinc-800">
                {n.message}
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-4 text-lg font-semibold">চাঁদা না দিলে রিমাইন্ডার</h2>
          <form onSubmit={sendReminder} className="flex flex-wrap gap-2">
            <select
              className="rounded border px-2 py-1 dark:bg-zinc-950"
              value={reminder.userId}
              onChange={(e) =>
                setReminder({ ...reminder, userId: e.target.value })
              }
              required
            >
              <option value="">সদস্য</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
            <input
              className="min-w-[12rem] flex-1 rounded border px-2 py-1 dark:bg-zinc-950"
              placeholder="বার্তা"
              value={reminder.message}
              onChange={(e) =>
                setReminder({ ...reminder, message: e.target.value })
              }
              required
            />
            <button type="submit" className="rounded bg-rose-600 px-3 py-1 text-sm text-white">
              পাঠান
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-4 text-lg font-semibold">সাম্প্রতিক জমা রেকর্ড</h2>
          <ul className="text-sm text-zinc-700 dark:text-zinc-300">
            {contributions.slice(0, 15).map((c, i) => (
              <li key={i}>
                {c.userId.slice(0, 8)}… — ৳ {c.amount}{" "}
                {c.note ? `(${c.note})` : ""}{" "}
                <span className="text-zinc-400">
                  {new Date(c.createdAt).toLocaleString("bn-BD")}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
