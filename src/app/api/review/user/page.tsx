import { NextResponse } from "next/server";
import Link from "next/link";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function UserPage({
  searchParams,
}: {
  searchParams: Promise<{ key?: string }>;
}) {
  const { key } = await searchParams;
  const secret = process.env.VISITOR_SECRET;
  if (!secret || key !== secret) {
    // Pretend the page does not exist
    return (
      <main className="mx-auto grid min-h-screen max-w-md place-items-center px-4">
        <p className="text-sm text-white/40">Not found.</p>
      </main>
    );
  }

  // Server-side fetch of the current count
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  let count = 0;
  try {
    const res = await fetch(`${baseUrl}/api/review/visit`, { cache: "no-store" });
    const json = await res.json();
    count = json.count ?? 0;
  } catch {
    count = 0;
  }

  return (
    <main className="relative mx-auto grid min-h-screen max-w-md place-items-center px-4">
      <div className="w-full text-center">
        <p className="eyebrow">ELEVATE — Visitor Counter</p>

        <div className="relative mx-auto mt-8 grid h-64 w-64 place-items-center">
          {/* Animated ring */}
          <svg
            viewBox="0 0 200 200"
            className="absolute inset-0 h-full w-full animate-spin-slow"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#E4C77A" />
                <stop offset="50%" stopColor="#C8A24A" />
                <stop offset="100%" stopColor="#7E6329" />
              </linearGradient>
            </defs>
            <circle
              cx="100"
              cy="100"
              r="88"
              fill="none"
              stroke="url(#ring)"
              strokeWidth="2"
              strokeDasharray="6 10"
              strokeLinecap="round"
            />
          </svg>

          {/* Glow */}
          <div
            className="absolute inset-8 rounded-full bg-gold-500/10 blur-2xl animate-pulse-soft"
            aria-hidden="true"
          />

          {/* Center circle */}
          <div className="relative grid h-44 w-44 place-items-center rounded-full border border-gold-500/40 bg-gradient-to-b from-white/10 to-white/0 shadow-gold backdrop-blur-md animate-fade-up">
            <div className="text-center">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-300/80">
                Total Visits
              </p>
              <p className="mt-2 text-5xl font-bold tabular-nums gold-text animate-count-in">
                {count.toLocaleString("en-IN")}
              </p>
            </div>
          </div>
        </div>

        <p className="mt-8 text-[12px] text-white/40">
          Live count from Upstash Redis. Refreshes on reload.
        </p>

        <Link
          href="/s/elevate-menswear"
          className="mt-6 inline-block text-[12px] text-gold-300 underline underline-offset-4"
        >
          ← Back to hub
        </Link>
      </div>
    </main>
  );
}