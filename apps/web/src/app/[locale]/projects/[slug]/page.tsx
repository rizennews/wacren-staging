import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, ExternalLink, LayoutGrid } from 'lucide-react';
import { Reveal } from '@/components/Reveal';
import { Container } from '@/components/ui';
import { apiGet, list, textOf } from '@/lib/api';
import { getDict, isLocale, lp, type Locale } from '@/lib/i18n';
import { getProjectBySlug, mergeCmsProjects } from '@/lib/projectsData';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const l: Locale = isLocale(locale) ? locale : 'en';
  const fallback = getProjectBySlug(slug);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const cms = await apiGet<any>(`/projects/${encodeURIComponent(slug)}?locale=${l}`, ['projects']).catch(() => null);
  const title = cms?.title ?? fallback?.title ?? getDict(l).nav.projects;
  const description = textOf(cms?.summary ?? cms?.excerpt) || fallback?.summary;
  return buildMetadata({ locale: l, title, description, path: `/projects/${slug}` });
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: raw, slug } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'en';
  const d = getDict(locale);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const cms = await apiGet<any>(`/projects/${encodeURIComponent(slug)}?locale=${locale}`, ['projects']).catch(() => null);
  const fallback = getProjectBySlug(slug);

  if (!cms && !fallback) notFound();

  const title = cms?.title ?? fallback!.title;
  const summary = textOf(cms?.summary ?? cms?.excerpt) || fallback?.summary || '';
  const image = (cms?.coverImage ?? cms?.heroImage)?.url ?? fallback?.image;
  const status =
    cms?.displayStatus === 'Completed' || cms?.displayStatus === 'Active'
      ? cms.displayStatus
      : fallback?.status ?? 'Active';
  const period = cms?.period ?? fallback?.period;
  const partners = cms?.partners ?? fallback?.partners;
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

  const cmsList = await list('projects', locale, { limit: 50 }).catch(() => ({ data: [] }));
  const allProjects = mergeCmsProjects(cmsList.data);
  const idx = allProjects.findIndex((p) => p.slug === slug.toLowerCase());
  const prev = idx > 0 ? allProjects[idx - 1] : null;
  const next = idx >= 0 && idx < allProjects.length - 1 ? allProjects[idx + 1] : null;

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
              <div className="mb-10 flex h-44 items-center justify-center rounded-2xl border border-line/80 bg-white p-8 sm:h-52">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image}
                  alt={title}
                  className="max-h-full max-w-full object-contain"
                />
              </div>
            )}

            <dl className="mb-10 divide-y divide-line border-y border-line text-sm">
              <div className="flex flex-wrap items-baseline justify-between gap-2 py-3.5">
                <dt className="font-medium text-muted">Status</dt>
                <dd className="font-semibold text-navy">{status}</dd>
              </div>
              {period && (
                <div className="flex flex-wrap items-baseline justify-between gap-2 py-3.5">
                  <dt className="font-medium text-muted">Period</dt>
                  <dd className="font-mono text-navy">{period}</dd>
                </div>
              )}
              {partners && (
                <div className="flex flex-wrap items-baseline justify-between gap-2 py-3.5">
                  <dt className="font-medium text-muted">Partners</dt>
                  <dd className="text-right text-navy">{partners}</dd>
                </div>
              )}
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
                className="prose prose-slate mt-6 max-w-none text-muted"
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
              <section aria-labelledby="project-highlights" className="mt-12">
                <h2
                  id="project-highlights"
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
              {d.nav.projects}
            </h2>
            <nav aria-label="All projects" className="mt-3 space-y-1">
              {allProjects.map((p) => {
                const active = p.slug === slug.toLowerCase();
                return (
                  <Link
                    key={p.slug}
                    href={lp(locale, `/projects/${p.slug}`)}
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
                Reach out to the WACREN secretariat for partnership or technical inquiries.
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
          aria-label="Project navigation"
          className="mt-16 flex items-center justify-between border-t border-line pt-8"
        >
          {prev ? (
            <Link
              href={lp(locale, `/projects/${prev.slug}`)}
              className="group inline-flex items-center gap-2 text-sm font-semibold text-navy transition hover:text-brand-text"
            >
              <ArrowLeft aria-hidden className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
              <span>{prev.title}</span>
            </Link>
          ) : (
            <span />
          )}

          <Link
            href={lp(locale, '/projects')}
            aria-label="All projects"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-muted transition hover:border-navy hover:text-navy"
          >
            <LayoutGrid aria-hidden className="h-4 w-4" />
          </Link>

          {next ? (
            <Link
              href={lp(locale, `/projects/${next.slug}`)}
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
