import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/mongo";
import { COL } from "@/lib/fund-collections";

const bodySchema = z.object({
  method: z.enum(["email", "phone"]),
  email: z.string().email().optional(),
  phone: z.string().min(6).optional(),
  token: z.string().min(6),
  newPassword: z.string().min(6),
});

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const { method, token, newPassword } = parsed.data;
  const email = parsed.data.email?.toLowerCase().trim();
  const phone = parsed.data.phone?.trim();
  const now = new Date();

  const challenge = await db.collection(COL.passwordResetChallenges).findOne({
    token,
    used: false,
    expiresAt: { $gt: now },
  });

  if (!challenge) {
    return NextResponse.json(
      { error: "টোকেন ভুল বা মেয়াদ শেষ" },
      { status: 400 }
    );
  }

  if (method === "email") {
    if (!email || String(challenge.email).toLowerCase() !== email) {
      return NextResponse.json({ error: "ইমেইল মিলেনি" }, { status: 400 });
    }
  } else {
    if (!phone || String(challenge.phone ?? "") !== phone) {
      return NextResponse.json({ error: "ফোন ভেরিফিকেশন ব্যর্থ" }, { status: 400 });
    }
  }

  await auth.api.resetPassword({
    body: {
      token,
      newPassword,
    },
    headers: new Headers(),
  });

  await db.collection(COL.passwordResetChallenges).updateMany(
    { token },
    {
      $set: {
        used: true,
        usedAt: now,
      },
    }
  );

  return NextResponse.json({ ok: true });
}

