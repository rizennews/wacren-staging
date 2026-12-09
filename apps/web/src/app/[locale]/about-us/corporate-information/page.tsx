import type { Metadata } from 'next';
import Link from 'next/link';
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
    title: getDict(l).nav.corporate,
    path: '/about-us/corporate-information',
  });
}

const OBJECTIVES = [
  'To promote and establish interconnections between national research and education networks in West and Central Africa to form a regional research and education network.',
  'To interconnect with other regional and continental networks.',
  'To provide advanced services aimed at fostering collaboration between research and education institutions in the region as well as between them and peer institutions at continental and international levels.',
];

const CORE_VALUES = [
  'Collaboration and knowledge sharing',
  'Community and user-focused',
  'Transparency and accountability',
  'Equity and fairness',
];

export default async function CorporateInformationPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'en';
  const d = getDict(locale);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const cms = await pageByPath('about-us/corporate-information', locale).catch(
    () => null,
  );
  const cmsHtml =
    typeof cms?.body === 'string'
      ? cms.body
      : typeof cms?.body?.content === 'string'
        ? cms.body.content
        : '';
  const cmsBody = textOf(cmsHtml).trim().length > 0 ? cmsHtml : undefined;

  const sidebarLinks = [
    { label: d.nav.about, href: lp(locale, '/about-us'), active: false },
    { label: d.nav.corporate, href: lp(locale, '/about-us/corporate-information'), active: true },
    { label: d.nav.governance, href: lp(locale, '/governance'), active: false },
    { label: d.nav.secretariat, href: lp(locale, '/about-us/secretariat'), active: false },
    { label: d.nav.careers, href: lp(locale, '/about-us/careers'), active: false },
    { label: d.nav.contact, href: lp(locale, '/contact'), active: false },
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
            {cms?.title ?? d.nav.corporate}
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
            {cmsBody ? (
              <div
                className="prose prose-slate max-w-none text-muted"
                dangerouslySetInnerHTML={{ __html: cmsBody }}
              />
            ) : (
              <>
                <div className="space-y-4 text-base leading-relaxed text-muted sm:text-[1.0625rem]">
                  <p>
                    WACREN is the West and Central African Research and Education Network. Incubation of the regional network started at the Africa Network Operation Group (AfNOG) in 2006, and at the Regional Workshop on Research and Education Networks organized by the Association of African Universities (AAU) in Accra in November 2006.
                  </p>
                  <p>
                    The need to build organisational and technical capacity within constituent National Research and Education Network (NREN) countries was identified as a requirement for a viable network.
                  </p>
                  <p>
                    A regional consultative meeting to form a Regional Research and Education Network (RREN) was held in November 2009 as a pre-event to the Open Access Conference in 2009. The AAU was given the mandate to identify a Task Team to coordinate activities of working groups to produce documents for the establishment of the RREN.
                  </p>
                  <p>
                    Following the meeting of representatives of 11 countries in West Africa and Central Africa (Benin, Burkina Faso, Cameroon, Cote d&apos;Ivoire, Gabon, Ghana, Mali, Niger, Nigeria, Senegal, Togo) at the call of Research and Education Networking Unit (RENU) of the AAU, the first Board of Directors of WACREN, composed of nine (9) members was established. Professor Tiemoman KONE was the first Chair.
                  </p>
                  <p className="font-medium text-navy">
                    WACREN is registered in Accra as a not-for-profit organisation (NPO).
                  </p>
                </div>

                {/* Vision & Mission */}
                <div className="my-12 grid gap-8 border-y border-line py-8 sm:grid-cols-2 sm:gap-10">
                  <div>
                    <h2 className="text-xl font-bold tracking-tight text-navy">
                      Vision
                    </h2>
                    <p className="mt-2.5 text-base leading-relaxed text-muted">
                      The vision of WACREN is to be a world-class infrastructure and services for the West and Central African Research and Education community, for development.
                    </p>
                  </div>
                  <div>
                    <h2 className="text-xl font-bold tracking-tight text-navy">
                      Mission
                    </h2>
                    <p className="mt-2.5 text-base leading-relaxed text-muted">
                      The WACREN&apos;s mission is to build and operate a world-class network infrastructure, develop state of the art services, promote collaboration among national, regional, international research and education communities and build the capacity of the REN community.
                    </p>
                  </div>
                </div>

                {/* Objectives */}
                <section aria-labelledby="objectives">
                  <h2
                    id="objectives"
                    className="text-xl font-bold tracking-tight text-navy sm:text-2xl"
                  >
                    Objectives
                  </h2>
                  <p className="mt-2 text-sm text-muted">
                    The main objectives of WACREN are:
                  </p>
                  <ol className="mt-4 divide-y divide-line border-y border-line">
                    {OBJECTIVES.map((obj, i) => (
                      <li key={i} className="flex items-baseline gap-4 py-4">
                        <span className="font-mono text-xs font-semibold text-brand-text">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <span className="text-base leading-relaxed text-navy">
                          {obj}
                        </span>
                      </li>
                    ))}
                  </ol>
                </section>

                {/* Core Values */}
                <section aria-labelledby="core-values" className="mt-12">
                  <h2
                    id="core-values"
                    className="text-xl font-bold tracking-tight text-navy sm:text-2xl"
                  >
                    Core Values
                  </h2>
                  <ul className="mt-4 grid divide-y divide-line border-y border-line sm:grid-cols-2 sm:divide-y-0">
                    {CORE_VALUES.map((val, i) => (
                      <li
                        key={val}
                        className="flex items-baseline gap-3 py-4 sm:border-b sm:border-line sm:odd:pr-6 sm:even:pl-6 [&:nth-last-child(-n+2)]:sm:border-b-0"
                      >
                        <span className="font-mono text-xs font-semibold text-brand-text">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <span className="text-base font-medium text-navy">
                          {val}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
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
