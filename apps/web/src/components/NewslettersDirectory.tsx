'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { motion } from 'framer-motion';
import { cx } from './ui';

export interface NewsletterEditionItem {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  year: number;
  quarter: 1 | 2 | 3 | 4;
  dateLabel: string;
  href: string;
  image?: string | null;
}

const QUARTER_LABELS: Record<1 | 2 | 3 | 4, string> = {
  1: 'Q1 · Jan – Mar',
  2: 'Q2 · Apr – Jun',
  3: 'Q3 · Jul – Sep',
  4: 'Q4 · Oct – Dec',
};

const PER_QUARTER_LIMIT = 6;

function EditionCard({ n }: { n: NewsletterEditionItem }) {
  return (
    <Link href={n.href} className="group block focus:outline-none">
      <div className="aspect-[16/10] overflow-hidden rounded-2xl border border-line/80 bg-white">
        {n.image ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={n.image}
            alt={n.title}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-sky/70 p-8 dark:bg-[#0f1d2b]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/wacren-logo.png"
              alt={n.title}
              className="h-16 w-auto object-contain transition duration-500 group-hover:scale-105"
            />
          </div>
        )}
      </div>
      <p className="mt-4 font-mono text-xs font-semibold text-brand-text">
        Q{n.quarter} {n.year}
        {n.dateLabel ? ` · ${n.dateLabel}` : ''}
      </p>
      <h3 className="mt-1.5 text-lg font-bold leading-snug tracking-tight text-navy transition-colors group-hover:text-brand-text">
        {n.title}
      </h3>
      {n.excerpt && (
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">
          {n.excerpt}
        </p>
      )}
    </Link>
  );
}

export function NewslettersDirectory({
  items,
}: {
  items: NewsletterEditionItem[];
}) {
  const years = useMemo(
    () => Array.from(new Set(items.map((i) => i.year))).sort((a, b) => b - a),
    [items],
  );

  const [selectedYear, setSelectedYear] = useState<number>(
    () => years[0] ?? 2026,
  );
  const [selectedQuarter, setSelectedQuarter] = useState<'all' | 1 | 2 | 3 | 4>(
    'all',
  );
  const [query, setQuery] = useState('');
  const [expandedQuarters, setExpandedQuarters] = useState<Record<number, boolean>>({});

  const trimmedQuery = query.trim().toLowerCase();
  const isSearching = trimmedQuery.length > 0;

  const searchResults = useMemo(() => {
    if (!isSearching) return [];
    return items.filter((item) => {
      const hay = `${item.title} ${item.excerpt} ${item.dateLabel} ${item.year} q${item.quarter}`.toLowerCase();
      return hay.includes(trimmedQuery);
    });
  }, [items, isSearching, trimmedQuery]);

  const yearItems = useMemo(() => {
    if (isSearching) return [];
    return items.filter((item) => {
      if (item.year !== selectedYear) return false;
      if (selectedQuarter !== 'all' && item.quarter !== selectedQuarter) {
        return false;
      }
      return true;
    });
  }, [items, isSearching, selectedYear, selectedQuarter]);

  const quartersToShow: (1 | 2 | 3 | 4)[] =
    selectedQuarter === 'all' ? [1, 2, 3, 4] : [selectedQuarter];

  return (
    <div>
      {/* Year & Quarter Filter Bar */}
      <div className="mb-10 space-y-5 border-b border-line pb-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-2">
            {years.map((y) => {
              const active = !isSearching && selectedYear === y;
              return (
                <button
                  key={y}
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setSelectedYear(y);
                    setExpandedQuarters({});
                  }}
                  className={cx(
                    'relative rounded-full px-4 py-1.5 font-mono text-xs font-semibold transition-colors',
                    active
                      ? 'text-white'
                      : 'text-muted hover:bg-ice hover:text-navy',
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="newsletter-year-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-navy"
                    />
                  )}
                  <span className="relative z-10">{y}</span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              aria-hidden
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search newsletters..."
              className="w-full rounded-lg border border-line bg-white py-2 pl-8 pr-8 text-xs text-navy placeholder:text-muted/70 focus:border-brand focus:outline-none dark:bg-[#0f1d2b] dark:text-white"
            />
            <kbd
              aria-hidden
              className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-line bg-ice px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted"
            >
              ↵
            </kbd>
          </div>
        </div>

        {/* Quarter Pills */}
        {!isSearching && (
          <div className="flex flex-wrap items-center gap-2">
            {(['all', 1, 2, 3, 4] as const).map((q) => {
              const active = selectedQuarter === q;
              return (
                <button
                  key={String(q)}
                  type="button"
                  onClick={() => setSelectedQuarter(q)}
                  className={cx(
                    'rounded-lg border px-3 py-1.5 text-xs font-semibold transition',
                    active
                      ? 'border-navy bg-sky/70 text-navy'
                      : 'border-line bg-white text-muted hover:border-brand/40 hover:text-navy dark:bg-[#0f1d2b]',
                  )}
                >
                  {q === 'all' ? 'All Quarters' : QUARTER_LABELS[q]}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Search Results Across All Years */}
      {isSearching ? (
        searchResults.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm text-muted">
              No newsletters match &ldquo;{query.trim()}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="mt-3 text-sm font-semibold text-brand-text hover:underline"
            >
              Clear search
            </button>
          </div>
        ) : (
          <div>
            <div className="mb-6 flex items-center justify-between border-b border-line pb-3">
              <p className="text-sm font-semibold text-navy">
                Search results ({searchResults.length})
              </p>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-xs font-semibold text-brand-text hover:underline"
              >
                Clear search
              </button>
            </div>
            <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {searchResults.map((n) => (
                <EditionCard key={n.id} n={n} />
              ))}
            </div>
          </div>
        )
      ) : yearItems.length === 0 ? (
        <div className="py-12 text-center text-sm text-muted">
          No newsletter editions found for {selectedYear}
          {selectedQuarter !== 'all' ? ` Q${selectedQuarter}` : ''}.
        </div>
      ) : (
        <div className="space-y-14">
          {quartersToShow.map((q) => {
            const qItems = yearItems.filter((i) => i.quarter === q);
            if (qItems.length === 0) return null;
            const isExpanded = Boolean(expandedQuarters[q]);
            const visible =
              selectedQuarter !== 'all' || isExpanded
                ? qItems
                : qItems.slice(0, PER_QUARTER_LIMIT);
            const hasMore =
              selectedQuarter === 'all' &&
              !isExpanded &&
              qItems.length > PER_QUARTER_LIMIT;

            return (
              <section key={q} aria-labelledby={`quarter-${selectedYear}-${q}`}>
                <div className="mb-6 border-b border-line pb-3">
                  <h2
                    id={`quarter-${selectedYear}-${q}`}
                    className="text-xl font-bold tracking-tight text-navy sm:text-2xl"
                  >
                    {QUARTER_LABELS[q]}
                  </h2>
                </div>

                <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
                  {visible.map((n) => (
                    <EditionCard key={n.id} n={n} />
                  ))}
                </div>

                {hasMore && (
                  <div className="mt-8 flex justify-center">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedQuarters((prev) => ({ ...prev, [q]: true }))
                      }
                      className="rounded-lg border border-line bg-white px-5 py-2 text-xs font-semibold text-navy transition hover:border-navy hover:bg-ice dark:bg-[#0f1d2b] dark:text-white"
                    >
                      Show all {qItems.length} editions
                    </button>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
