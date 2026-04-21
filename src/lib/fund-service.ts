import { db } from "@/lib/mongo";
import {
  COL,
  type FundConfigDoc,
} from "@/lib/fund-collections";

export async function getFundConfig(): Promise<FundConfigDoc> {
  const doc = await db
    .collection(COL.config)
    .findOne({ _id: "config" } as never);
  if (!doc) {
    const defaults: FundConfigDoc = {
      _id: "config",
      monthlyContributionPerMember: 200,
      targetCowAmount: 80000,
      nextPurchaseDate: null,
    };
    await db.collection(COL.config).insertOne(defaults as never);
    return defaults;
  }
  return doc as unknown as FundConfigDoc;
}

export function estimatePurchaseDate(
  targetCowAmount: number,
  totalCollected: number,
  monthlyPerMember: number,
  memberCount: number
): { monthsLeft: number | null; estimatedDate: Date | null } {
  if (memberCount <= 0 || monthlyPerMember <= 0) {
    return { monthsLeft: null, estimatedDate: null };
  }
  const remainder = Math.max(0, targetCowAmount - totalCollected);
  if (remainder === 0) {
    return { monthsLeft: 0, estimatedDate: new Date() };
  }
  const monthlyTotal = monthlyPerMember * memberCount;
  const monthsLeft = Math.ceil(remainder / monthlyTotal);
  const estimated = new Date();
  estimated.setMonth(estimated.getMonth() + monthsLeft);
  return { monthsLeft, estimatedDate: estimated };
}
