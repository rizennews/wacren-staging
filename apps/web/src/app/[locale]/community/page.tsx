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
    title: getDict(l).nav.community,
    path: '/community',
  });
}

export default async function CommunityPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'en';
  const d = getDict(locale);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const cms = await pageByPath('community', locale).catch(() => null);
  const cmsHtml =
    typeof cms?.body === 'string'
      ? cms.body
      : typeof cms?.body?.content === 'string'
        ? cms.body.content
        : '';
  const cmsBody = textOf(cmsHtml).trim().length > 0 ? cmsHtml : undefined;

  const sidebarLinks = [
    { label: d.nav.community, href: lp(locale, '/community'), active: true },
    { label: d.nav.members, href: lp(locale, '/community/members'), active: false },
    { label: d.nav.partners, href: lp(locale, '/community/partners'), active: false },
    { label: d.nav.lists, href: lp(locale, '/community/lists'), active: false },
  ];

  const items = [
    {
      title: d.nav.members,
      description:
        'Explore the national research and education networks (NRENs) and member institutions across West and Central Africa.',
      href: lp(locale, '/community/members'),
    },
    {
      title: d.nav.partners,
      description:
        'Regional research and education networks and international organisations collaborating with WACREN.',
      href: lp(locale, '/community/partners'),
    },
    {
      title: d.nav.lists,
      description:
        'Join WACREN mailing lists for community discussions, Women-in-WACREN, Libraries, CSIRTs, and Technology.',
      href: lp(locale, '/community/lists'),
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
            {cms?.title ?? d.nav.community}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-relaxed text-white/85 sm:text-lg">
            Uniting universities, NRENs, librarians, engineers, and global partners across West and Central Africa.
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
                className="text-base leading-relaxed text-muted [&_p]:mb-4"
                dangerouslySetInnerHTML={{ __html: cmsBody }}
              />
            ) : (
              <>
                <p className="text-lg font-medium leading-relaxed text-navy sm:text-xl">
                  The WACREN community brings together National Research and Education Networks (NRENs), universities, research institutes, and international partners working to strengthen regional digital collaboration.
                </p>

                <div className="my-12 grid grid-cols-3 gap-6 border-y border-line py-8 text-center sm:text-left">
                  <div>
                    <div className="text-3xl font-bold tracking-tight text-navy sm:text-4xl">
                      20+
                    </div>
                    <div className="mt-1 text-xs font-medium text-muted sm:text-sm">
                      Member Institutions
                    </div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold tracking-tight text-navy sm:text-4xl">
                      6
                    </div>
                    <div className="mt-1 text-xs font-medium text-muted sm:text-sm">
                      Global REN Partners
                    </div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold tracking-tight text-navy sm:text-4xl">
                      5
                    </div>
                    <div className="mt-1 text-xs font-medium text-muted sm:text-sm">
                      Community Mailing Lists
                    </div>
                  </div>
                </div>

                <div className="divide-y divide-line border-y border-line">
                  {items.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="group flex items-center justify-between gap-6 py-6 transition hover:bg-sky/20 sm:px-2"
                    >
                      <div>
                        <h2 className="text-lg font-bold tracking-tight text-navy transition-colors group-hover:text-brand-text sm:text-xl">
                          {item.title}
                        </h2>
                        <p className="mt-1.5 text-sm leading-relaxed text-muted">
                          {item.description}
                        </p>
                      </div>
                      <ArrowRight
                        aria-hidden
                        className="h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand-text"
                      />
                    </Link>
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
