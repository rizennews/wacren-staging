import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { EventCard, FeatureCard, Grid, MemberCard, NewsCard } from '@/components/cards';
import { HERO_DEFAULTS, HeroCarousel, type HeroConfig, type HeroSlideData } from '@/components/HeroCarousel';
import { MembersCarousel } from '@/components/MembersCarousel';
import { ButtonLink, Container, Cover, Section } from '@/components/ui';
import { StatsStrip } from '@/components/StatsStrip';
import { ProjectsShowcase, type ProjectItem } from '@/components/ProjectsShowcase';
import { apiGet, list, textOf } from '@/lib/api';
import { getDict, isLocale, lp, LOCALES, type Locale } from '@/lib/i18n';
import { embedUrl, hrefFor } from '@/lib/routes';
import { NewsCarousel } from '@/components/NewsCarousel';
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
    list('pages', locale, { parent: 'services', limit: 6 }),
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

      {stats.length > 0 && (
        <section aria-label={d.home.impact} className="border-b border-line bg-white py-10 sm:py-12"><Container><StatsStrip items={stats} /></Container></section>
      )}

      {services.data.length > 0 && (
        <Section title={d.home.whatWeDo} action={<Link href={lp(locale, '/services')} className="text-sm font-semibold text-brand-text hover:underline">{d.common.viewAll} →</Link>}>
          <Grid>{services.data.slice(0, 6).map((s) => <FeatureCard key={s.id} e={s} href={hrefFor('pages', locale, s)} />)}</Grid>
        </Section>
      )}

      <Section tone="muted" title={d.home.latestNews} action={<Link href={lp(locale, '/media-centre/news')} className="text-sm font-semibold text-brand-text hover:underline">{d.common.viewAll} →</Link>}>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_26rem]">
          <NewsCarousel label={d.home.latestNews} goTo={d.hero.goTo}>{news.data.map((n) => <NewsCard key={n.id} e={n} locale={locale} />)}</NewsCarousel>
          {videos.data.length > 0 && (
            <div className="space-y-5">
              {videos.data.map((v) => {
                const embed = embedUrl(v.videoUrl);
                return embed ? (
                  <figure key={v.id}>
                    <div className="aspect-video overflow-hidden rounded-xl bg-navy shadow-md"><iframe src={embed} title={v.title} loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowFullScreen className="h-full w-full" /></div>
                    <figcaption className="mt-2 line-clamp-1 text-sm font-medium text-navy">{v.title}</figcaption>
                  </figure>
                ) : null;
              })}
            </div>
          )}
        </div>
      </Section>

      {events.data.length > 0 && (
        <Section title={d.home.latestEvents} action={<Link href={lp(locale, '/media-centre/events')} className="text-sm font-semibold text-brand-text hover:underline">{d.common.viewAll} →</Link>}>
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
    </>
  );
}
