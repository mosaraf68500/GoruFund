import { NextResponse } from "next/server";
import { db } from "@/lib/mongo";
import { requireMember } from "@/lib/session-helpers";
import { COL } from "@/lib/fund-collections";
import { getFundConfig, estimatePurchaseDate } from "@/lib/fund-service";

export async function GET() {
  const session = await requireMember();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = session.user.id;
  const config = await getFundConfig();

  const memberCount = await db.collection("user").countDocuments({});
  const contribAgg = await db
    .collection(COL.contributions)
    .aggregate<{ total: number }>([
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ])
    .toArray();
  const totalCollected = contribAgg[0]?.total ?? 0;

  const myAgg = await db
    .collection(COL.contributions)
    .aggregate<{ total: number }>([
      { $match: { userId } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ])
    .toArray();
  const myTotal = myAgg[0]?.total ?? 0;

  const { monthsLeft, estimatedDate } = estimatePurchaseDate(
    config.targetCowAmount,
    totalCollected,
    config.monthlyContributionPerMember,
    memberCount
  );

  const notices = await db
    .collection(COL.notices)
    .find({})
    .sort({ createdAt: -1 })
    .limit(10)
    .toArray();

  const myReminders = await db
    .collection(COL.reminders)
    .find({ userId })
    .sort({ createdAt: -1 })
    .limit(20)
    .toArray();

  const pendingReq = await db.collection(COL.paymentRequests).findOne({
    userId,
    status: "pending",
  });

  return NextResponse.json({
    user: {
      name: session.user.name,
      email: session.user.email,
      phone: (session.user as { phone?: string }).phone ?? null,
    },
    fund: {
      monthlyContributionPerMember: config.monthlyContributionPerMember,
      targetCowAmount: config.targetCowAmount,
      totalCollected,
      memberCount,
      myTotal,
      nextPurchaseDate: config.nextPurchaseDate,
      monthsLeft,
      estimatedPurchaseDate: estimatedDate?.toISOString() ?? null,
    },
    notices,
    reminders: myReminders,
    pendingPaymentRequest: pendingReq,
  });
}
