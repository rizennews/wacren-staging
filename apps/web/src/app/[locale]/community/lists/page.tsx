import type { Metadata } from 'next';
import Link from 'next/link';
import { ExternalLink } from 'lucide-react';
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
    title: getDict(l).nav.lists,
    path: '/community/lists',
  });
}

const MAILING_LISTS = [
  {
    name: 'Community',
    description:
      'General community discussions, regional announcements, and updates across West and Central African NRENs.',
    href: 'https://lists.wacren.net/mailman/listinfo/community',
  },
  {
    name: 'Women-in-WACREN',
    description:
      'Mentorship, webinars, and community updates for the Women-in-WACREN (WiW) network.',
    href: 'https://lists.wacren.net/mailman/listinfo/wiw',
  },
  {
    name: 'Libraries',
    description:
      'Open science policies, institutional repositories, FAIR data, and library–NREN collaboration.',
    href: 'https://lists.wacren.net/mailman/listinfo/libraries',
  },
  {
    name: 'CSIRTs',
    description:
      'Cybersecurity incident response, threat intelligence sharing, and regional CSIRT coordination.',
    href: 'https://lists.wacren.net/mailman/listinfo/csirts',
  },
  {
    name: 'Technology',
    description:
      'Technical operations, routing, campus networking, eduroam, and identity federation discussions.',
    href: 'https://lists.wacren.net/mailman/listinfo/tech',
  },
];

export default async function MailingListsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'en';
  const d = getDict(locale);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const cms = await pageByPath('community/lists', locale).catch(() => null);
  const cmsHtml =
    typeof cms?.body === 'string'
      ? cms.body
      : typeof cms?.body?.content === 'string'
        ? cms.body.content
        : '';
  const cmsBody = textOf(cmsHtml).trim().length > 0 ? cmsHtml : undefined;

  const sidebarLinks = [
    { label: d.nav.community, href: lp(locale, '/community'), active: false },
    { label: d.nav.members, href: lp(locale, '/community/members'), active: false },
    { label: d.nav.partners, href: lp(locale, '/community/partners'), active: false },
    { label: d.nav.lists, href: lp(locale, '/community/lists'), active: true },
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
            {cms?.title ?? d.nav.lists}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-relaxed text-white/85 sm:text-lg">
            Join WACREN community mailing lists to collaborate with NREN engineers, researchers, and working groups.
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
                className="text-base leading-relaxed text-muted [&_a]:font-semibold [&_a]:text-brand-text [&_a]:underline [&_p]:mb-4"
                dangerouslySetInnerHTML={{ __html: cmsBody }}
              />
            ) : (
              <>
                <p className="text-lg font-medium leading-relaxed text-navy sm:text-xl">
                  WACREN hosts public and working-group mailing lists on{' '}
                  <a
                    href="https://lists.wacren.net/mailman/listinfo"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand-text underline underline-offset-2"
                  >
                    lists.wacren.net
                  </a>{' '}
                  to facilitate open discussion across the regional research and education community.
                </p>

                <div className="mt-10 divide-y divide-line border-y border-line">
                  {MAILING_LISTS.map((list) => (
                    <div
                      key={list.name}
                      className="flex flex-col justify-between gap-4 py-6 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0">
                        <h2 className="text-lg font-bold tracking-tight text-navy">
                          {list.name}
                        </h2>
                        <p className="mt-1.5 text-sm leading-relaxed text-muted">
                          {list.description}
                        </p>
                      </div>

                      <a
                        href={list.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-line bg-ice/70 px-3.5 py-2 text-xs font-semibold text-navy transition hover:border-navy hover:bg-navy hover:text-white dark:bg-white/5 dark:text-white"
                      >
                        <span>Subscribe</span>
                        <ExternalLink aria-hidden className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  ))}
                </div>
              </>
            )}
          </Reveal>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <Reveal delay={0.12}>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
                {d.nav.community}
              </h2>
              <nav aria-label={d.nav.community} className="mt-3 space-y-1">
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
