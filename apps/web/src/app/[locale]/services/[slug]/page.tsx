import type { Metadata } from 'next';
import Link from 'next/link';
import { LayoutGrid } from 'lucide-react';
import { notFound } from 'next/navigation';
import { Reveal } from '@/components/Reveal';
import { Container, cx } from '@/components/ui';
import { bodyHtml, list, pageByPath, textOf } from '@/lib/api';
import { getDict, isLocale, lp, type Locale } from '@/lib/i18n';
import { mergeCmsServices, SERVICE_CMS_SLUG, WACREN_SERVICES } from '@/lib/servicesData';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const l: Locale = isLocale(locale) ? locale : 'en';
  const svc = WACREN_SERVICES.find((s) => s.slug === slug);
  if (svc) return buildMetadata({ locale: l, title: svc.title, description: svc.summary, path: `/services/${slug}` });
  const cmsPage = await pageByPath(`services/${slug}`, l).catch(() => null);
  if (!cmsPage) return {};
  return buildMetadata({ locale: l, title: cmsPage.title, description: textOf(cmsPage.summary) || undefined, path: `/services/${slug}` });
}

export default async function ServiceDetailPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: raw, slug } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'en';
  const d = getDict(locale);

  const seedSvc = WACREN_SERVICES.find((s) => s.slug === slug);
  let cmsPage = await pageByPath(`services/${slug}`, locale).catch(() => null);
  if (!cmsPage && SERVICE_CMS_SLUG[slug]) {
    cmsPage = await pageByPath(`services/${SERVICE_CMS_SLUG[slug]}`, locale).catch(() => null);
  }
  if (!seedSvc && !cmsPage) notFound();

  const cmsServices = await list('pages', locale, { limit: 100 }).catch(() => ({ data: [] }));
  const allServices = mergeCmsServices(cmsServices.data);

  if (!seedSvc) {
    // CMS-only service: created in the dashboard, no hardcoded catalog entry.
    const cms = cmsPage!;
    const heroImage = cms.heroImage?.url ?? cms.coverImage?.url;
    const summaryText = textOf(cms.summary ?? cms.excerpt);
    const html = bodyHtml(cms);
    return (
      <>
        <section className="relative overflow-x-clip bg-navy pb-20 pt-32 text-center text-white sm:pb-24 sm:pt-36">
          {heroImage && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={heroImage} alt="" className="absolute inset-0 h-full w-full object-cover" />
          )}
          <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-[#002642]/75 via-[#00395e]/75 to-[#002642]/90" />
          <Container className="relative">
            <Reveal delay={0.08} y={20}>
              <h1 className="mx-auto max-w-3xl text-balance text-3xl font-bold leading-[1.12] tracking-tight sm:text-5xl lg:text-[3.5rem]">
                {cms.title}
              </h1>
            </Reveal>
            {summaryText && (
              <Reveal delay={0.22} y={16}>
                <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-white/85 sm:text-xl">{summaryText}</p>
              </Reveal>
            )}
          </Container>
          <svg aria-hidden viewBox="0 0 1440 72" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 -bottom-[2px] z-10 h-10 w-full fill-[var(--steadymeet-canvas)] sm:h-14">
            <path d="M0,0 Q720,72 1440,0 L1440,72 L0,72 Z" />
          </svg>
        </section>

        <section className="py-14 sm:py-20">
          <Container>
            <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start lg:gap-16">
              <Reveal delay={0.12} y={18} className="min-w-0 max-w-3xl">
                {html ? (
                  <div className="prose-wacren" dangerouslySetInnerHTML={{ __html: html }} />
                ) : (
                  summaryText && <p className="text-base leading-[1.8] text-ink sm:text-lg">{summaryText}</p>
                )}
              </Reveal>

              <aside className="lg:sticky lg:top-28 lg:border-l lg:border-line lg:pl-10">
                <Reveal delay={0.24} y={16}>
                  <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-muted">{d.nav.services}</h2>
                  <nav aria-label={d.nav.services} className="mt-4">
                    <ul className="space-y-1">
                      {allServices.map((s) => (
                        <li key={s.slug}>
                          <Link
                            href={lp(locale, `/services/${s.slug}`)}
                            aria-current={s.slug === slug ? 'page' : undefined}
                            className={cx(
                              'block rounded-lg px-3 py-2 text-sm transition',
                              s.slug === slug
                                ? 'bg-sky font-semibold text-brand-text dark:bg-white/10 dark:text-[#7cc4f2]'
                                : 'font-medium text-muted hover:bg-sky/50 hover:text-navy dark:hover:bg-white/5 dark:hover:text-white',
                            )}
                          >
                            {s.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </nav>
                </Reveal>
              </aside>
            </div>

            <div className="mt-16 flex justify-center border-t border-line pt-8">
              <Link
                href={lp(locale, '/services')}
                aria-label="All services"
                title="All services"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-muted transition hover:border-navy hover:text-navy dark:hover:border-white/40 dark:hover:text-white"
              >
                <LayoutGrid aria-hidden className="h-4 w-4" />
              </Link>
            </div>
          </Container>
        </section>
      </>
    );
  }

  // Text and layout are the designer's (seed sections/paragraphs in the editorial column).
  // CMS fields headline/sections/highlights/audience still win via the merged service when an editor
  // sets them in the dashboard; the raw imported CMS body is NOT rendered on seeded services.
  // (CMS-only services without a seed entry render the CMS body in the branch above.)
  const svc = (cmsPage ? allServices.find((s) => s.slug === slug) : undefined) ?? seedSvc;
  const heroImage = svc.image ?? cmsPage?.heroImage?.url ?? cmsPage?.coverImage?.url;

  return (
    <>
      {/* Centered full-bleed photographic hero with curved bottom */}
      <section className="relative overflow-x-clip bg-navy pb-20 pt-32 text-center text-white sm:pb-24 sm:pt-36">
        {heroImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={heroImage} alt="" className="absolute inset-0 h-full w-full object-cover" />
        )}
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-b from-[#002642]/75 via-[#00395e]/75 to-[#002642]/90"
        />
        <Container className="relative">
          <Reveal delay={0.08} y={20}>
            <h1 className="mx-auto max-w-3xl text-balance text-3xl font-bold leading-[1.12] tracking-tight sm:text-5xl lg:text-[3.5rem]">
              {cmsPage?.title ?? svc.title}
            </h1>
          </Reveal>
          <Reveal delay={0.22} y={16}>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-white/85 sm:text-xl">
              {svc.headline}
            </p>
          </Reveal>
        </Container>
        <svg
          aria-hidden
          viewBox="0 0 1440 72"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 -bottom-[2px] z-10 h-10 w-full fill-[var(--steadymeet-canvas)] sm:h-14"
        >
          <path d="M0,0 Q720,72 1440,0 L1440,72 L0,72 Z" />
        </svg>
      </section>

      {/* Clean editorial content + right-side services navigation */}
      <section className="py-14 sm:py-20">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start lg:gap-16">
            <Reveal delay={0.12} y={18} className="min-w-0 max-w-3xl">
              {svc.sections?.length ? (
                <div className="space-y-10">
                  {svc.sections.map((sec) => (
                    <div key={sec.heading}>
                      <h2 className="text-xl font-bold tracking-tight text-navy sm:text-2xl">{sec.heading}</h2>
                      <div className="mt-4 space-y-4 text-base leading-[1.8] text-ink sm:text-lg">
                        {sec.paragraphs.map((p, idx) => (
                          <p key={idx}>{p}</p>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-6 text-base leading-[1.8] text-ink sm:text-lg">
                  {(svc.paragraphs ?? [svc.description]).map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
              )}

              {svc.websiteUrl && (
                <p className="mt-8 text-sm text-muted">
                  Service website:{' '}
                  <a
                    href={svc.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-brand-text underline underline-offset-2 hover:text-navy"
                  >
                    {svc.websiteUrl}
                  </a>
                </p>
              )}

            </Reveal>

            <aside className="lg:sticky lg:top-28 lg:border-l lg:border-line lg:pl-10">
              <Reveal delay={0.24} y={16}>
              <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-muted">
                {d.nav.services}
              </h2>
              <nav aria-label={d.nav.services} className="mt-4">
                <ul className="space-y-1">
                  {allServices.map((s) => {
                    const active = s.slug === slug;
                    return (
                      <li key={s.slug}>
                        <Link
                          href={lp(locale, `/services/${s.slug}`)}
                          aria-current={active ? 'page' : undefined}
                          className={cx(
                            'block rounded-lg px-3 py-2 text-sm transition',
                            active
                              ? 'bg-sky font-semibold text-brand-text dark:bg-white/10 dark:text-[#7cc4f2]'
                              : 'font-medium text-muted hover:bg-sky/50 hover:text-navy dark:hover:bg-white/5 dark:hover:text-white',
                          )}
                        >
                          {s.title}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>
              </Reveal>
            </aside>
          </div>

          <div className="mt-16 flex justify-center border-t border-line pt-8">
            <Link
              href={lp(locale, '/services')}
              aria-label="All services"
              title="All services"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-muted transition hover:border-navy hover:text-navy dark:hover:border-white/40 dark:hover:text-white"
            >
              <LayoutGrid aria-hidden className="h-4 w-4" />
            </Link>
          </div>
        </Container>
      </section>
    </>
  );
}
