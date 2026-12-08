'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';

export type MemberLogo = { id: string; name: string; href: string; logo?: string | null; country?: string };

export function MembersCarousel({
  items,
  title = 'Connecting 20 Member Institutions across West & Central Africa',
  ctaLabel = 'Explore our members',
  ctaHref = '/community/members',
}: {
  items: MemberLogo[];
  title?: string;
  ctaLabel?: string;
  ctaHref?: string;
}) {
  if (!items.length) return null;
  const gridItems = items.slice(0, 20);

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
      className="grid grid-cols-2 border-l border-t border-line/70 sm:grid-cols-3 lg:grid-cols-6 dark:border-white/10"
    >
      {/* Centered 2x2 callout on desktop; full-width header on mobile/tablet */}
      <div className="col-span-2 flex flex-col items-center justify-center border-b border-r border-line/70 bg-white px-6 py-10 text-center sm:col-span-3 lg:col-span-2 lg:col-start-3 lg:row-span-2 lg:row-start-2 dark:border-white/10 dark:bg-[#0f1d2b]">
        <h2 className="max-w-xs text-balance text-xl font-bold leading-snug tracking-tight text-navy sm:text-2xl">
          {title}
        </h2>
        <Link
          href={ctaHref}
          className="mt-5 inline-flex min-h-10 items-center justify-center rounded-full bg-navy px-6 py-2 text-sm font-semibold text-white transition hover:bg-brand dark:bg-brand dark:hover:bg-brand-dark"
        >
          {ctaLabel}
        </Link>
      </div>

      {gridItems.map((m) => (
        <Link
          key={m.id}
          href={m.href}
          title={m.name}
          className="group flex min-h-[6.5rem] items-center justify-center border-b border-r border-line/70 bg-white p-5 transition duration-200 hover:bg-sky/35 dark:border-white/10 dark:bg-[#0f1d2b] dark:hover:bg-white/[0.06]"
        >
          {m.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={m.logo}
              alt={m.name}
              loading="lazy"
              decoding="async"
              className="max-h-11 w-auto object-contain grayscale opacity-75 transition duration-300 group-hover:grayscale-0 group-hover:opacity-100 group-hover:scale-105"
            />
          ) : (
            <div className="text-center transition duration-300 group-hover:scale-105">
              <span className="block text-sm font-bold tracking-tight text-navy sm:text-base">{m.name}</span>
              {m.country && (
                <span className="mt-0.5 block font-mono text-[10px] font-medium uppercase tracking-widest text-muted">
                  {m.country}
                </span>
              )}
            </div>
          )}
        </Link>
      ))}
    </motion.div>
  );
}
