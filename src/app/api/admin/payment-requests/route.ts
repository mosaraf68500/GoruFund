import { NextResponse } from "next/server";
import { z } from "zod";
import { ObjectId } from "mongodb";
import { db } from "@/lib/mongo";
import { requireAdmin } from "@/lib/session-helpers";
import { COL, type ContributionDoc } from "@/lib/fund-collections";

const patchSchema = z.object({
  requestId: z.string().min(1),
  action: z.enum(["approve", "reject"]),
  adminNote: z.string().optional(),
});

export async function GET() {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const list = await db
    .collection(COL.paymentRequests)
    .find({})
    .sort({ createdAt: -1 })
    .limit(100)
    .toArray();

  const userIds = [...new Set(list.map((r) => r.userId as string))];
  const users = await db
    .collection("user")
    .find({ id: { $in: userIds } })
    .project({ id: 1, name: 1, email: 1 })
    .toArray();
  const byId = Object.fromEntries(users.map((u) => [u.id, u]));

  const enriched = list.map((r) => ({
    ...r,
    _id: r._id instanceof ObjectId ? r._id.toString() : String(r._id),
    user: byId[r.userId as string] ?? null,
  }));

  return NextResponse.json({ requests: enriched });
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
  const { requestId, action, adminNote } = parsed.data;

  let oid: ObjectId;
  try {
    oid = new ObjectId(requestId);
  } catch {
    return NextResponse.json({ error: "Bad id" }, { status: 400 });
  }

  const reqDoc = await db.collection(COL.paymentRequests).findOne({
    _id: oid,
  });
  if (!reqDoc || reqDoc.status !== "pending") {
    return NextResponse.json({ error: "Request not found or closed" }, { status: 404 });
  }

  if (action === "reject") {
    await db.collection(COL.paymentRequests).updateOne(
      { _id: oid },
      {
        $set: {
          status: "rejected",
          respondedAt: new Date(),
          adminNote,
        },
      }
    );
    return NextResponse.json({ ok: true });
  }

  const contribution: ContributionDoc = {
    userId: reqDoc.userId as string,
    amount: reqDoc.amount as number,
    source: "bkash_approval",
    paymentRequestId: requestId,
    createdAt: new Date(),
    recordedBy: session.user.id,
  };
  await db.collection(COL.contributions).insertOne(contribution);
  await db.collection(COL.paymentRequests).updateOne(
    { _id: oid },
    {
      $set: {
        status: "approved",
        respondedAt: new Date(),
        adminNote,
      },
    }
  );
  return NextResponse.json({ ok: true });
}
