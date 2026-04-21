import { NextResponse } from "next/server";
import { db } from "@/lib/mongo";
import { requireAdmin } from "@/lib/session-helpers";
import { COL } from "@/lib/fund-collections";
import { getFundConfig, estimatePurchaseDate } from "@/lib/fund-service";

export async function GET() {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const config = await getFundConfig();
  const memberCount = await db.collection("user").countDocuments({});
  const contribAgg = await db
    .collection(COL.contributions)
    .aggregate<{ total: number }>([
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ])
    .toArray();
  const totalCollected = contribAgg[0]?.total ?? 0;
  const pendingPayments = await db
    .collection(COL.paymentRequests)
    .countDocuments({ status: "pending" });

  const { monthsLeft, estimatedDate } = estimatePurchaseDate(
    config.targetCowAmount,
    totalCollected,
    config.monthlyContributionPerMember,
    memberCount
  );

  return NextResponse.json({
    fund: {
      ...config,
      totalCollected,
      memberCount,
      monthsLeft,
      estimatedPurchaseDate: estimatedDate?.toISOString() ?? null,
      pendingPayments,
    },
  });
}
