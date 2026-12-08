import type { Metadata } from 'next';
import Link from 'next/link';
import { ServicesCatalog } from '@/components/ServicesCatalog';
import { Container } from '@/components/ui';
import { list } from '@/lib/api';
import { getDict, isLocale, lp, type Locale } from '@/lib/i18n';
import { mergeCmsServices } from '@/lib/servicesData';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const l: Locale = isLocale(locale) ? locale : 'en';
  const d = getDict(l);
  return buildMetadata({ locale: l, title: d.nav.services, path: '/services' });
}

export default async function ServicesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'en';
  const d = getDict(locale);
  const cmsServices = await list('pages', locale, { parent: 'services', limit: 30 }).catch(() => ({ data: [] }));
  const services = mergeCmsServices(cmsServices.data);

  return (
    <>
      {/* Compact full-bleed hero with GÉANT-style curved bottom */}
      <section className="relative overflow-x-clip bg-gradient-to-br from-[#002642] via-[#00395e] to-[#0072bc] pb-20 pt-32 text-center text-white sm:pb-24 sm:pt-36">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(50rem_25rem_at_85%_10%,rgba(124,196,242,0.22),transparent)]"
        />
        <Container className="relative">
          <h1 className="mx-auto max-w-4xl text-balance text-3xl font-bold leading-[1.12] tracking-tight sm:text-5xl lg:text-[3.5rem]">
            Services for research and education communities.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">
            From high-capacity regional connectivity and identity federation to cloud hosting, security, and capacity building.
          </p>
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

      <ServicesCatalog services={services} locale={locale} learnMoreLabel={d.common.readMore} />

      {/* Closing CTA */}
      <section className="pb-16 pt-4 sm:pb-20">
        <Container>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#002642] via-[#00395e] to-[#0072bc] px-6 py-14 text-center text-white shadow-xl sm:px-12 sm:py-16">
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(40rem_22rem_at_85%_10%,rgba(124,196,242,0.28),transparent)]" />
            <div className="relative mx-auto max-w-2xl">
              <h2 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">{d.home.connectTitle}</h2>
              <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">{d.home.connectText}</p>
              <div className="mt-8">
                <Link href={lp(locale, '/contact')} className="inline-flex min-h-11 items-center justify-center rounded-full bg-white px-8 py-2.5 text-sm font-semibold text-navy transition hover:bg-sky">
                  {d.footer.getInTouch}
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
