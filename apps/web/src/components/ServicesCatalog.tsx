'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Locale } from '@/lib/i18n';
import type { ServiceCategory, ServiceDetail } from '@/lib/servicesData';
import { Container, cx } from './ui';

type Filter = 'all' | ServiceCategory;

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All services' },
  { id: 'infrastructure', label: 'Infrastructure' },
  { id: 'identity', label: 'Identity & Trust' },
  { id: 'operations', label: 'Operations & Training' },
];

const STEPS = [
  { index: '01', title: 'Connect via your NREN', text: 'Reach out to your National Research and Education Network or WACREN Secretariat to confirm eligibility.' },
  { index: '02', title: 'Technical onboarding', text: 'Our engineering team coordinates routing, federation metadata, or hosting allocation with your campus IT.' },
  { index: '03', title: 'Go live with 24/7 support', text: 'Your institution goes live backed by WACREN NOC monitoring, CSIRT advisories, and ongoing training.' },
];

export function ServicesCatalog({
  services,
  locale,
  learnMoreLabel,
}: {
  services: ServiceDetail[];
  locale: Locale;
  learnMoreLabel: string;
}) {
  const [filter, setFilter] = useState<Filter>('all');
  const visible = filter === 'all' ? services : services.filter((s) => s.category === filter);

  return (
    <section className="py-14 sm:py-20">
      <Container>
        {/* Filter bar */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter services">
            {FILTERS.map((f) => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={cx(
                    'relative rounded-full px-4 py-2 text-sm font-medium transition',
                    active ? 'text-white' : 'text-navy hover:bg-sky dark:text-white/80 dark:hover:bg-white/10',
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="services-filter-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-navy dark:bg-brand"
                    />
                  )}
                  <span className="relative z-10">{f.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* All 9 services grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={filter}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            {visible.map((s, idx) => (
              <motion.article
                key={s.slug}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1] }}
                className="group flex flex-col overflow-hidden rounded-2xl border border-line/80 bg-white transition duration-200 hover:-translate-y-1 hover:border-brand/35 hover:shadow-lg dark:border-white/10 dark:bg-white/[0.03]"
              >
                <Link href={`/${locale}/services/${s.slug}`} className="flex flex-1 flex-col">
                  {s.image ? (
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-navy">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={s.image}
                        alt={s.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                      />
                      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#002642]/50 to-transparent" />
                    </div>
                  ) : (
                    <div className="relative flex aspect-[16/9] w-full items-end overflow-hidden bg-gradient-to-br from-[#002642] via-[#00395e] to-[#0072bc] p-5 text-white">
                      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(24rem_12rem_at_90%_10%,rgba(124,196,242,0.28),transparent)]" />
                      <p className="relative font-mono text-xs uppercase tracking-widest text-[#7cc4f2]">
                        {s.title}
                      </p>
                    </div>
                  )}

                  <div className="flex flex-1 flex-col p-6">
                    <h2 className="text-xl font-bold tracking-tight text-navy group-hover:text-brand-text">
                      {s.title}
                    </h2>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
                      {s.summary}
                    </p>

                    <ul className="mt-5 space-y-1.5 border-t border-line/70 pt-4 dark:border-white/10">
                      {s.highlights.slice(0, 3).map((h) => (
                        <li key={h} className="flex items-center gap-2 text-xs font-medium text-ink">
                          <CheckCircle2 aria-hidden className="h-3.5 w-3.5 shrink-0 text-brand" />
                          <span className="truncate">{h}</span>
                        </li>
                      ))}
                    </ul>

                    <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-text group-hover:text-navy">
                      <span>{learnMoreLabel}</span>
                      <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              </motion.article>
            ))}
          </motion.div>
        </AnimatePresence>

        {/* How to get connected strip */}
        <div className="mt-20">
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="text-2xl font-bold tracking-tight text-navy sm:text-3xl"
          >
            How to get connected
          </motion.h2>
          <div className="mt-8 grid gap-8 md:grid-cols-3">
            {STEPS.map((st, idx) => (
              <motion.div
                key={st.index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, delay: idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-2xl border border-line/80 bg-ice/60 p-6 dark:border-white/10 dark:bg-white/[0.03]"
              >
                <span className="font-mono text-xs font-semibold text-brand-text">{st.index}</span>
                <h3 className="mt-3 text-lg font-semibold text-navy">{st.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{st.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
