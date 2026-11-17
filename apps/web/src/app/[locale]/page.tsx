import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Network, Users, BookOpen } from 'lucide-react';
import { EventCard, FeatureCard, Grid, NewsCard, VideoCard } from '@/components/cards';
import { HERO_DEFAULTS, HeroCarousel, type HeroConfig, type HeroSlideData } from '@/components/HeroCarousel';
import { MembersCarousel } from '@/components/MembersCarousel';
import { ButtonLink, Container, Cover, Section } from '@/components/ui';
import { ServicesShowcase } from '@/components/ServicesShowcase';
import { StatsStrip } from '@/components/StatsStrip';
import { ProjectsShowcase, type ProjectItem } from '@/components/ProjectsShowcase';
import { apiGet, list, textOf } from '@/lib/api';
import { getDict, isLocale, lp, LOCALES, fmtDate, type Locale } from '@/lib/i18n';
import { hrefFor } from '@/lib/routes';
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

  const [slideRows, news, videos, upcoming, latestEvents, services, programmes, projects, members] = await Promise.all([
    list('hero-slides', locale, { limit: 10 }),
    list('news', locale, { limit: 6 }),
    list('videos', locale, { limit: 2 }),
    list('events', locale, { limit: 4, when: 'upcoming' }),
    list('events', locale, { limit: 4 }),
    list('pages', locale, { parent: 'services', limit: 30 }),
    list('programmes', locale, { limit: 3 }),
    list('projects', locale, { limit: 12 }),
    list('members', locale, { kind: 'member', limit: 30 }),
  ]);
  const events = upcoming.data.length ? upcoming : latestEvents;
  const stats = settings?.stats?.enabled ? settings.stats.items.filter((s) => s.label?.en).map((s) => ({ value: s.value, suffix: s.suffix, label: s.label[locale] || s.label.en })) : [];
  // newest phase first: AfricaConnect4, AfricaConnect3, Africa Digital Campus, TANDEM, then the rest
  const PROJECT_ORDER = [/africaconnect\s*4/i, /africaconnect\s*3/i, /digital\s*campus/i, /tandem/i];
  const rank = (t: string) => { const i = PROJECT_ORDER.findIndex((r) => r.test(t)); return i < 0 ? PROJECT_ORDER.length : i; };
  const projectItems: ProjectItem[] = [...projects.data].sort((a, b) => rank(a.title) - rank(b.title))
    .map((p) => ({ id: p.id, title: p.title, summary: textOf(p.summary ?? p.excerpt), highlights: (p.highlights ?? '').split('\n').map((h: string) => h.trim()).filter(Boolean), href: hrefFor('projects', locale, p), image: (p.coverImage ?? p.heroImage)?.url }));
  // slide links are stored language-less ("/services"); external links start with http
  const slides: HeroSlideData[] = slideRows.data.map((s) => ({
    id: s.id, title: s.title, text: s.text, imageUrl: s.image?.url, ctaLabel: s.ctaLabel,
    ctaHref: s.ctaUrl ? (/^https?:\/\//.test(s.ctaUrl) ? s.ctaUrl : lp(locale, s.ctaUrl)) : null,
  }));

  return (
    <>
      {slides.length > 0 ? (
        <>
          <h1 className="sr-only">WACREN – {d.footer.tagline}</h1>
          <HeroCarousel slides={slides} labels={d.hero} config={heroConfig} />
        </>
      ) : (
        <section className="relative overflow-hidden bg-navy text-white">
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60rem_30rem_at_85%_-10%,rgba(0,114,188,.75),transparent),radial-gradient(40rem_25rem_at_0%_110%,rgba(251,184,44,.18),transparent)]" />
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

      <nav aria-label={d.search.quick} className="border-b border-line bg-white">
        <Container><ul className="grid divide-y divide-line md:grid-cols-3 md:divide-x md:divide-y-0">
          {[
            { href: '/services', title: d.home.servicesPath, text: d.home.servicesHint, Icon: Network },
            { href: '/community/members', title: d.home.membersPath, text: d.home.membersHint, Icon: Users },
            { href: '/media-centre/resources', title: d.home.resourcesPath, text: d.home.resourcesHint, Icon: BookOpen },
          ].map(({ href, title, text, Icon }) => <li key={href}><Link href={lp(locale, href)} className="group flex h-full items-start gap-4 rounded-lg px-3 py-6 transition hover:bg-sky md:px-5 md:py-8">
            <Icon aria-hidden className="mt-1 h-6 w-6 shrink-0 text-brand-text" /><div className="flex-1"><span className="flex items-center justify-between gap-2 font-semibold text-navy">{title}<ArrowRight aria-hidden className="h-4 w-4 shrink-0 transition group-hover:translate-x-1" /></span><p className="mt-2 text-sm leading-relaxed text-muted">{text}</p></div>
          </Link></li>)}
        </ul></Container>
      </nav>

      {stats.length > 0 && (
        <section aria-label={d.home.impact} className="border-b border-line bg-[var(--steadymeet-workspace-secondary)] py-9"><Container><StatsStrip items={stats} /></Container></section>
      )}

      {services.data.length > 0 && <ServicesShowcase services={services.data} locale={locale} />}

      {news.data.length > 0 && <Section tone="muted" title={d.home.latestNews} intro={d.home.newsIntro} action={<ButtonLink href={lp(locale, '/media-centre/news')} variant="outline">{d.common.viewAll}<ArrowRight aria-hidden className="h-4 w-4" /></ButtonLink>}>
        <div className="grid gap-8 lg:grid-cols-2">
          <NewsCard e={news.data[0]} locale={locale} />
          <div className="divide-y divide-line">
            {news.data.slice(1, 4).map((n) => <article key={n.id} className="py-5 first:pt-0 last:pb-0"><Link href={hrefFor('news', locale, n)} className="group flex items-start gap-5 rounded-lg">
              <div className="min-w-0 flex-1"><time dateTime={n.publishedAt ?? undefined} className="text-xs font-semibold text-brand-text">{fmtDate(n.publishedAt, locale)}</time><h3 className="mt-2 text-lg font-semibold leading-snug text-navy group-hover:text-brand-text">{n.title}</h3>{n.excerpt && <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">{textOf(n.excerpt)}</p>}</div>
              {n.coverImage && <div className="h-24 w-24 shrink-0 overflow-hidden rounded-lg sm:h-28 sm:w-32"><Cover media={n.coverImage} /></div>}
            </Link></article>)}
          </div>
        </div>
        {videos.data.length > 0 && <div className="mt-10 border-t border-line pt-8"><div className="mb-5 flex items-center justify-between"><h3 className="text-lg font-semibold text-navy">{d.nav.videos}</h3><Link href={lp(locale, '/media-centre/videos')} className="text-sm font-semibold text-brand-text hover:underline">{d.common.viewAll} →</Link></div><div className="grid max-w-3xl gap-6 sm:grid-cols-2">{videos.data.map((v) => <VideoCard key={v.id} e={v} locale={locale} />)}</div></div>}
      </Section>}

      {events.data.length > 0 && (
        <Section title={upcoming.data.length ? d.home.upcomingEvents : d.home.recentEvents} action={<Link href={lp(locale, '/media-centre/events')} className="text-sm font-semibold text-brand-text hover:underline">{d.common.viewAll} →</Link>}>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{events.data.map((e) => <EventCard key={e.id} e={e} locale={locale} />)}</div>
        </Section>
      )}

      {projectItems.length > 0 && (
        <Section title={d.nav.projects} action={<Link href={lp(locale, '/projects')} className="text-sm font-semibold text-brand-text hover:underline">{d.common.viewAll} →</Link>}>
          <ProjectsShowcase readMore={d.common.readMore} items={projectItems} />
        </Section>
      )}

      {programmes.data.length > 0 && (
        <Section tone="muted" title={d.home.programmes} action={<Link href={lp(locale, '/programmes')} className="text-sm font-semibold text-brand-text hover:underline">{d.common.viewAll} →</Link>}>
          <Grid>{programmes.data.map((p) => <FeatureCard key={p.id} e={p} href={hrefFor('programmes', locale, p)} />)}</Grid>
        </Section>
      )}

      {members.data.length > 0 && (
        <Section title={d.home.members} action={<Link href={lp(locale, '/community/members')} className="text-sm font-semibold text-brand-text hover:underline">{d.common.viewAll} →</Link>}>
          <MembersCarousel
            items={members.data.filter((m) => m.logo).map((m) => ({ id: m.id, name: m.name ?? '', href: hrefFor('members', locale, m), logo: m.logo!.url }))} />
        </Section>
      )}
      <section className="bg-sky py-12 sm:py-16"><Container className="flex flex-col items-start justify-between gap-7 md:flex-row md:items-center"><div><h2 className="max-w-2xl text-2xl font-semibold tracking-tight text-navy sm:text-3xl">{d.home.connectTitle}</h2><p className="mt-3 max-w-2xl text-muted">{d.home.connectText}</p></div><ButtonLink href={lp(locale, '/contact')} className="shrink-0">{d.footer.getInTouch}<ArrowRight aria-hidden className="h-4 w-4" /></ButtonLink></Container></section>
    </>
  );
}
