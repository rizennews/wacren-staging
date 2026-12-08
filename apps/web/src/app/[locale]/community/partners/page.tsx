import type { Metadata } from 'next';
import { ExternalLink } from 'lucide-react';
import { Reveal } from '@/components/Reveal';
import { Container } from '@/components/ui';
import { list, textOf } from '@/lib/api';
import { getDict, isLocale, type Locale } from '@/lib/i18n';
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
    title: getDict(l).nav.partners,
    path: '/community/partners',
  });
}

interface PartnerItem {
  id: string;
  name: string;
  description: string;
  websiteUrl?: string;
  logo?: string | null;
}

const FALLBACK_PARTNERS: PartnerItem[] = [
  {
    id: 'asren',
    name: 'ASREN',
    description:
      'ASREN (Arab States Research and Education Network) is the Regional Research and Education Network for North Africa, the Eastern Mediterranean and the Middle East.',
    websiteUrl: 'https://asrenorg.net',
    logo: '/members/asren.png',
  },
  {
    id: 'aau',
    name: 'Association of African Universities (AAU)',
    description:
      'AAU is the umbrella body for all higher education institutions across Africa. AAU members, collectively, help to shape policy for higher education, science, and innovation. AAU help to promote best practices in undergraduate and graduate education and also enhance the contributions of research universities to society.',
    websiteUrl: 'https://aau.org',
    logo: '/members/association-of-african-universities-aau.jpg',
  },
  {
    id: 'geant',
    name: 'GÉANT',
    description:
      'GÉANT is the pan-European research and education networking organisation. It is the largest and most advanced REN in the world today, connecting over 50 million users in Europe.',
    websiteUrl: 'https://geant.org',
    logo: '/members/geant.png',
  },
  {
    id: 'nordunet',
    name: 'NORDUnet',
    description:
      'NORDUnet is a collaboration between the National Research and Education Networks (NRENs) of the five Nordic countries; Denmark (DeiC), Iceland (RHnet), Norway (Uninett), Sweden (SUNET), and Finland (Funet).',
    websiteUrl: 'https://nordu.net',
    logo: '/members/nordunet.jpg',
  },
  {
    id: 'surfnet',
    name: 'SURFnet',
    description:
      'SURF is a cooperative association of Dutch educational and research institutions in which the members combine their strengths. The members work together to acquire or develop the best possible digital services, and to encourage knowledge sharing through continuous innovation.',
    websiteUrl: 'https://www.surf.nl',
    logo: '/members/surfnet.png',
  },
  {
    id: 'ubuntunet',
    name: 'UbuntuNet Alliance',
    description:
      'The UbuntuNet Alliance is the Regional Research and Education Network serving Eastern and Southern Africa.',
    websiteUrl: 'https://ubuntunet.net',
    logo: '/members/ubuntunet.png',
  },
];

export default async function PartnersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'en';
  const d = getDict(locale);

  const res = await list('members', locale, { kind: 'PARTNER', limit: 100 }).catch(
    () => ({ data: [], meta: { page: 1, limit: 100, total: 0, totalPages: 1 } }),
  );

  const items: PartnerItem[] =
    res.data.length > 0
      ? res.data.map((m) => ({
          id: String(m.id),
          name: m.name ?? m.title ?? '',
          description: textOf(m.summary ?? m.excerpt ?? m.body) || '',
          websiteUrl: m.websiteUrl ?? m.website ?? undefined,
          logo: m.logo?.url ?? null,
        }))
      : FALLBACK_PARTNERS;

  return (
    <>
      <section className="relative overflow-x-clip bg-gradient-to-br from-[#002642] via-[#00395e] to-[#0072bc] pb-20 pt-28 text-white sm:pb-28 sm:pt-36">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(45rem_24rem_at_80%_10%,rgba(124,196,242,0.22),transparent)]"
        />
        <Container className="relative text-center">
          <h1 className="mx-auto max-w-3xl text-balance text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            {d.nav.partners}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-relaxed text-white/85 sm:text-lg">
            Regional research and education networks and international organisations collaborating with WACREN.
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
        <Reveal className="mx-auto max-w-4xl">
          <div className="divide-y divide-line border-y border-line">
            {items.map((partner) => (
              <article
                key={partner.id}
                className="flex flex-col gap-6 py-8 sm:flex-row sm:items-start"
              >
                <div className="flex h-20 w-36 shrink-0 items-center justify-center rounded-xl border border-line/80 bg-white p-3">
                  {partner.logo ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={partner.logo}
                      alt={partner.name}
                      loading="lazy"
                      decoding="async"
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : (
                    <span className="font-mono text-xs font-bold uppercase tracking-wider text-navy">
                      {partner.name}
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <h2 className="text-xl font-bold tracking-tight text-navy">
                    {partner.name}
                  </h2>
                  {partner.description && (
                    <p className="mt-2 text-base leading-relaxed text-muted">
                      {partner.description}
                    </p>
                  )}
                  {partner.websiteUrl && (
                    <a
                      href={partner.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-text hover:underline"
                    >
                      <span>Visit website</span>
                      <ExternalLink aria-hidden className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </Reveal>
      </Container>
    </>
  );
}
