import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, ExternalLink, LayoutGrid } from 'lucide-react';
import { Reveal } from '@/components/Reveal';
import { Container } from '@/components/ui';
import { apiGet, list, textOf } from '@/lib/api';
import { getDict, isLocale, lp, type Locale } from '@/lib/i18n';
import { getProgrammeBySlug, mergeCmsProgrammes } from '@/lib/programmesData';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const l: Locale = isLocale(locale) ? locale : 'en';
  const fallback = getProgrammeBySlug(slug);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const cms = await apiGet<any>(`/programmes/${encodeURIComponent(slug)}?locale=${l}`, ['programmes']).catch(() => null);
  const title = cms?.title ?? fallback?.title ?? getDict(l).nav.programmes;
  const description = textOf(cms?.summary ?? cms?.excerpt) || fallback?.summary;
  return buildMetadata({ locale: l, title, description, path: `/programmes/${slug}` });
}

export default async function ProgrammeDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: raw, slug } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'en';
  const d = getDict(locale);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const cms = await apiGet<any>(`/programmes/${encodeURIComponent(slug)}?locale=${locale}`, ['programmes']).catch(() => null);
  const fallback = getProgrammeBySlug(slug);

  if (!cms && !fallback) notFound();

  const title = cms?.title ?? fallback!.title;
  const summary = textOf(cms?.summary ?? cms?.excerpt) || fallback?.summary || '';
  const image = (cms?.coverImage ?? cms?.heroImage)?.url ?? fallback?.image;
  const focus = cms?.focus ?? fallback?.focus ?? 'Regional Programme';
  const status =
    cms?.displayStatus === 'Completed' || cms?.displayStatus === 'Active'
      ? cms.displayStatus
      : fallback?.status ?? 'Active';
  const website = cms?.websiteUrl ?? fallback?.website;
  const cmsHighlights = (cms?.highlights ?? '')
    .split('\n')
    .map((h: string) => h.trim())
    .filter(Boolean);
  const highlights = cmsHighlights.length > 0 ? cmsHighlights : fallback?.highlights ?? [];
  const overview = fallback?.overview ?? [];
  const body =
    typeof cms?.body === 'string' && textOf(cms.body).trim().length > 0
      ? cms.body
      : undefined;

  const cmsList = await list('programmes', locale, { limit: 50 }).catch(() => ({ data: [] }));
  const allProgrammes = mergeCmsProgrammes(cmsList.data);
  const idx = allProgrammes.findIndex((p) => p.slug === slug.toLowerCase());
  const prev = idx > 0 ? allProgrammes[idx - 1] : null;
  const next = idx >= 0 && idx < allProgrammes.length - 1 ? allProgrammes[idx + 1] : null;

  return (
    <>
      <section className="relative overflow-x-clip bg-gradient-to-br from-[#002642] via-[#00395e] to-[#0072bc] pb-20 pt-28 text-white sm:pb-24 sm:pt-36">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(45rem_24rem_at_80%_10%,rgba(124,196,242,0.22),transparent)]"
        />
        <Container className="relative text-center">
          <h1 className="mx-auto max-w-3xl text-balance text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            {title}
          </h1>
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
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-12">
          <Reveal className="min-w-0">
            {image && (
              <div className="mb-10 aspect-[16/9] overflow-hidden rounded-2xl border border-line/80 bg-ice">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image}
                  alt={title}
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            <dl className="mb-10 divide-y divide-line border-y border-line text-sm">
              <div className="flex flex-wrap items-baseline justify-between gap-2 py-3.5">
                <dt className="font-medium text-muted">Focus</dt>
                <dd className="font-semibold text-navy">{focus}</dd>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 py-3.5">
                <dt className="font-medium text-muted">Status</dt>
                <dd className="font-semibold text-brand-text">{status}</dd>
              </div>
              {website && (
                <div className="flex flex-wrap items-baseline justify-between gap-2 py-3.5">
                  <dt className="font-medium text-muted">Website</dt>
                  <dd>
                    <a
                      href={website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-semibold text-brand-text hover:underline"
                    >
                      <span>{website.replace(/^https?:\/\//, '')}</span>
                      <ExternalLink aria-hidden className="h-3.5 w-3.5" />
                    </a>
                  </dd>
                </div>
              )}
            </dl>

            {summary && (
              <p className="text-lg font-medium leading-relaxed text-navy sm:text-xl">
                {summary}
              </p>
            )}

            {body ? (
              <div
                className="mt-6 text-base leading-relaxed text-muted [&_p]:mb-4"
                dangerouslySetInnerHTML={{ __html: body }}
              />
            ) : (
              overview.length > 0 && (
                <div className="mt-6 space-y-4 text-base leading-relaxed text-muted">
                  {overview.map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
              )
            )}

            {highlights.length > 0 && (
              <section aria-labelledby="programme-highlights" className="mt-12">
                <h2
                  id="programme-highlights"
                  className="text-xl font-bold tracking-tight text-navy sm:text-2xl"
                >
                  {d.common.highlights}
                </h2>
                <ol className="mt-5 divide-y divide-line border-y border-line">
                  {highlights.map((item: string, i: number) => (
                    <li key={i} className="flex items-baseline gap-4 py-4">
                      <span className="font-mono text-xs font-semibold text-brand-text">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="text-base leading-relaxed text-navy">
                        {item}
                      </span>
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </Reveal>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <Reveal delay={0.12}>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
                {d.nav.programmes}
              </h2>
              <nav aria-label="All programmes" className="mt-3 space-y-1">
                {allProgrammes.map((p) => {
                  const active = p.slug === slug.toLowerCase();
                  return (
                    <Link
                      key={p.slug}
                      href={lp(locale, `/programmes/${p.slug}`)}
                      className={
                        active
                          ? 'block rounded-xl bg-navy px-3.5 py-2.5 text-sm font-semibold text-white'
                          : 'block rounded-xl px-3.5 py-2.5 text-sm font-medium text-muted transition hover:bg-ice hover:text-navy'
                      }
                    >
                      {p.title}
                    </Link>
                  );
                })}
              </nav>

              <div className="mt-8 border-t border-line pt-6">
                <p className="text-sm font-semibold text-navy">Have a question?</p>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Reach out to the WACREN secretariat for programme or partnership inquiries.
                </p>
                <Link
                  href={lp(locale, '/contact')}
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-text hover:underline"
                >
                  <span>{d.footer.getInTouch}</span>
                  <ArrowRight aria-hidden className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Reveal>
          </aside>
        </div>

        <nav
          aria-label="Programme navigation"
          className="mt-16 flex items-center justify-between border-t border-line pt-8"
        >
          {prev ? (
            <Link
              href={lp(locale, `/programmes/${prev.slug}`)}
              className="group inline-flex items-center gap-2 text-sm font-semibold text-navy transition hover:text-brand-text"
            >
              <ArrowLeft aria-hidden className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
              <span>{prev.title}</span>
            </Link>
          ) : (
            <span />
          )}

          <Link
            href={lp(locale, '/programmes')}
            aria-label="All programmes"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-muted transition hover:border-navy hover:text-navy"
          >
            <LayoutGrid aria-hidden className="h-4 w-4" />
          </Link>

          {next ? (
            <Link
              href={lp(locale, `/programmes/${next.slug}`)}
              className="group inline-flex items-center gap-2 text-sm font-semibold text-navy transition hover:text-brand-text"
            >
              <span>{next.title}</span>
              <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </Container>
    </>
  );
}
