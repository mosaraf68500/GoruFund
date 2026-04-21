import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/mongo";
import { requireAdmin } from "@/lib/session-helpers";
import { COL, type FundConfigDoc } from "@/lib/fund-collections";
import { getFundConfig } from "@/lib/fund-service";

const patchSchema = z.object({
  monthlyContributionPerMember: z.number().positive().optional(),
  targetCowAmount: z.number().positive().optional(),
  nextPurchaseDate: z.string().nullable().optional(),
});

export async function GET() {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const config = await getFundConfig();
  return NextResponse.json({ config });
}

export async function PATCH(req: Request) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const json = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }
  const data = parsed.data;
  const $set: Partial<FundConfigDoc> = {};
  if (data.monthlyContributionPerMember !== undefined) {
    $set.monthlyContributionPerMember = data.monthlyContributionPerMember;
  }
  if (data.targetCowAmount !== undefined) {
    $set.targetCowAmount = data.targetCowAmount;
  }
  if (data.nextPurchaseDate !== undefined) {
    $set.nextPurchaseDate = data.nextPurchaseDate;
  }
  if (Object.keys($set).length === 0) {
    return NextResponse.json({ ok: true });
  }
  await db.collection(COL.config).updateOne(
    { _id: "config" } as never,
    { $set: $set as Record<string, unknown> },
    { upsert: true }
  );
  return NextResponse.json({ ok: true });
}
