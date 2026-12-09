import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Reveal } from '@/components/Reveal';
import { Container } from '@/components/ui';
import { pageByPath, textOf } from '@/lib/api';
import { getDict, isLocale, lp, type Locale } from '@/lib/i18n';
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
    title: getDict(l).nav.about,
    path: '/about-us',
  });
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'en';
  const d = getDict(locale);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const cms = await pageByPath('about-us', locale).catch(() => null);
  const cmsHtml =
    typeof cms?.body === 'string'
      ? cms.body
      : typeof cms?.body?.content === 'string'
        ? cms.body.content
        : '';
  const cmsBody = textOf(cmsHtml).trim().length > 0 ? cmsHtml : undefined;

  const sidebarLinks = [
    { label: d.nav.about, href: lp(locale, '/about-us'), active: true },
    { label: d.nav.corporate, href: lp(locale, '/about-us/corporate-information'), active: false },
    { label: d.nav.governance, href: lp(locale, '/governance'), active: false },
    { label: d.nav.secretariat, href: lp(locale, '/about-us/secretariat'), active: false },
    { label: d.nav.careers, href: lp(locale, '/about-us/careers'), active: false },
    { label: d.nav.contact, href: lp(locale, '/contact'), active: false },
  ];

  const sections = [
    {
      title: d.nav.corporate,
      description: 'History, registration, vision, mission, objectives, and core values.',
      href: lp(locale, '/about-us/corporate-information'),
    },
    {
      title: d.nav.governance,
      description: 'Board of Directors and institutional governance structure.',
      href: lp(locale, '/governance'),
    },
    {
      title: d.nav.secretariat,
      description: 'Executive leadership, technical operations, and regional team.',
      href: lp(locale, '/about-us/secretariat'),
    },
    {
      title: d.nav.careers,
      description: 'Open roles and opportunities to join the WACREN Secretariat.',
      href: lp(locale, '/about-us/careers'),
    },
  ];

  return (
    <>
      <section className="relative overflow-x-clip bg-gradient-to-br from-[#002642] via-[#00395e] to-[#0072bc] pb-20 pt-28 text-white sm:pb-24 sm:pt-36">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(45rem_24rem_at_80%_10%,rgba(124,196,242,0.22),transparent)]"
        />
        <Container className="relative text-center">
          <h1 className="mx-auto max-w-3xl text-balance text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            {cms?.title ?? d.nav.about}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-relaxed text-white/85 sm:text-lg">
            West and Central African Research and Education Network — building world-class infrastructure and services for research, education, and innovation.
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
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-12">
          <Reveal className="min-w-0">
            {cmsBody ? (
              <div
                className="prose prose-slate max-w-none text-muted"
                dangerouslySetInnerHTML={{ __html: cmsBody }}
              />
            ) : (
              <>
                <div className="space-y-4 text-base leading-relaxed text-muted sm:text-[1.0625rem]">
                  <p className="text-lg font-medium text-navy sm:text-xl">
                    WACREN is the regional research and education network (RREN) for West and Central Africa, interconnecting national research and education networks (NRENs) and linking them to the global research community.
                  </p>
                  <p>
                    Registered in Accra, Ghana as a not-for-profit organisation, WACREN operates high-capacity regional fibre infrastructure, federated trust and identity services (eduroam, eduGAIN), cybersecurity coordination, and open science platforms for universities and research institutions.
                  </p>
                </div>

                {/* Key Institutional Facts */}
                <div className="my-12 grid grid-cols-3 gap-6 border-y border-line py-8 text-center sm:text-left">
                  <div>
                    <div className="text-3xl font-bold tracking-tight text-navy sm:text-4xl">
                      20+
                    </div>
                    <div className="mt-1 text-xs font-medium text-muted sm:text-sm">
                      Member Countries
                    </div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold tracking-tight text-navy sm:text-4xl">
                      11
                    </div>
                    <div className="mt-1 text-xs font-medium text-muted sm:text-sm">
                      Founding NRENs
                    </div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold tracking-tight text-navy sm:text-4xl">
                      2006
                    </div>
                    <div className="mt-1 text-xs font-medium text-muted sm:text-sm">
                      Incubated at AfNOG &amp; AAU
                    </div>
                  </div>
                </div>

                {/* Quick Navigation Grid */}
                <div className="grid divide-y divide-line border-y border-line sm:grid-cols-2 sm:divide-y-0">
                  {sections.map((sec) => (
                    <Link
                      key={sec.href}
                      href={sec.href}
                      className="group block py-6 transition sm:border-b sm:border-line sm:odd:pr-8 sm:even:pl-8 [&:nth-last-child(-n+2)]:sm:border-b-0"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <h2 className="text-lg font-bold tracking-tight text-navy transition-colors group-hover:text-brand-text">
                          {sec.title}
                        </h2>
                        <ArrowRight
                          aria-hidden
                          className="h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand-text"
                        />
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted">
                        {sec.description}
                      </p>
                    </Link>
                  ))}
                </div>
              </>
            )}
          </Reveal>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <Reveal delay={0.12}>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
                {d.nav.about}
              </h2>
              <nav aria-label={d.nav.about} className="mt-3 space-y-1">
                {sidebarLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={item.active ? 'page' : undefined}
                    className={
                      item.active
                        ? 'block rounded-xl bg-navy px-3.5 py-2.5 text-sm font-semibold text-white'
                        : 'block rounded-xl px-3.5 py-2.5 text-sm font-medium text-muted transition hover:bg-ice hover:text-navy'
                    }
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </Reveal>
          </aside>
        </div>
      </Container>
    </>
  );
}
