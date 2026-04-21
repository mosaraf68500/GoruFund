"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { ThemeToggle } from "@/components/theme-toggle";

type Props = {
  name?: string | null;
  isAdmin?: boolean;
};

export function UserBar({ name, isAdmin }: Props) {
  const router = useRouter();

  async function signOut() {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <header className="border-b border-zinc-200 bg-white/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-4">
          <Link href="/" className="font-semibold text-emerald-800 dark:text-emerald-400">
            গরু ফান্ড
          </Link>
          {!isAdmin && (
            <Link
              href="/dashboard"
              className="text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
            >
              ড্যাশবোর্ড
            </Link>
          )}
          {isAdmin && (
            <span className="text-xs font-medium text-amber-700 dark:text-amber-400">
              এডমিন
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="max-w-[12rem] truncate text-sm text-zinc-600 dark:text-zinc-400">
            {name}
          </span>
          <ThemeToggle />
          <button
            type="button"
            onClick={() => void signOut()}
            className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm dark:border-zinc-600"
          >
            বের হন
          </button>
        </div>
      </div>
    </header>
  );
}
