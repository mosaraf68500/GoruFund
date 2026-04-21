import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/mongo";
import { requireMember } from "@/lib/session-helpers";
import { COL, type PaymentRequestDoc } from "@/lib/fund-collections";

const bodySchema = z.object({
  amount: z.number().positive(),
  bkashNumber: z.string().optional(),
  transactionRef: z.string().optional(),
});

export async function POST(req: Request) {
  const session = await requireMember();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const json = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }
  const { amount, bkashNumber, transactionRef } = parsed.data;
  const userId = session.user.id;

  const existing = await db.collection(COL.paymentRequests).findOne({
    userId,
    status: "pending",
  });
  if (existing) {
    return NextResponse.json(
      { error: "আপনার একটি অনুরোধ ইতিমধ্যে অপেক্ষমান আছে" },
      { status: 409 }
    );
  }

  const doc: PaymentRequestDoc = {
    userId,
    amount,
    bkashNumber,
    transactionRef,
    status: "pending",
    createdAt: new Date(),
  };
  await db.collection(COL.paymentRequests).insertOne(doc);
  return NextResponse.json({ ok: true });
}

export async function GET() {
  const session = await requireMember();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const list = await db
    .collection(COL.paymentRequests)
    .find({ userId: session.user.id })
    .sort({ createdAt: -1 })
    .limit(50)
    .toArray();
  return NextResponse.json({ requests: list });
}
