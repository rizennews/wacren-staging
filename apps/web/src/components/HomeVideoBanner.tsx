'use client';

import { useEffect, useState } from 'react';
import { Play, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

export function HomeVideoBanner({
  videoId,
  leftText,
  rightText,
  playLabel,
  closeLabel,
}: {
  videoId: string;
  leftText: string;
  rightText: string;
  playLabel: string;
  closeLabel: string;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <>
      <section aria-label={playLabel} className="relative overflow-hidden bg-gradient-to-br from-[#002642] via-[#00395e] to-[#0072bc] py-32 text-white sm:py-44 lg:py-52">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(50rem_28rem_at_80%_15%,rgba(124,196,242,0.28),transparent),radial-gradient(40rem_24rem_at_15%_85%,rgba(0,114,188,0.45),transparent)]"
        />
        {/* Fine-grain gradient texture */}
        <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.32] mix-blend-soft-light">
          <filter id="wacren-video-noise">
            <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#wacren-video-noise)" />
        </svg>
        {/* Subtle WACREN fiber/circuit node traces */}
        <svg aria-hidden viewBox="0 0 1440 420" preserveAspectRatio="xMidYMid slice" className="pointer-events-none absolute inset-0 h-full w-full">
          <g fill="none" stroke="white" strokeOpacity="0.16" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="0,120 140,120 190,170 280,170" />
            <polyline points="0,290 95,290 145,240 220,240" />
            <polyline points="1440,110 1280,110 1220,170 1140,170" />
            <polyline points="1440,305 1310,305 1255,250 1175,250" />
          </g>
          <g fill="white" fillOpacity="0.28">
            <circle cx="280" cy="170" r="4.5" />
            <circle cx="220" cy="240" r="4.5" />
            <circle cx="1140" cy="170" r="4.5" />
            <circle cx="1175" cy="250" r="4.5" />
          </g>
        </svg>

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label={playLabel}
            className="group mx-auto flex w-full flex-col items-center justify-center gap-6 md:flex-row md:gap-10 focus-visible:outline-none"
          >
            <span className="rounded-xl bg-white px-7 py-3 text-lg font-semibold text-navy shadow-lg transition duration-300 group-hover:-translate-x-1 sm:text-2xl">
              {leftText}
            </span>

            <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-white/95 text-navy shadow-2xl ring-8 ring-white/15 transition duration-300 group-hover:scale-110 group-hover:bg-white sm:h-24 sm:w-24">
              <Play aria-hidden className="ml-1 h-8 w-8 fill-current" />
            </span>

            <span className="rounded-xl bg-white px-7 py-3 text-lg font-semibold text-navy shadow-lg transition duration-300 group-hover:translate-x-1 sm:text-2xl">
              {rightText}
            </span>
          </button>
        </div>
      </section>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={playLabel}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-[#001424]/85 p-4 backdrop-blur-md sm:p-8"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-5xl"
            >
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={closeLabel}
                className="absolute -top-11 right-0 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/25"
              >
                <X aria-hidden className="h-5 w-5" />
              </button>
              <div className="aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-2xl ring-1 ring-white/15">
                <iframe
                  src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`}
                  title={playLabel}
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
