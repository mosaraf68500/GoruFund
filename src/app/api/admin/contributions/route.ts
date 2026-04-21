import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/mongo";
import { requireAdmin } from "@/lib/session-helpers";
import { COL, type ContributionDoc } from "@/lib/fund-collections";

const postSchema = z.object({
  userId: z.string().min(1),
  amount: z.number().positive(),
  note: z.string().optional(),
});

export async function GET() {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const rows = await db
    .collection(COL.contributions)
    .find({})
    .sort({ createdAt: -1 })
    .limit(200)
    .toArray();
  return NextResponse.json({ contributions: rows });
}

export async function POST(req: Request) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const json = await req.json().catch(() => null);
  const parsed = postSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }
  const { userId, amount, note } = parsed.data;
  const u = await db.collection("user").findOne({ id: userId });
  if (!u) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }
  const doc: ContributionDoc = {
    userId,
    amount,
    note,
    source: "manual",
    createdAt: new Date(),
    recordedBy: session.user.id,
  };
  await db.collection(COL.contributions).insertOne(doc);
  return NextResponse.json({ ok: true });
}
