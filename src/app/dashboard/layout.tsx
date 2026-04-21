import { redirect } from "next/navigation";
import { requireMember } from "@/lib/session-helpers";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireMember();
  if (!session) redirect("/login");
  const role = (session.user as { role?: string }).role;
  if (role === "admin") redirect("/admin");
  return <>{children}</>;
}
