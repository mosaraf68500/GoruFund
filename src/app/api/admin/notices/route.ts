import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/mongo";
import { requireAdmin } from "@/lib/session-helpers";
import { COL, type NoticeDoc } from "@/lib/fund-collections";

const postSchema = z.object({
  message: z.string().min(1).max(2000),
});

export async function GET() {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const notices = await db
    .collection(COL.notices)
    .find({})
    .sort({ createdAt: -1 })
    .limit(50)
    .toArray();
  return NextResponse.json({ notices });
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
  const doc: NoticeDoc = {
    message: parsed.data.message,
    createdAt: new Date(),
    createdBy: session.user.id,
  };
  await db.collection(COL.notices).insertOne(doc);
  return NextResponse.json({ ok: true });
}
