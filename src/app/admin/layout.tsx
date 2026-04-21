import { redirect } from "next/navigation";
import { getSession } from "@/lib/session-helpers";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session?.user) redirect("/login");
  const role = (session.user as { role?: string }).role;
  if (role !== "admin") redirect("/dashboard");
  return <>{children}</>;
}
