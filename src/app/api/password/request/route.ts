import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/mongo";

const bodySchema = z.object({
  method: z.enum(["email", "phone"]),
  email: z.string().email().optional(),
  phone: z.string().min(6).optional(),
});

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const { method } = parsed.data;
  let email = parsed.data.email?.toLowerCase().trim();
  let phone: string | undefined;

  if (method === "phone") {
    phone = parsed.data.phone?.trim();
    if (!phone) {
      return NextResponse.json({ error: "ফোন নাম্বার দিন" }, { status: 400 });
    }
    const user = await db.collection("user").findOne({ phone });
    if (!user?.email) {
      return NextResponse.json(
        { error: "এই ফোন দিয়ে কোনো অ্যাকাউন্ট পাওয়া যায়নি" },
        { status: 404 }
      );
    }
    email = String(user.email).toLowerCase();
  }

  if (!email) {
    return NextResponse.json({ error: "ইমেইল দিন" }, { status: 400 });
  }

  await auth.api.requestPasswordReset({
    body: {
      email,
      redirectTo: `${process.env.BETTER_AUTH_URL || "http://localhost:3000"}/reset-password`,
    },
    headers: new Headers(),
  });

  // Expose latest token only in development to test without email provider.
  if (process.env.NODE_ENV !== "production") {
    const challenge = await db
      .collection("fund_password_reset_challenges")
      .find({ email, used: false })
      .sort({ createdAt: -1 })
      .limit(1)
      .toArray();
    return NextResponse.json({
      ok: true,
      message: "ভেরিফিকেশন টোকেন তৈরি হয়েছে",
      devToken: challenge[0]?.token ?? null,
      method,
      phone: phone ?? null,
      email,
    });
  }

  return NextResponse.json({
    ok: true,
    message: "ভেরিফিকেশন লিংক ইমেইলে পাঠানো হয়েছে",
  });
}

