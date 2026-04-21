import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/mongo";
import { requireAdmin } from "@/lib/session-helpers";
import { COL, type ReminderDoc } from "@/lib/fund-collections";

const postSchema = z.object({
  userId: z.string().min(1),
  message: z.string().min(1).max(1000),
});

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
  const { userId, message } = parsed.data;
  const u = await db.collection("user").findOne({ id: userId });
  if (!u) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }
  const doc: ReminderDoc = {
    userId,
    message,
    createdAt: new Date(),
    createdBy: session.user.id,
  };
  await db.collection(COL.reminders).insertOne(doc);
  return NextResponse.json({ ok: true });
}
