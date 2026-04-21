import { NextResponse } from "next/server";
import { db } from "@/lib/mongo";
import { COL } from "@/lib/fund-collections";
import { getFundConfig } from "@/lib/fund-service";

function monthsSince(dateInput: Date | string | undefined | null) {
  if (!dateInput) return 1;
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return 1;
  const now = new Date();
  const months =
    (now.getFullYear() - d.getFullYear()) * 12 +
    (now.getMonth() - d.getMonth()) +
    1;
  return Math.max(1, months);
}

export async function GET() {
  const config = await getFundConfig();
  const users = await db
    .collection("user")
    .find({})
    .project({ id: 1, name: 1, createdAt: 1 })
    .toArray();

  const payments = await db
    .collection(COL.contributions)
    .aggregate<{
      _id: string;
      totalPaid: number;
      lastPaidAt: Date | null;
    }>([
      {
        $group: {
          _id: "$userId",
          totalPaid: { $sum: "$amount" },
          lastPaidAt: { $max: "$createdAt" },
        },
      },
    ])
    .toArray();

  const paymentMap = new Map(
    payments.map((p) => [p._id, { totalPaid: p.totalPaid, lastPaidAt: p.lastPaidAt }])
  );

  const members = users.map((u) => {
    const m = paymentMap.get(String(u.id));
    const totalPaid = m?.totalPaid ?? 0;
    const expected = monthsSince(u.createdAt as Date | undefined) * config.monthlyContributionPerMember;
    const due = Math.max(0, expected - totalPaid);
    return {
      id: u.id,
      name: u.name,
      totalPaid,
      due,
      lastPaidAt: m?.lastPaidAt ? new Date(m.lastPaidAt).toISOString() : null,
    };
  });

  const recentPayments = await db
    .collection(COL.contributions)
    .find({})
    .sort({ createdAt: -1 })
    .limit(15)
    .toArray();

  const notices = await db
    .collection(COL.notices)
    .find({})
    .sort({ createdAt: -1 })
    .limit(8)
    .toArray();

  const userMap = new Map(users.map((u) => [u.id, u.name]));

  return NextResponse.json({
    fund: {
      monthlyContributionPerMember: config.monthlyContributionPerMember,
      targetCowAmount: config.targetCowAmount,
    },
    members: members.sort((a, b) => b.due - a.due),
    recentPayments: recentPayments.map((p) => ({
      userId: p.userId,
      memberName: userMap.get(p.userId as string) ?? "Unknown",
      amount: p.amount,
      createdAt: new Date(p.createdAt as Date).toISOString(),
      note: p.note ?? null,
    })),
    notices: notices.map((n) => ({
      message: n.message,
      createdAt: new Date(n.createdAt as Date).toISOString(),
    })),
  });
}

