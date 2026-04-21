import { headers } from "next/headers";
import { auth } from "@/lib/auth";

export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}

export async function requireMember() {
  const session = await getSession();
  if (!session?.user) return null;
  return session;
}

export async function requireAdmin() {
  const session = await getSession();
  if (!session?.user) return null;
  const role = (session.user as { role?: string }).role;
  if (role !== "admin") return null;
  return session;
}
