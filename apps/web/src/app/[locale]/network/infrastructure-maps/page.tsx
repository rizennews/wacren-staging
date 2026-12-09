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
    title: getDict(l).nav.infraMaps,
    path: '/network/infrastructure-maps',
  });
}

const POPS = [
  { city: 'Lagos, Nigeria', role: 'Regional Core Hub', peering: 'NgREN, Eko-Konnect, Submarine Cable Gateways' },
  { city: 'Accra, Ghana', role: 'Regional Core Hub & HQ', peering: 'GARNET, West African Terrestrial & Subsea Links' },
  { city: 'Dakar, Senegal', role: 'West Coast Hub & NOC', peering: 'SnRER, Intercontinental GÉANT Peering' },
  { city: 'Lomé, Togo', role: 'Regional Transit PoP', peering: 'TogoRER, Coastal Fibre Ring' },
  { city: 'Abidjan, Côte d’Ivoire', role: 'Regional Transit PoP', peering: 'RITER, Regional NREN Interconnect' },
  { city: 'London / Paris', role: 'International Peering', peering: 'GÉANT, Global R&E Networks, Cloud & Content' },
];

export default async function InfrastructureMapsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'en';
  const d = getDict(locale);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const cms = await pageByPath('network/infrastructure-maps', locale).catch(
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
    { label: d.nav.network, href: lp(locale, '/network'), active: false },
    { label: d.nav.infraMaps, href: lp(locale, '/network/infrastructure-maps'), active: true },
    { label: d.nav.globalRen, href: lp(locale, '/network/global-ren-operations'), active: false },
    { label: d.nav.aup, href: lp(locale, '/network/acceptable-use-policy-2026'), active: false },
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
            {cms?.title ?? d.nav.infraMaps}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-relaxed text-white/85 sm:text-lg">
            High-capacity regional fibre backbones and international peering interconnecting West and Central African NRENs.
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
                className="text-base leading-relaxed text-muted [&_img]:my-6 [&_img]:rounded-2xl [&_p]:mb-4"
                dangerouslySetInnerHTML={{ __html: cmsBody }}
              />
            ) : (
              <>
                <div className="space-y-4 text-base leading-relaxed text-muted sm:text-[1.0625rem]">
                  <h2 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
                    The WACREN Network Infrastructure and Maps
                  </h2>
                  <p>
                    The WACREN network connects and interconnects national research and education networks (NRENs) in West and Central Africa.
                  </p>
                  <p>
                    The affordable, high speed and secured network is aimed at connecting academics, researchers and students to each other and with the rest of their colleagues across the globe, by interconnecting through the pan-European GÉANT network.
                  </p>
                  <p>
                    As a network that has the potential to serve millions of students and researchers in the vast West and Central African region, we have in place an effective, efficient and scalable backbone technology for operations. The backbone supports the network and capacity demands of our national RENs.
                  </p>
                </div>

                <section aria-labelledby="wacren-noc" className="mt-10">
                  <h2
                    id="wacren-noc"
                    className="text-xl font-bold tracking-tight text-navy sm:text-2xl"
                  >
                    WACREN Network Operation Centre (NOC)
                  </h2>
                  <p className="mt-3 text-base leading-relaxed text-muted">
                    WACREN Network Operation Centre (NOC) is the first point of call for all matters concerning the network and service emanating from it.
                  </p>
                </section>

                {/* Backbone Specs */}
                <div className="my-12 grid grid-cols-3 gap-6 border-y border-line py-8 text-center sm:text-left">
                  <div>
                    <div className="text-3xl font-bold tracking-tight text-navy sm:text-4xl">
                      100G
                    </div>
                    <div className="mt-1 text-xs font-medium text-muted sm:text-sm">
                      Regional Core Capacity
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-3xl font-bold tracking-tight text-navy sm:text-4xl">
                      AS37680
                    </div>
                    <div className="mt-1 text-xs font-medium text-muted sm:text-sm">
                      Autonomous System
                    </div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold tracking-tight text-navy sm:text-4xl">
                      20+
                    </div>
                    <div className="mt-1 text-xs font-medium text-muted sm:text-sm">
                      Member Countries
                    </div>
                  </div>
                </div>

                {/* Regional PoPs Table */}
                <section aria-labelledby="regional-pops">
                  <h2
                    id="regional-pops"
                    className="text-xl font-bold tracking-tight text-navy sm:text-2xl"
                  >
                    Regional Points of Presence (PoPs)
                  </h2>
                  <div className="mt-4 overflow-x-auto rounded-2xl border border-line">
                    <table className="w-full border-collapse text-left text-sm">
                      <thead className="bg-ice text-xs font-semibold uppercase tracking-wider text-navy dark:bg-white/5 dark:text-white">
                        <tr>
                          <th className="border-b border-line px-4 py-3">Hub / Location</th>
                          <th className="border-b border-line px-4 py-3">Role</th>
                          <th className="border-b border-line px-4 py-3">Interconnection</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line">
                        {POPS.map((pop) => (
                          <tr key={pop.city} className="transition hover:bg-sky/20">
                            <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-navy">
                              {pop.city}
                            </td>
                            <td className="px-4 py-3.5 font-mono text-xs text-brand-text">
                              {pop.role}
                            </td>
                            <td className="px-4 py-3.5 text-muted">{pop.peering}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </>
            )}
          </Reveal>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <Reveal delay={0.12}>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
                {d.nav.network}
              </h2>
              <nav aria-label={d.nav.network} className="mt-3 space-y-1">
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
