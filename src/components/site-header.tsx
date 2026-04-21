import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";

export function SiteHeader({
  showAuth = true,
}: {
  showAuth?: boolean;
}) {
  return (
    <header className="border-b border-zinc-200 bg-white/80 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/80">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="font-semibold tracking-tight text-emerald-800 dark:text-emerald-400">
          গরু ফান্ড
        </Link>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          {showAuth && (
            <nav className="flex items-center gap-2 text-sm">
              <Link
                href="/login"
                className="rounded-md px-2 py-1 text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                লগইন
              </Link>
              <Link
                href="/register"
                className="rounded-md bg-emerald-600 px-3 py-1.5 font-medium text-white hover:bg-emerald-700"
              >
                নিবন্ধন
              </Link>
            </nav>
          )}
        </div>
      </div>
    </header>
  );
}
