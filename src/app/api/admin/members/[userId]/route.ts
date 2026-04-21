import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/mongo";
import { requireAdmin } from "@/lib/session-helpers";

const patchSchema = z.object({
  name: z.string().min(1).optional(),
  phone: z.string().optional(),
});

export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ userId: string }> }
) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { userId } = await ctx.params;
  const json = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }
  const data = parsed.data;
  const $set: Record<string, string> = {};
  if (data.name !== undefined) $set.name = data.name;
  if (data.phone !== undefined) $set.phone = data.phone;
  if (Object.keys($set).length === 0) {
    return NextResponse.json({ ok: true });
  }
  const res = await db.collection("user").updateOne({ id: userId }, { $set });
  if (res.matchedCount === 0) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _req: Request,
  ctx: { params: Promise<{ userId: string }> }
) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { userId } = await ctx.params;
  if (userId === session.user.id) {
    return NextResponse.json({ error: "নিজেকে মুছতে পারবেন না" }, { status: 400 });
  }

  await db.collection("session").deleteMany({ userId });
  await db.collection("account").deleteMany({ userId });
  const del = await db.collection("user").deleteOne({ id: userId });
  if (del.deletedCount === 0) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  await db.collection("fund_contributions").deleteMany({ userId });
  await db.collection("fund_payment_requests").deleteMany({ userId });
  await db.collection("fund_reminders").deleteMany({ userId });
  return NextResponse.json({ ok: true });
}
