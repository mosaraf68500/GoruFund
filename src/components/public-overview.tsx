"use client";

import { useEffect, useState } from "react";

type Overview = {
  fund: {
    monthlyContributionPerMember: number;
    targetCowAmount: number;
  };
  members: {
    id: string;
    name: string;
    totalPaid: number;
    due: number;
    lastPaidAt: string | null;
  }[];
  recentPayments: {
    userId: string;
    memberName: string;
    amount: number;
    createdAt: string;
    note: string | null;
  }[];
  notices: { message: string; createdAt: string }[];
};

export function PublicOverview() {
  const [data, setData] = useState<Overview | null>(null);

  useEffect(() => {
    fetch("/api/public/overview")
      .then((r) => r.json())
      .then((j) => setData(j))
      .catch(() => setData(null));
  }, []);

  if (!data) {
    return <p className="text-sm text-zinc-500">ডেটা লোড হচ্ছে...</p>;
  }

  return (
    <div className="space-y-10">
      <section id="noticeboard" className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="mb-3 text-xl font-semibold">Noticeboard</h2>
        <ul className="space-y-2 text-sm">
          {data.notices.length === 0 && <li>এখনও কোনো নোটিশ নেই।</li>}
          {data.notices.map((n, i) => (
            <li key={i} className="rounded-lg border border-zinc-100 px-3 py-2 dark:border-zinc-800">
              <p>{n.message}</p>
              <p className="mt-1 text-xs text-zinc-500">
                {new Date(n.createdAt).toLocaleString("bn-BD")}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section id="members" className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="mb-3 text-xl font-semibold">কোন member এর কত টাকা বাকি</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-700">
                <th className="p-2">নাম</th>
                <th className="p-2">মোট জমা</th>
                <th className="p-2">বাকি</th>
                <th className="p-2">শেষ জমা</th>
              </tr>
            </thead>
            <tbody>
              {data.members.slice(0, 20).map((m) => (
                <tr key={m.id} className="border-b border-zinc-100 dark:border-zinc-800">
                  <td className="p-2">{m.name}</td>
                  <td className="p-2">৳ {m.totalPaid.toLocaleString("bn-BD")}</td>
                  <td className="p-2 text-rose-600 dark:text-rose-400">৳ {m.due.toLocaleString("bn-BD")}</td>
                  <td className="p-2">
                    {m.lastPaidAt ? new Date(m.lastPaidAt).toLocaleDateString("bn-BD") : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="payments" className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="mb-3 text-xl font-semibold">কে কখন টাকা জমা দিয়েছে</h2>
        <ul className="space-y-2 text-sm">
          {data.recentPayments.map((p, i) => (
            <li key={i} className="rounded-lg border border-zinc-100 px-3 py-2 dark:border-zinc-800">
              <span className="font-medium">{p.memberName}</span> — ৳ {p.amount.toLocaleString("bn-BD")}{" "}
              ({new Date(p.createdAt).toLocaleString("bn-BD")})
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

