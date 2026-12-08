'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ArrowRight, LayoutGrid, List as ListIcon, Search } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Locale } from '@/lib/i18n';
import type { MemberRecord, MemberTier } from '@/lib/membersData';
import { Container, cx } from './ui';

type FilterTier = 'ALL' | MemberTier;
type SortOrder = 'asc' | 'desc';
type ViewMode = 'grid' | 'list';

const TIERS: { id: FilterTier; label: string }[] = [
  { id: 'ALL', label: 'All members' },
  { id: 'NREN', label: 'NREN Members' },
  { id: 'PREMIUM', label: 'Premium Associate Members' },
];

const CARD_TEXTURES = [
  'bg-[radial-gradient(120%_90%_at_85%_15%,#7cc4f2_0%,#0072bc_42%,#002642_100%)]',
  'bg-[radial-gradient(110%_100%_at_15%_85%,#3b8ec4_0%,#004d80_50%,#001f38_100%)]',
  'bg-[radial-gradient(130%_90%_at_75%_80%,#5ea8d6_0%,#134e7a_48%,#0a253d_100%)]',
  'bg-[radial-gradient(100%_100%_at_25%_20%,#0072bc_0%,#00395e_55%,#001a2e_100%)]',
  'bg-[radial-gradient(120%_100%_at_80%_50%,#6bb4e0_0%,#0b4b78_48%,#052136_100%)]',
  'bg-[radial-gradient(110%_90%_at_20%_70%,#2b7cb3_0%,#00395e_52%,#00223b_100%)]',
] as const;

const PAGE_SIZE = 9;

export function MembersDirectory({ members, locale }: { members: MemberRecord[]; locale: Locale }) {
  const [tier, setTier] = useState<FilterTier>('ALL');
  const [sort, setSort] = useState<SortOrder>('asc');
  const [query, setQuery] = useState('');
  const [view, setView] = useState<ViewMode>('grid');
  const [shown, setShown] = useState(PAGE_SIZE);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members
      .filter((m) => (tier === 'ALL' ? true : m.tier === tier))
      .filter((m) => (!q ? true : m.name.toLowerCase().includes(q) || m.country.toLowerCase().includes(q)))
      .sort((a, b) => (sort === 'asc' ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)));
  }, [members, tier, sort, query]);

  const visible = filtered.slice(0, shown);

  return (
    <section className="py-12 sm:py-16">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12">
          {/* Left filter & sort sidebar (Claude Customers style) */}
          <aside className="space-y-8">
            <div>
              <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-muted">
                Filter
              </h2>
              <ul className="mt-3 space-y-1 border-t border-line pt-3">
                {TIERS.map((t) => {
                  const active = tier === t.id;
                  const visible = filtered.slice(0, shown);

  return (
                    <li key={t.id}>
                      <button
                        type="button"
                        onClick={() => setTier(t.id)}
                        className={cx(
                          'flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition',
                          active
                            ? 'bg-sky font-semibold text-brand-text dark:bg-white/10 dark:text-[#7cc4f2]'
                            : 'font-medium text-muted hover:bg-sky/50 hover:text-navy dark:hover:bg-white/5 dark:hover:text-white',
                        )}
                      >
                        <span>{t.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div>
              <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-muted">
                Sort
              </h2>
              <div className="mt-3 flex gap-1.5 border-t border-line pt-3">
                <button
                  type="button"
                  onClick={() => setSort('asc')}
                  className={cx(
                    'flex-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition',
                    sort === 'asc'
                      ? 'bg-navy text-white dark:bg-brand'
                      : 'border border-line text-muted hover:text-navy dark:border-white/15',
                  )}
                >
                  A – Z
                </button>
                <button
                  type="button"
                  onClick={() => setSort('desc')}
                  className={cx(
                    'flex-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition',
                    sort === 'desc'
                      ? 'bg-navy text-white dark:bg-brand'
                      : 'border border-line text-muted hover:text-navy dark:border-white/15',
                  )}
                >
                  Z – A
                </button>
              </div>
            </div>
          </aside>

          {/* Right toolbar + grid/list */}
          <div className="min-w-0">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <label className="relative w-full max-w-sm">
                <span className="sr-only">Search members</span>
                <Search aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search members..."
                  className="w-full rounded-xl border border-line bg-white py-2.5 pl-10 pr-12 text-sm text-ink transition focus:border-line focus:ring-0 !outline-none focus:!outline-none focus-visible:!outline-none dark:border-white/15 dark:bg-white/5"
                />
                <span aria-hidden className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md border border-line bg-ice px-2 py-0.5 font-mono text-[11px] font-medium text-muted dark:border-white/15 dark:bg-white/10">↵</span>
              </label>

              <div className="inline-flex items-center gap-1 rounded-xl border border-line bg-ice p-1 dark:border-white/15 dark:bg-white/5">
                <button
                  type="button"
                  onClick={() => setView('grid')}
                  className={cx(
                    'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition',
                    view === 'grid' ? 'bg-white text-navy shadow-xs dark:bg-brand dark:text-white' : 'text-muted hover:text-navy',
                  )}
                >
                  <LayoutGrid aria-hidden className="h-3.5 w-3.5" />
                  <span>Grid</span>
                </button>
                <button
                  type="button"
                  onClick={() => setView('list')}
                  className={cx(
                    'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition',
                    view === 'list' ? 'bg-white text-navy shadow-xs dark:bg-brand dark:text-white' : 'text-muted hover:text-navy',
                  )}
                >
                  <ListIcon aria-hidden className="h-3.5 w-3.5" />
                  <span>List</span>
                </button>
              </div>
            </div>

            <AnimatePresence mode="wait">
              {view === 'grid' ? (
                <motion.div
                  key={`grid-${tier}-${sort}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3"
                >
                  {visible.map((m, idx) => {
                    const texture = CARD_TEXTURES[idx % CARD_TEXTURES.length];
                    const visible = filtered.slice(0, shown);

  return (
                      <Link
                        key={m.slug}
                        href={`/${locale}/member/${m.slug}`}
                        className="group flex flex-col"
                      >
                        <div className="relative flex h-44 items-center justify-center overflow-hidden rounded-2xl border border-line/70 bg-ice/75 p-6 dark:border-white/10 dark:bg-white/[0.04]">
                          {/* Expanding grainy atmospheric WACREN texture (no external/public images) */}
                          <div
                            aria-hidden
                            className="pointer-events-none absolute inset-x-0 bottom-0 h-8 overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:h-full"
                          >
                            <div className={cx('absolute inset-x-0 bottom-0 h-44 w-full', texture)} />
                            <svg className="absolute inset-x-0 bottom-0 h-44 w-full opacity-[0.28] mix-blend-soft-light">
                              <filter id={`member-noise-${idx % 6}`}>
                                <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch" />
                              </filter>
                              <rect width="100%" height="100%" filter={`url(#member-noise-${idx % 6})`} />
                            </svg>
                          </div>

                          <div className="relative z-10 -mt-3 flex items-center justify-center transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-1.5">
                            {m.logo ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={m.logo}
                                alt={m.name}
                                loading="lazy"
                                className="max-h-14 w-auto object-contain transition duration-300 group-hover:scale-105"
                              />
                            ) : (
                              <span className="text-center text-xl font-bold tracking-tight text-navy transition-colors duration-300 group-hover:text-white">
                                {m.name}
                              </span>
                            )}
                          </div>
                        </div>
                        <h3 className="mt-3 text-base font-semibold leading-snug text-navy group-hover:text-brand-text">
                          {m.name}
                        </h3>
                        <p className="mt-0.5 font-mono text-xs text-muted">{m.country}</p>
                      </Link>
                    );
                  })}
                </motion.div>
              ) : (
                <motion.div
                  key={`list-${tier}-${sort}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <div>
                    <div className="hidden sm:grid sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1.2fr)_1.5rem] gap-4 border-b border-line pb-3 pr-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
                      <span>Member</span>
                      <span>Country</span>
                      <span>Membership</span>
                      <span className="sr-only">Open</span>
                    </div>
                    <ul className="divide-y divide-line border-t border-line sm:border-t-0">
                      {visible.map((m) => (
                        <li key={m.slug}>
                          <Link
                            href={`/${locale}/member/${m.slug}`}
                            className="group grid grid-cols-[minmax(0,1fr)_1.5rem] sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1.2fr)_1.5rem] items-center gap-4 py-4 pr-1 transition hover:bg-sky/30"
                          >
                            <span className="truncate text-sm font-semibold text-navy group-hover:text-brand-text sm:text-base">
                              {m.name}
                            </span>
                            <span className="hidden truncate text-sm text-muted sm:block">{m.country}</span>
                            <span className="hidden truncate text-sm text-muted sm:block">
                              {m.tier === 'NREN' ? 'NREN Member' : 'Premium Associate'}
                            </span>
                            <ArrowRight aria-hidden className="ml-auto h-4 w-4 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand-text" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {shown < filtered.length && (
              <div className="mt-10 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShown((n) => n + PAGE_SIZE)}
                  className="inline-flex min-h-11 items-center justify-center rounded-full border border-line bg-white px-7 py-2.5 text-sm font-semibold text-navy transition hover:border-brand/40 hover:bg-sky dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
                >
                  Load more
                </button>
              </div>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
