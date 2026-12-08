'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ArrowRight, Calendar, ChevronDown, LayoutGrid, List, MapPin, Plus, Search } from 'lucide-react';
import { motion } from 'framer-motion';
import type { EventDirectoryItem } from '@/lib/eventsData';
import { cx } from './ui';

const PAGE_SIZE = 10;

type StatusFilter = 'all' | 'upcoming' | 'past';
type ViewMode = 'list' | 'grid';
type SortMode = 'newest' | 'oldest';

function EventImageOrPlaceholder({
  image,
  title,
  category,
  year,
}: {
  image?: string | null;
  title: string;
  category: string;
  year: string;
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

function FilterAccordion({
  title,
  defaultOpen = false,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-t border-line py-3.5">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between text-left text-sm font-semibold text-navy"
      >
        <span>{title}</span>
        {open ? (
          <ChevronDown aria-hidden className="h-4 w-4 text-muted" />
        ) : (
          <Plus aria-hidden className="h-4 w-4 text-muted" />
        )}
      </button>
      {open && <div className="mt-3 space-y-1.5">{children}</div>}
    </div>
  );
}

export function EventsDirectory({ items }: { items: EventDirectoryItem[] }) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [year, setYear] = useState<string>('all');
  const [category, setCategory] = useState<string>('all');
  const [view, setView] = useState<ViewMode>('list');
  const [sort, setSort] = useState<SortMode>('newest');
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

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = items.filter((item) => {
      if (status !== 'all' && item.status !== status) return false;
      if (year !== 'all' && item.year !== year) return false;
      if (category !== 'all' && item.category !== category) return false;
      if (q) {
        const hay = `${item.title} ${item.location} ${item.dateLabel} ${item.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    return [...list].sort((a, b) => {
      const ta = a.startsAt ? new Date(a.startsAt).getTime() : 0;
      const tb = b.startsAt ? new Date(b.startsAt).getTime() : 0;
      return sort === 'newest' ? tb - ta : ta - tb;
    });
  }, [items, status, year, category, query, sort]);

  const visible = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;
  const hasActiveFilters =
    status !== 'all' || year !== 'all' || category !== 'all' || query.trim() !== '';

  const resetFilters = () => {
    setQuery('');
    setStatus('all');
    setYear('all');
    setCategory('all');
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <div className="grid gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-14">
      {/* Left Filter Sidebar */}
      <aside className="lg:sticky lg:top-28 lg:self-start">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-bold text-navy">Filter</h2>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-brand-text hover:underline"
            >
              Clear all
            </button>
          )}
        </div>

        <div className="mb-5">
          <label htmlFor="events-search" className="mb-1.5 block text-xs font-semibold text-muted">
            Search
          </label>
          <div className="relative">
            <Search
              aria-hidden
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted"
            />
            <input
              id="events-search"
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Event name, date, location"
              className="w-full rounded-lg border border-line bg-white py-2 pl-8 pr-3 text-xs text-navy placeholder:text-muted/70 focus:border-brand focus:outline-none dark:bg-[#0f1d2b] dark:text-white"
            />
          </div>
        </div>

        <FilterAccordion title="Status" defaultOpen>
          {(['all', 'upcoming', 'past'] as StatusFilter[]).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setStatus(s);
                setVisibleCount(PAGE_SIZE);
              }}
              className={cx(
                'block w-full rounded-lg px-2.5 py-1.5 text-left text-xs font-medium capitalize transition',
                status === s
                  ? 'bg-navy font-semibold text-white'
                  : 'text-muted hover:bg-ice hover:text-navy',
              )}
            >
              {s === 'all' ? 'All events' : s}
            </button>
          ))}
        </FilterAccordion>

        <FilterAccordion title="Year" defaultOpen>
          <button
            type="button"
            onClick={() => {
              setYear('all');
              setVisibleCount(PAGE_SIZE);
            }}
            className={cx(
              'block w-full rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition',
              year === 'all'
                ? 'bg-navy font-semibold text-white'
                : 'text-muted hover:bg-ice hover:text-navy',
            )}
          >
            All years
          </button>
          {years.map((y) => (
            <button
              key={y}
              type="button"
              onClick={() => {
                setYear(y);
                setVisibleCount(PAGE_SIZE);
              }}
              className={cx(
                'block w-full rounded-lg px-2.5 py-1.5 text-left font-mono text-xs font-medium transition',
                year === y
                  ? 'bg-navy font-semibold text-white'
                  : 'text-muted hover:bg-ice hover:text-navy',
              )}
            >
              {y}
            </button>
          ))}
        </FilterAccordion>

        <FilterAccordion title="Category">
          <button
            type="button"
            onClick={() => {
              setCategory('all');
              setVisibleCount(PAGE_SIZE);
            }}
            className={cx(
              'block w-full rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition',
              category === 'all'
                ? 'bg-navy font-semibold text-white'
                : 'text-muted hover:bg-ice hover:text-navy',
            )}
          >
            All categories
          </button>
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                setCategory(c);
                setVisibleCount(PAGE_SIZE);
              }}
              className={cx(
                'block w-full rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition',
                category === c
                  ? 'bg-navy font-semibold text-white'
                  : 'text-muted hover:bg-ice hover:text-navy',
              )}
            >
              {c}
            </button>
          ))}
        </FilterAccordion>
      </aside>

      {/* Right Main Area */}
      <div className="min-w-0">
        {/* Header Bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
            Events
          </h2>

          <div className="flex items-center gap-3">
            <div className="inline-flex items-center rounded-lg border border-line bg-white p-0.5 dark:bg-[#0f1d2b]">
              <button
                type="button"
                onClick={() => setView('list')}
                aria-label="List view"
                className={cx(
                  'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition',
                  view === 'list'
                    ? 'bg-navy text-white'
                    : 'text-muted hover:text-navy',
                )}
              >
                <List aria-hidden className="h-3.5 w-3.5" />
                <span>List</span>
              </button>
              <button
                type="button"
                onClick={() => setView('grid')}
                aria-label="Grid view"
                className={cx(
                  'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition',
                  view === 'grid'
                    ? 'bg-navy text-white'
                    : 'text-muted hover:text-navy',
                )}
              >
                <LayoutGrid aria-hidden className="h-3.5 w-3.5" />
                <span>Grid</span>
              </button>
            </div>

            <select
              aria-label="Sort events"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortMode)}
              className="rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-semibold text-navy focus:border-brand focus:outline-none dark:bg-[#0f1d2b] dark:text-white"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </div>
        </div>

        {/* Featured Event Banner (when unfiltered) */}
        {!hasActiveFilters && featured && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="mb-10 border-b border-line pb-10"
          >
            <div className="grid items-center gap-6 md:grid-cols-[minmax(0,1.3fr)_minmax(0,0.9fr)]">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-brand-text">
                  <Calendar aria-hidden className="h-3.5 w-3.5" />
                  <span className="font-mono">{featured.dateLabel}</span>
                  {featured.location && (
                    <span className="text-muted">· {featured.location}</span>
                  )}
                </div>
                <h3 className="mt-2 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
                  {featured.title}
                </h3>
                {featured.summary && (
                  <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-muted">
                    {featured.summary}
                  </p>
                )}
                <Link
                  href={featured.href}
                  className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-navy/20 bg-white px-4 py-2 text-xs font-semibold text-navy transition hover:border-navy hover:bg-navy hover:text-white"
                >
                  <span>Learn more</span>
                  <ArrowRight aria-hidden className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="aspect-[16/10] overflow-hidden rounded-xl border border-line/80 bg-white">
                <EventImageOrPlaceholder
                  image={featured.image}
                  title={featured.title}
                  category={featured.category}
                  year={featured.year}
                />
              </div>
            </div>
          </motion.div>
        )}

        {/* Results */}
        {visible.length === 0 ? (
          <div className="border-t border-line py-12 text-center">
            <p className="text-sm text-muted">No events match your current filters.</p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-3 text-sm font-semibold text-brand-text hover:underline"
            >
              Reset filters
            </button>
          </div>
        ) : view === 'list' ? (
          <div className="divide-y divide-line border-y border-line">
            {visible.map((e) => (
              <Link
                key={e.id}
                href={e.href}
                className="group grid items-center gap-2 py-4 transition hover:bg-sky/20 sm:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)_7rem_6.5rem] sm:gap-4 sm:px-2"
              >
                <span className="truncate text-sm font-bold text-navy group-hover:text-brand-text">
                  {e.title}
                </span>
                <span className="inline-flex items-center gap-1 truncate text-xs text-muted">
                  <MapPin aria-hidden className="h-3 w-3 shrink-0 sm:hidden" />
                  <span>{e.location}</span>
                </span>
                <span className="text-xs font-medium text-muted">{e.category}</span>
                <span className="font-mono text-xs text-muted sm:text-right">
                  {e.dateLabel}
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2">
            {visible.map((e) => (
              <Link
                key={e.id}
                href={e.href}
                className="group block focus:outline-none"
              >
                <div className="aspect-[16/10] overflow-hidden rounded-2xl border border-line/80 bg-white">
                  <EventImageOrPlaceholder
                    image={e.image}
                    title={e.title}
                    category={e.category}
                    year={e.year}
                  />
                </div>
                <div className="mt-3.5 flex items-center gap-2 text-xs text-muted">
                  <span className="font-mono font-semibold text-brand-text">
                    {e.dateLabel}
                  </span>
                  <span>·</span>
                  <span>{e.category}</span>
                </div>
                <h3 className="mt-1 text-lg font-bold tracking-tight text-navy group-hover:text-brand-text">
                  {e.title}
                </h3>
                {e.location && (
                  <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted">
                    <MapPin aria-hidden className="h-3 w-3 shrink-0" />
                    <span>{e.location}</span>
                  </p>
                )}
              </Link>
            ))}
          </div>
        )}

        {hasMore && (
          <div className="mt-8 flex justify-center">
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
    </div>
  );
}
