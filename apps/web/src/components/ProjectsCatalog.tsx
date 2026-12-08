'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Plus } from 'lucide-react';
import { motion } from 'framer-motion';
import { lp, type Locale } from '@/lib/i18n';
import type { ProjectCatalogItem, ProjectStatus } from '@/lib/projectsData';
import { cx } from './ui';

type FilterTab = 'All' | ProjectStatus;

const TABS: { key: FilterTab; label: string }[] = [
  { key: 'All', label: 'All projects' },
  { key: 'Active', label: 'Active' },
  { key: 'Completed', label: 'Completed' },
];

export function ProjectsCatalog({
  items,
  locale,
}: {
  items: ProjectCatalogItem[];
  locale: Locale;
}) {
  const [filter, setFilter] = useState<FilterTab>('All');

  const visible =
    filter === 'All' ? items : items.filter((p) => p.status === filter);

  return (
    <div>
      <div
        role="tablist"
        aria-label="Filter projects by status"
        className="mb-10 flex flex-wrap items-center gap-2 border-b border-line pb-5"
      >
        {TABS.map((t) => {
          const active = filter === t.key;
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(t.key)}
              className={cx(
                'relative rounded-full px-4 py-2 text-sm font-semibold transition-colors',
                active
                  ? 'text-white'
                  : 'text-muted hover:bg-ice hover:text-navy',
              )}
            >
              {active && (
                <motion.span
                  layoutId="project-filter-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-navy"
                />
              )}
              <span className="relative z-10">{t.label}</span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((p, idx) => (
          <motion.div
            key={p.slug}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.35,
              delay: idx * 0.04,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            <Link
              href={lp(locale, `/projects/${p.slug}`)}
              className="group block focus:outline-none"
            >
              <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-2xl border border-line/80 bg-white p-8 transition-colors group-hover:border-brand/40 sm:p-10">
                <span
                  className={cx(
                    'absolute left-3.5 top-3.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
                    p.status === 'Active'
                      ? 'bg-sky text-brand-text'
                      : 'bg-ice text-muted',
                  )}
                >
                  {p.status}
                </span>

                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.image}
                  alt={p.title}
                  loading="lazy"
                  className="max-h-full max-w-full object-contain transition duration-500 ease-out group-hover:scale-105"
                />

                <span
                  aria-hidden
                  className="absolute bottom-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-navy shadow-sm transition duration-300 group-hover:scale-110 group-hover:border-navy group-hover:bg-navy group-hover:text-white"
                >
                  <Plus aria-hidden className="h-4 w-4 stroke-[2.25]" />
                </span>
              </div>

              <div className="mt-4 flex items-baseline justify-between gap-3">
                <h2 className="text-lg font-bold tracking-tight text-navy transition-colors group-hover:text-brand-text sm:text-xl">
                  {p.title}
                </h2>
                {p.period && (
                  <span className="shrink-0 font-mono text-xs text-muted">
                    {p.period}
                  </span>
                )}
              </div>
              <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">
                {p.summary}
              </p>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
