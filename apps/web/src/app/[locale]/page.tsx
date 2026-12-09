import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { HERO_DEFAULTS, HeroCarousel, type HeroConfig, type HeroSlideData } from '@/components/HeroCarousel';
import { HomeNewsAndEvents, type HomeEventItem, type HomeNewsItem } from '@/components/HomeNewsAndEvents';
import { MembersCarousel } from '@/components/MembersCarousel';
import { QuickPathsAndStats } from '@/components/QuickPathsAndStats';
import { ButtonLink, Container, Section } from '@/components/ui';
import { SECTION_HEADS } from '@/lib/sections';
import { HomeServicesShowcase } from '@/components/HomeServicesShowcase';
import { HomeVideoBanner } from '@/components/HomeVideoBanner';
import { mergeCmsServices } from '@/lib/servicesData';
import { StatsStrip } from '@/components/StatsStrip';
import { ProjectsShowcase, type ProjectItem } from '@/components/ProjectsShowcase';
import { apiGet, list, textOf } from '@/lib/api';
import { getDict, isLocale, lp, LOCALES, fmtDate, type Locale } from '@/lib/i18n';
import { embedUrl, hrefFor } from '@/lib/routes';
import { SITE_URL } from '@/lib/api';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return { alternates: { canonical: `${SITE_URL}/${locale}`, languages: Object.fromEntries(LOCALES.map((l) => [l, `${SITE_URL}/${l}`])) } };
}

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'en';
  const d = getDict(locale);

  // carousel behaviour is edited in the admin; a failing settings call must never break the home page
  const settings = await apiGet<{ hero?: Partial<HeroConfig>; stats?: { enabled: boolean; items: { value: number; suffix: string; label: Record<string, string> }[] } }>('/settings', ['settings']).catch(() => null);
  const heroConfig: HeroConfig = { ...HERO_DEFAULTS, ...(settings?.hero ?? {}) };

  const emptyList = { data: [], meta: { page: 1, limit: 20, total: 0, totalPages: 1 } };
  const [slideRows, news, upcoming, latestEvents, services, projects, members, videos] = await Promise.all([
    list('hero-slides', locale, { limit: 10 }).catch(() => emptyList),
    list('news', locale, { limit: 4 }).catch(() => emptyList),
    list('events', locale, { limit: 4, when: 'upcoming' }).catch(() => emptyList),
    list('events', locale, { limit: 4 }).catch(() => emptyList),
    list('pages', locale, { limit: 100 }).catch(() => emptyList),
    list('projects', locale, { limit: 12 }).catch(() => emptyList),
    list('members', locale, { kind: 'member', limit: 30 }).catch(() => emptyList),
    list('videos', locale, { limit: 1 }).catch(() => emptyList),
  ]);
  const bannerVideo = videos.data[0];
  const bannerEmbed = bannerVideo ? embedUrl(bannerVideo.videoUrl) : null;
  const bannerVideoId =
    bannerEmbed?.startsWith('https://www.youtube-nocookie.com/embed/')
      ? bannerEmbed.slice('https://www.youtube-nocookie.com/embed/'.length)
      : 'DVtERPfLv6I';
  const events = upcoming.data.length ? upcoming : latestEvents;
  const H = SECTION_HEADS[locale];
  const headOf = (key: keyof typeof H, href: string) => ({ title: H[key].title, href: lp(locale, href), linkLabel: H[key].all });
  const stats = settings?.stats?.enabled ? settings.stats.items.filter((s) => s.label?.en).map((s) => ({ value: s.value, suffix: s.suffix, label: s.label[locale] || s.label.en })) : [];
  // newest phase first: AfricaConnect4, AfricaConnect3, Africa Digital Campus, TANDEM, then the rest
  const PROJECT_ORDER = [/africaconnect\s*4/i, /africaconnect\s*3/i, /digital\s*campus/i, /tandem/i];
  const rank = (t: string) => { const i = PROJECT_ORDER.findIndex((r) => r.test(t)); return i < 0 ? PROJECT_ORDER.length : i; };
  const projectItems: ProjectItem[] = [...projects.data].sort((a, b) => rank(a.title) - rank(b.title))
    .map((p) => ({ id: p.id, title: p.title, summary: textOf(p.summary ?? p.excerpt), highlights: (p.highlights ?? '').split('\n').map((h: string) => h.trim()).filter(Boolean), href: hrefFor('projects', locale, p), image: (p.coverImage ?? p.heroImage)?.url }));
  // slide links are stored language-less ("/services"); external links start with http
  const apiSlides: HeroSlideData[] = slideRows.data.map((s) => ({
    id: s.id, title: s.title, text: s.text, imageUrl: s.image?.url, ctaLabel: s.ctaLabel,
    ctaHref: s.ctaUrl ? (/^https?:\/\//.test(s.ctaUrl) ? s.ctaUrl : lp(locale, s.ctaUrl)) : null,
  }));
  const slides: HeroSlideData[] = apiSlides.length > 0 ? apiSlides : [
    { id: 'fallback-1', title: d.home.heroTitle, text: d.home.heroText, imageUrl: '/hero/slide-1.jpg', ctaLabel: d.home.ctaServices, ctaHref: lp(locale, '/services') },
    { id: 'fallback-2', title: 'AfricaConnect4 & Regional Fibre Infrastructure', text: 'Expanding high-capacity, resilient research and education connectivity across West and Central Africa.', imageUrl: '/hero/slide-2.jpg', ctaLabel: d.home.ctaMembers, ctaHref: lp(locale, '/community/members') },
    { id: 'fallback-3', title: 'Open Science, Federated Identity & Trust', text: 'Empowering NRENs, universities, and researchers with eduroam, eduGAIN, and shared digital services.', imageUrl: '/hero/slide-3.jpg', ctaLabel: d.home.resourcesPath, ctaHref: lp(locale, '/media-centre/resources') },
  ];

  return (
    <>
      {slides.length > 0 ? (
        <>
          <h1 className="sr-only">WACREN – {d.footer.tagline}</h1>
          <HeroCarousel slides={slides} labels={d.hero} config={heroConfig} />
        </>
      ) : (
        <section className="relative overflow-hidden bg-navy text-white">
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60rem_30rem_at_85%_-10%,rgba(0,114,188,.75),transparent),radial-gradient(40rem_25rem_at_0%_110%,rgba(0,114,188,.35),transparent)]" />
          <Container className="relative py-16 sm:py-24 lg:py-28">
            <h1 className="max-w-4xl text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">{d.home.heroTitle}</h1>
            <p className="mt-6 max-w-3xl text-lg text-white/85 sm:text-xl">{d.home.heroText}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <ButtonLink href={lp(locale, '/services')} variant="light">{d.home.ctaServices}<ArrowRight className="h-4 w-4" /></ButtonLink>
              <ButtonLink href={lp(locale, '/community/members')} variant="outline" className="!border-white/40 !bg-transparent !text-white hover:!bg-white/10">{d.home.ctaMembers}</ButtonLink>
            </div>
          </Container>
        </section>
      )}

      <QuickPathsAndStats
        quickLabel={d.search.quick}
        impactLabel={d.home.impact}
        paths={[
          { href: lp(locale, '/services'), title: d.home.servicesPath, text: d.home.servicesHint, icon: 'network' },
          { href: lp(locale, '/community/members'), title: d.home.membersPath, text: d.home.membersHint, icon: 'users' },
          { href: lp(locale, '/media-centre/resources'), title: d.home.resourcesPath, text: d.home.resourcesHint, icon: 'book' },
        ]}
        stats={stats.length > 0 ? stats : [
          { value: 20, suffix: '', label: 'Member institutions' },
          { value: 11, suffix: '', label: 'Member countries' },
          { value: 7, suffix: '', label: 'Projects delivered' },
        ]}
      />

      <HomeServicesShowcase
        sectionTag={d.nav.services}
        sectionTitle="Big ideas deserve great connections."
        exploreLabel={d.home.ctaServices}
        exploreHref={lp(locale, '/services')}
        learnMoreLabel={d.common.readMore}
        items={mergeCmsServices(services.data).slice(0, 4).map((s) => ({
          id: s.slug,
          tag: s.category.toUpperCase(),
          title: s.title,
          headline: s.headline,
          description: s.summary,
          href: lp(locale, `/services/${s.slug}`),
          image: s.image ?? '/services/connectivity.jpg',
          highlights: s.highlights,
        }))}
      />

      <HomeVideoBanner
        videoId={bannerVideoId}
        leftText="WACREN 2026."
        rightText="Watch the recap."
        playLabel={bannerVideo?.title ? `Play video: ${bannerVideo.title}` : 'Play WACREN 2026 Conference recap video'}
        closeLabel={d.nav.close}
      />

      <HomeNewsAndEvents
        newsTitle={H.news.title}
        newsAllLabel={H.news.all}
        newsAllHref={lp(locale, '/media-centre/news')}
        newsItems={
          news.data.length > 0
            ? news.data.slice(0, 4).map((n): HomeNewsItem => ({
                id: n.id,
                title: n.title,
                excerpt: textOf(n.excerpt),
                date: fmtDate(n.publishedAt, locale),
                href: hrefFor('news', locale, n),
                image: n.coverImage?.url ?? null,
              }))
            : [
                {
                  id: 'n1',
                  title: 'WACREN 2026 Annual Conference Concludes in Accra',
                  excerpt: 'NREN leaders, researchers, and policy makers convened to chart the next phase of regional connectivity and open science.',
                  date: 'Mar 2026',
                  href: lp(locale, '/news/wacren-2026-annual-conference-concludes-accra'),
                  image: '/hero/slide-2.jpg',
                },
                {
                  id: 'n3',
                  title: 'LIBSENSE Launches New Open Science Policy Toolkit',
                  excerpt: 'Supporting universities and national libraries in adopting FAIR research data and institutional repositories.',
                  date: 'Jan 2026',
                  href: lp(locale, '/media-centre/news'),
                  image: '/services/hosting.jpg',
                },
              ]
        }
        eventsTitle={H[upcoming.data.length ? 'eventsUpcoming' : 'eventsRecent'].title}
        eventsAllLabel={H[upcoming.data.length ? 'eventsUpcoming' : 'eventsRecent'].all}
        eventsAllHref={lp(locale, '/media-centre/events')}
        eventItems={
          events.data.length > 0
            ? events.data.slice(0, 4).map((e): HomeEventItem => ({
                id: e.id,
                title: e.title,
                dateLabel: fmtDate(e.startsAt, locale),
                location: e.location ?? undefined,
                href: hrefFor('events', locale, e),
                image: e.coverImage?.url ?? null,
              }))
            : [
                {
                  id: 'e1',
                  title: 'WACREN 2026 Annual Conference & AGM',
                  dateLabel: 'Mar 18 – 20, 2026',
                  location: 'Accra, Ghana',
                  href: lp(locale, '/media-centre/events'),
                  image: '/hero/slide-3.jpg',
                },
                {
                  id: 'e2',
                  title: 'Regional CSIRT & Campus Security Workshop',
                  dateLabel: 'Apr 14, 2026',
                  location: 'Lagos, Nigeria',
                  href: lp(locale, '/media-centre/events'),
                  image: '/services/security.jpg',
                },
                {
                  id: 'e3',
                  title: 'eduroam & eduGAIN Identity Federation Training',
                  dateLabel: 'May 06, 2026',
                  location: 'Dakar, Senegal',
                  href: lp(locale, '/media-centre/events'),
                  image: '/services/trustbroker.jpg',
                },
              ]
        }
      />

      <Section head={headOf('projects', '/projects')}>
        <ProjectsShowcase
          readMore={d.common.readMore}
          items={
            projectItems.length > 0
              ? projectItems.slice(0, 4)
              : [
                  {
                    id: 'ac4',
                    title: 'AfricaConnect4',
                    summary: 'Expanding high-capacity, resilient research and education connectivity, climate data infrastructure, and cybersecurity across West and Central Africa.',
                    href: lp(locale, '/projects/africaconnect4'),
                    image: '/projects/AC4-logo-300x110.png',
                  },
                  {
                    id: 'ac3',
                    title: 'AfricaConnect3',
                    summary: 'Co-funded by the European Union to connect African NRENs to the global research and education community through regional backbones.',
                    href: lp(locale, '/projects/africaconnect3'),
                    image: '/projects/0004_AC3_logo-300x200.jpg',
                  },
                  {
                    id: 'adc',
                    title: 'Africa Digital Campus',
                    summary: 'Supporting digital transformation, open science repositories, and campus networking across West African universities.',
                    href: lp(locale, '/projects/adc'),
                    image: '/projects/ADC%20logo.jpg',
                  },
                  {
                    id: 'tandem',
                    title: 'TANDEM',
                    summary: 'Trans-African Network Development — strengthening regional NRENs and laying the groundwork for sustainable research infrastructure.',
                    href: lp(locale, '/projects/tandem'),
                    image: '/projects/0001_tandem-logo_small-300x200.jpg',
                  },
                ]
          }
        />
      </Section>



      <Section>
        <MembersCarousel
          title="Connecting 20 Member Institutions across West & Central Africa"
          ctaLabel={d.home.ctaMembers}
          ctaHref={lp(locale, '/community/members')}
          items={
            members.data.length > 0
              ? members.data.filter((m) => m.logo).map((m) => ({ id: m.id, name: m.name ?? '', href: hrefFor('members', locale, m), logo: m.logo!.url }))
              : [
                  { id: 'garnet', name: 'GARNET', country: 'Ghana', href: lp(locale, '/community/members') },
                  { id: 'ngren', name: 'NgREN', country: 'Nigeria', href: lp(locale, '/community/members') },
                  { id: 'riter', name: 'RITER', country: 'Côte d’Ivoire', href: lp(locale, '/community/members') },
                  { id: 'snrer', name: 'SnRER', country: 'Senegal', href: lp(locale, '/community/members') },
                  { id: 'togoren', name: 'TogoREN', country: 'Togo', href: lp(locale, '/community/members') },
                  { id: 'fasoren', name: 'FasoREN', country: 'Burkina Faso', logo: '/members/burkina-faso-research-and-education-network-fasoren.png', href: lp(locale, '/community/members') },
                  { id: 'adn', name: 'ADN Benin', country: 'Benin', logo: '/members/agence-pour-le-developpement-du-numerique.png', href: lp(locale, '/community/members') },
                  { id: 'aau', name: 'AAU', country: 'Regional', logo: '/members/association-of-african-universities-aau.jpg', href: lp(locale, '/community/members') },
                  { id: 'asren', name: 'ASREN', country: 'Partner', logo: '/members/asren.png', href: lp(locale, '/community/members') },
                  { id: 'nigerren', name: 'NigerREN', country: 'Niger', href: lp(locale, '/community/members') },
                  { id: 'maliren', name: 'MaliREN', country: 'Mali', href: lp(locale, '/community/members') },
                  { id: 'slren', name: 'SLREN', country: 'Sierra Leone', href: lp(locale, '/community/members') },
                  { id: 'bern', name: 'BERN', country: 'Benin', href: lp(locale, '/community/members') },
                  { id: 'ric', name: 'RIC', country: 'Cameroon', href: lp(locale, '/community/members') },
                  { id: 'libren', name: 'LibREN', country: 'Liberia', href: lp(locale, '/community/members') },
                  { id: 'gamren', name: 'GamREN', country: 'Gambia', href: lp(locale, '/community/members') },
                  { id: 'guinearen', name: 'GuineaREN', country: 'Guinea', href: lp(locale, '/community/members') },
                  { id: 'cvren', name: 'CVREN', country: 'Cabo Verde', href: lp(locale, '/community/members') },
                  { id: 'tchadren', name: 'TchadREN', country: 'Chad', href: lp(locale, '/community/members') },
                  { id: 'congo-ren', name: 'CongoREN', country: 'Congo', href: lp(locale, '/community/members') },
                  { id: 'gabon-ren', name: 'GabonREN', country: 'Gabon', href: lp(locale, '/community/members') },
                  { id: 'ekiti', name: 'eko-konnect', country: 'Nigeria', href: lp(locale, '/community/members') },
                  { id: 'ac4', name: 'AfricaConnect4', country: 'Regional', href: lp(locale, '/community/members') },
                ]
          }
        />
      </Section>
      <section className="py-14 sm:py-20">
        <Container>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#002642] via-[#00395e] to-[#0072bc] px-6 py-14 text-center text-white shadow-xl sm:px-12 sm:py-20">
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(40rem_22rem_at_85%_10%,rgba(124,196,242,0.28),transparent),radial-gradient(35rem_20rem_at_10%_95%,rgba(0,114,188,0.45),transparent)]" />
            <div className="relative mx-auto max-w-2xl">
              <h2 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">{d.home.connectTitle}</h2>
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
