'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { motion } from 'framer-motion';
import type { NewsDirectoryItem } from '@/lib/newsData';
import { cx } from './ui';

const PAGE_SIZE = 9;

function NewsImageOrPlaceholder({
  image,
  title,
}: {
  image?: string | null;
  title: string;
}) {
  if (image) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={image}
        alt={title}
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
      />
    );
  }
  return (
    <div className="flex h-full w-full items-center justify-center bg-sky/70 p-8 dark:bg-[#0f1d2b]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/wacren-logo.png"
        alt={title}
        className="h-16 w-auto object-contain transition duration-500 group-hover:scale-105 sm:h-20"
      />
    </div>
  );
}

export function NewsDirectory({ items, activeTag, clearHref }: { items: NewsDirectoryItem[]; activeTag?: string; clearHref?: string }) {
  const [query, setQuery] = useState('');
  const [year, setYear] = useState<string>('all');
  const [category, setCategory] = useState<string>('all');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const years = useMemo(
    () =>
      Array.from(new Set(items.map((i) => i.year).filter(Boolean))).sort(
        (a, b) => Number(b) - Number(a),
      ),
    [items],
  );

  const categories = useMemo(
    () =>
      Array.from(new Set(items.map((i) => i.category).filter(Boolean))).sort(),
    [items],
  );

  const featured = useMemo(
    () => items.find((i) => i.featured) ?? items[0],
    [items],
  );

  const hasActiveFilters =
    year !== 'all' || category !== 'all' || query.trim() !== '';

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (!hasActiveFilters && featured && item.id === featured.id) return false;
      if (year !== 'all' && item.year !== year) return false;
      if (category !== 'all' && item.category !== category) return false;
      if (q) {
        const hay = `${item.title} ${item.excerpt} ${item.category} ${item.dateLabel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, year, category, query, hasActiveFilters, featured]);

  const visible = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  const resetFilters = () => {
    setQuery('');
    setYear('all');
    setCategory('all');
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <div>
      {/* Featured Story */}
      {!hasActiveFilters && featured && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="mb-14 border-b border-line pb-14"
        >
          <Link
            href={featured.href}
            className="group grid items-center gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-12"
          >
            <div className="aspect-[16/10] overflow-hidden rounded-2xl border border-line/80 bg-white">
              <NewsImageOrPlaceholder image={featured.image} title={featured.title} />
            </div>
            <div>
              <div className="flex items-center gap-2.5 text-xs">
                <span className="font-mono font-semibold text-brand-text">
                  {featured.dateLabel}
                </span>
                <span className="text-muted">·</span>
                <span className="font-medium text-muted">{featured.category}</span>
              </div>
              <h2 className="mt-3 text-balance text-2xl font-bold tracking-tight text-navy transition-colors group-hover:text-brand-text sm:text-3xl lg:text-4xl">
                {featured.title}
              </h2>
              {featured.excerpt && (
                <p className="mt-3 line-clamp-3 text-base leading-relaxed text-muted">
                  {featured.excerpt}
                </p>
              )}
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-text group-hover:underline">
                <span>Read article</span>
                <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </div>
          </Link>
        </motion.div>
      )}

      {activeTag && (
        <div className="mb-6 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted">Showing news tagged</span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky px-3 py-1 font-semibold text-brand-text">
            {activeTag}
            {clearHref && (
              <Link href={clearHref} aria-label="Clear tag filter" className="inline-flex items-center justify-center rounded-full hover:text-navy">
                <X aria-hidden className="h-3.5 w-3.5" />
              </Link>
            )}
          </span>
        </div>
      )}

      {/* Filter Bar */}
      <div className="mb-10 flex flex-col gap-4 border-b border-line pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {(['all', ...years] as string[]).map((y) => {
            const active = year === y;
            return (
              <button
                key={y}
                type="button"
                onClick={() => {
                  setYear(y);
                  setVisibleCount(PAGE_SIZE);
                }}
                className={cx(
                  'relative rounded-full px-4 py-1.5 text-xs font-semibold transition-colors',
                  active ? 'text-white' : 'text-muted hover:bg-ice hover:text-navy',
                )}
              >
                {active && (
                  <motion.span
                    layoutId="news-year-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-navy"
                  />
                )}
                <span className={cx('relative z-10', y !== 'all' && 'font-mono')}>
                  {y === 'all' ? 'All years' : y}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-56">
            <Search
              aria-hidden
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Search news..."
              className="w-full rounded-lg border border-line bg-white py-1.5 pl-8 pr-3 text-xs text-navy placeholder:text-muted/70 focus:border-brand focus:outline-none dark:bg-[#0f1d2b] dark:text-white"
            />
          </div>

          <select
            aria-label="Filter by category"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            className="rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-semibold text-navy focus:border-brand focus:outline-none dark:bg-[#0f1d2b] dark:text-white"
          >
            <option value="all">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* News Grid */}
      {visible.length === 0 ? (
        <div className="py-12 text-center">
          <p className="text-sm text-muted">No news articles match your filters.</p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-3 text-sm font-semibold text-brand-text hover:underline"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((n, idx) => (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.35,
                delay: idx * 0.04,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              <Link href={n.href} className="group block focus:outline-none">
                <div className="aspect-[16/10] overflow-hidden rounded-2xl border border-line/80 bg-white">
                  <NewsImageOrPlaceholder image={n.image} title={n.title} />
                </div>
                <div className="mt-4 flex items-center gap-2 text-xs">
                  <span className="font-mono font-semibold text-brand-text">
                    {n.dateLabel}
                  </span>
                  <span className="text-muted">·</span>
                  <span className="font-medium text-muted">{n.category}</span>
                </div>
                <h3 className="mt-1.5 text-lg font-bold leading-snug tracking-tight text-navy transition-colors group-hover:text-brand-text">
                  {n.title}
                </h3>
                {n.excerpt && (
                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">
                    {n.excerpt}
                  </p>
                )}
              </Link>
            </motion.div>
          ))}
        </div>
      )}

      {hasMore && (
        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
            className="rounded-lg border border-line bg-white px-5 py-2 text-xs font-semibold text-navy transition hover:border-navy hover:bg-ice dark:bg-[#0f1d2b] dark:text-white"
          >
            Show more
          </button>
        </div>
      )}
    </div>
  );
}
