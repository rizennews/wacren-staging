'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ArrowRight, Minus, Plus, Search } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

export interface CareerListingItem {
  id: string;
  title: string;
  team: string;
  location: string;
  open: boolean;
  closesLabel?: string;
  href: string;
}

export function CareersDirectory({ jobs }: { jobs: CareerListingItem[] }) {
  const [teamFilter, setTeamFilter] = useState('all');
  const [officeFilter, setOfficeFilter] = useState('all');
  const [query, setQuery] = useState('');

  const teams = useMemo(
    () => Array.from(new Set(jobs.map((j) => j.team))).sort(),
    [jobs],
  );
  const offices = useMemo(
    () => Array.from(new Set(jobs.map((j) => j.location))).sort(),
    [jobs],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return jobs.filter((j) => {
      if (teamFilter !== 'all' && j.team !== teamFilter) return false;
      if (officeFilter !== 'all' && j.location !== officeFilter) return false;
      if (q) {
        const hay = `${j.title} ${j.team} ${j.location}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [jobs, teamFilter, officeFilter, query]);

  const grouped = useMemo(() => {
    const map = new Map<string, CareerListingItem[]>();
    for (const j of filtered) {
      const list = map.get(j.team) ?? [];
      list.push(j);
      map.set(j.team, list);
    }
    return Array.from(map.entries());
  }, [filtered]);

  const [openTeam, setOpenTeam] = useState<string | null>(
    () => grouped[0]?.[0] ?? null,
  );

  return (
    <div>
      {/* Top Control Bar */}
      <div className="mb-10 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
        <h2 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
          Join our team
        </h2>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Filter by team"
            value={teamFilter}
            onChange={(e) => setTeamFilter(e.target.value)}
            className="rounded-lg border border-line bg-white px-3.5 py-2 text-xs font-semibold text-navy focus:border-brand focus:outline-none dark:bg-[#0f1d2b] dark:text-white"
          >
            <option value="all">All Teams</option>
            {teams.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by office"
            value={officeFilter}
            onChange={(e) => setOfficeFilter(e.target.value)}
            className="rounded-lg border border-line bg-white px-3.5 py-2 text-xs font-semibold text-navy focus:border-brand focus:outline-none dark:bg-[#0f1d2b] dark:text-white"
          >
            <option value="all">All Offices</option>
            {offices.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>

          <div className="relative w-full sm:w-56">
            <Search
              aria-hidden
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search roles"
              className="w-full rounded-lg border border-line bg-white py-2 pl-8 pr-3 text-xs text-navy placeholder:text-muted/70 focus:border-brand focus:outline-none dark:bg-[#0f1d2b] dark:text-white"
            />
          </div>
        </div>
      </div>

      {/* Table Header */}
      <div className="hidden border-b border-line pb-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted sm:grid sm:grid-cols-[16rem_minmax(0,1fr)_13rem_6.5rem] sm:gap-4">
        <span>Team</span>
        <span>Role</span>
        <span>Location</span>
        <span className="sr-only">Action</span>
      </div>

      {/* Grouped Accordion Rows */}
      {grouped.length === 0 ? (
        <div className="border-b border-line py-12 text-center text-sm text-muted">
          No roles match your current filters.
        </div>
      ) : (
        <div className="divide-y divide-line border-b border-line">
          {grouped.map(([teamName, teamJobs]) => {
            const isOpen = openTeam === teamName;
            const openCount = teamJobs.filter((j) => j.open).length;
            const countLabel =
              openCount > 0
                ? `${openCount} Open ${openCount === 1 ? 'Role' : 'Roles'}`
                : `${teamJobs.length} ${teamJobs.length === 1 ? 'Role' : 'Roles'}`;

            return (
              <div key={teamName}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenTeam(isOpen ? null : teamName)}
                  className="flex w-full items-center justify-between gap-4 py-5 text-left transition hover:bg-sky/20 sm:px-2"
                >
                  <span className="text-base font-bold tracking-tight text-navy sm:text-lg">
                    {teamName}
                  </span>
                  <span className="flex items-center gap-3 text-xs font-medium text-muted">
                    <span>{countLabel}</span>
                    {isOpen ? (
                      <Minus aria-hidden className="h-4 w-4 text-navy" />
                    ) : (
                      <Plus aria-hidden className="h-4 w-4 text-muted" />
                    )}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="divide-y divide-line/70 border-t border-line/70">
                        {teamJobs.map((job) => (
                          <div
                            key={job.id}
                            className="grid items-center gap-2 py-4 sm:grid-cols-[16rem_minmax(0,1fr)_13rem_6.5rem] sm:gap-4 sm:px-2"
                          >
                            <span className="hidden sm:block" />
                            <Link
                              href={job.href}
                              className="text-sm font-semibold text-navy transition hover:text-brand-text"
                            >
                              {job.title}
                            </Link>
                            <span className="text-xs text-muted">
                              {job.location}
                            </span>
                            <div className="sm:flex sm:justify-end">
                              <Link
                                href={job.href}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-ice/70 px-3 py-1.5 text-xs font-semibold text-navy transition hover:border-navy hover:bg-navy hover:text-white dark:bg-white/5 dark:text-white"
                              >
                                <span>{job.open ? 'Apply' : 'View'}</span>
                                <ArrowRight aria-hidden className="h-3.5 w-3.5" />
                              </Link>
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
