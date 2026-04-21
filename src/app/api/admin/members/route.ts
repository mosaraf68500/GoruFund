import { NextResponse } from "next/server";
import { z } from "zod";
import { APIError } from "better-auth";
import { db } from "@/lib/mongo";
import { auth } from "@/lib/auth";
import { requireAdmin } from "@/lib/session-helpers";

const createSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
  phone: z.string().optional(),
});

export async function GET() {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const users = await db
    .collection("user")
    .find(
      {},
      {
        projection: {
          _id: 0,
          id: 1,
          name: 1,
          email: 1,
          role: 1,
          phone: 1,
          createdAt: 1,
        },
      }
    )
    .toArray();
  return NextResponse.json({ members: users });
}

export async function POST(req: Request) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const json = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }
  const { name, email, password, phone } = parsed.data;

  const existing = await db.collection("user").findOne({
    email: { $regex: new RegExp(`^${escapeRegex(email)}$`, "i") },
  });
  if (existing) {
    return NextResponse.json({ error: "ইমেইল আগে থেকেই আছে" }, { status: 409 });
  }

  try {
    const result = await auth.api.signUpEmail({
      body: {
        name,
        email,
        password,
        ...(phone ? { phone } : {}),
      },
      headers: new Headers(),
    });
    return NextResponse.json({ ok: true, user: result?.user });
  } catch (e) {
    if (e instanceof APIError) {
      return NextResponse.json({ error: e.message }, { status: 400 });
    }
    throw e;
  }
}

function escapeRegex(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
