import type { Metadata } from 'next';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { Reveal } from '@/components/Reveal';
import { Container } from '@/components/ui';
import { list } from '@/lib/api';
import { getDict, isLocale, lp, type Locale } from '@/lib/i18n';
import { mergeCmsProgrammes } from '@/lib/programmesData';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const l: Locale = isLocale(locale) ? locale : 'en';
  return buildMetadata({
    locale: l,
    title: getDict(l).nav.programmes,
    path: '/programmes',
  });
}

export default async function ProgrammesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'en';
  const d = getDict(locale);

  const res = await list('programmes', locale, { limit: 50 }).catch(() => ({
    data: [],
    meta: { page: 1, limit: 50, total: 0, totalPages: 1 },
  }));
  const items = mergeCmsProgrammes(res.data);

  return (
    <>
      <section className="relative overflow-x-clip bg-gradient-to-br from-[#002642] via-[#00395e] to-[#0072bc] pb-20 pt-28 text-white sm:pb-28 sm:pt-36">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(45rem_24rem_at_80%_10%,rgba(124,196,242,0.22),transparent)]"
        />
        <Container className="relative text-center">
          <h1 className="mx-auto max-w-3xl text-balance text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            {d.nav.programmes}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-relaxed text-white/85 sm:text-lg">
            Long-term regional initiatives advancing open science, technical capacity building, and inclusive leadership across West and Central Africa.
          </p>
        </Container>
        <svg
          aria-hidden
          viewBox="0 0 1440 56"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 -bottom-[2px] h-8 w-full fill-[var(--steadymeet-canvas)] sm:h-12"
        >
          <path d="M0,0 C360,56 1080,56 1440,0 L1440,56 L0,56 Z" />
        </svg>
      </section>

      <Container className="py-12 sm:py-16">
        <Reveal>
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((p) => (
              <Link
                key={p.slug}
                href={lp(locale, `/programmes/${p.slug}`)}
                className="group block focus:outline-none"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-line/80 bg-ice">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.image}
                    alt={p.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-105"
                  />
                  <span
                    aria-hidden
                    className="absolute bottom-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-navy shadow-sm transition duration-300 group-hover:scale-110 group-hover:border-navy group-hover:bg-navy group-hover:text-white"
                  >
                    <Plus aria-hidden className="h-4 w-4 stroke-[2.25]" />
                  </span>
                </div>

                <h2 className="mt-4 text-lg font-bold tracking-tight text-navy transition-colors group-hover:text-brand-text sm:text-xl">
                  {p.title}
                </h2>
                <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">
                  {p.summary}
                </p>
              </Link>
            ))}
          </div>
        </Reveal>
      </Container>
    </>
  );
}
