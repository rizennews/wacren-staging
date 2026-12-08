'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { RotateCcw } from 'lucide-react';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = 'hidden';
    return () => {
      html.style.overflow = prev;
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[2147483000] flex flex-col items-center justify-center overflow-hidden bg-[#0072bc] px-5 text-white select-none">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 55% at 50% 0%, rgba(0,38,66,0.6) 0%, rgba(0,114,188,0) 70%)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%]"
        style={{
          background:
            'radial-gradient(ellipse 65% 65% at 50% 100%, rgba(124,196,242,0.28) 0%, rgba(0,114,188,0) 72%)',
        }}
      />

      <div className="relative z-10 flex max-w-xl flex-col items-center text-center">
        <p className="text-4xl font-semibold text-white/70 sm:text-5xl">500</p>
        <h1 className="mt-1 text-[2.4rem] leading-tight font-bold tracking-tight text-white sm:text-6xl">
          Something went wrong.
        </h1>
        <p className="mt-3 max-w-md text-sm text-white/80 sm:text-base">
          An unexpected error occurred on wacren.net. Please try again or return to the homepage.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#ffffff] px-6 py-2.5 text-sm font-semibold text-[#002642] shadow-lg transition hover:bg-white/90"
          >
            <RotateCcw aria-hidden className="h-4 w-4" />
            <span>Try again</span>
          </button>
          <Link
            href="/en"
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/30 bg-[#002642]/45 px-6 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:border-white/60 hover:bg-[#002642]/70"
          >
            Back to home
          </Link>
        </div>

        {error?.digest && (
          <p className="mt-10 font-mono text-xs text-white/60">
            Reference: {error.digest}
          </p>
        )}
      </div>
    </div>
  );
}
