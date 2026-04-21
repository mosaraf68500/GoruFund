import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { PublicOverview } from "@/components/public-overview";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader showAuth={false} />

      <nav className="border-b border-zinc-200 bg-white/80 dark:border-zinc-800 dark:bg-zinc-950/80">
        <div className="mx-auto flex max-w-5xl flex-wrap gap-4 px-4 py-3 text-sm">
          <a href="#hero" className="hover:text-emerald-600">Hero</a>
          <a href="#noticeboard" className="hover:text-emerald-600">Noticeboard</a>
          <a href="#members" className="hover:text-emerald-600">Member Due</a>
          <a href="#payments" className="hover:text-emerald-600">Payment History</a>
          <a href="#resources" className="hover:text-emerald-600">Important Resource</a>
        </div>
      </nav>

      <main className="mx-auto w-full max-w-5xl flex-1 space-y-12 px-4 py-10">
        <section className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100">
          <strong>Banner:</strong> মাসিক চাঁদা ৳২০০ · স্বচ্ছ হিসাব · সবাই মিলে গরু কেনা
        </section>

        <section id="hero" className="rounded-3xl bg-zinc-900 px-6 py-12 text-white dark:bg-zinc-800">
          <p className="mb-2 text-xs uppercase tracking-[0.2em] text-emerald-300">
            গ্রামের গরু ফান্ড প্ল্যাটফর্ম
          </p>
          <h1 className="mb-4 text-3xl font-bold sm:text-5xl">
            একসাথে টাকা জমা, স্বচ্ছ হিসাব, সময়মতো আপডেট
          </h1>
          <p className="mb-6 max-w-3xl text-zinc-200">
            এখানে দেখবেন কার কত বাকি, কে কবে টাকা জমা দিয়েছে, এবং ফান্ডের গুরুত্বপূর্ণ
            আপডেট।
          </p>
          <div className="flex gap-3">
            <Link href="/register" className="rounded-xl bg-emerald-500 px-5 py-2.5 font-semibold text-white hover:bg-emerald-600">
              Member হোন
            </Link>
            <Link href="/login" className="rounded-xl border border-zinc-300 px-5 py-2.5 font-semibold hover:bg-zinc-700">
              লগইন
            </Link>
          </div>
        </section>

        <PublicOverview />

        <section id="resources" className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-3 text-xl font-semibold">Important Resource</h2>
          <ul className="space-y-2 text-sm">
            <li>মাসিক চাঁদা (প্রতি member): ৳ ২০০</li>
            <li>Payment method: নগদ / বিকাশ request</li>
            <li>Admin approval ছাড়া বিকাশ payment final হবে না</li>
            <li>সব update Noticeboard-এ publish হবে</li>
          </ul>
        </section>
      </main>

      <footer className="border-t border-zinc-200 bg-zinc-50 py-8 text-center text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
        <p className="font-semibold">GoruFund Footer</p>
        <p>স্বচ্ছতা · সময়মতো রিমাইন্ডার · সবার জন্য হিসাব দৃশ্যমান</p>
        <div className="mt-3 flex justify-center gap-4">
          <Link href="/login" className="underline">Login</Link>
          <Link href="/register" className="underline">Register</Link>
          <a href="#noticeboard" className="underline">Noticeboard</a>
        </div>
      </footer>
    </div>
  );
}
