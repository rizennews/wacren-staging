import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { EventCard, FeatureCard, Grid, MemberCard, NewsCard } from '@/components/cards';
import { HeroCarousel, type HeroSlideData } from '@/components/HeroCarousel';
import { ButtonLink, Container, Cover, Section } from '@/components/ui';
import { list } from '@/lib/api';
import { getDict, isLocale, lp, LOCALES, type Locale } from '@/lib/i18n';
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

  const [slideRows, news, upcoming, latestEvents, services, programmes, members] = await Promise.all([
    list('hero-slides', locale, { limit: 10 }),
    list('news', locale, { limit: 6 }),
    list('events', locale, { limit: 4, when: 'upcoming' }),
    list('events', locale, { limit: 4 }),
    list('pages', locale, { parent: 'services', limit: 6 }),
    list('programmes', locale, { limit: 3 }),
    list('members', locale, { kind: 'member', limit: 30 }),
  ]);
  const events = upcoming.data.length ? upcoming : latestEvents;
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
          <HeroCarousel slides={slides} labels={d.hero} />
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

      {services.data.length > 0 && (
        <Section title={d.home.whatWeDo} action={<Link href={lp(locale, '/services')} className="text-sm font-semibold text-brand-text hover:underline">{d.common.viewAll} →</Link>}>
          <Grid>{services.data.slice(0, 6).map((s) => <FeatureCard key={s.id} e={s} href={hrefFor('pages', locale, s)} />)}</Grid>
        </Section>
      )}

      <Section tone="muted" title={d.home.latestNews} action={<Link href={lp(locale, '/media-centre/news')} className="text-sm font-semibold text-brand-text hover:underline">{d.common.viewAll} →</Link>}>
        <Grid>{news.data.map((n) => <NewsCard key={n.id} e={n} locale={locale} />)}</Grid>
      </Section>

      {events.data.length > 0 && (
        <Section title={d.home.latestEvents} action={<Link href={lp(locale, '/media-centre/events')} className="text-sm font-semibold text-brand-text hover:underline">{d.common.viewAll} →</Link>}>
          <div className="grid gap-5 md:grid-cols-2">{events.data.map((e) => <EventCard key={e.id} e={e} locale={locale} />)}</div>
        </Section>
      )}

      {programmes.data.length > 0 && (
        <Section tone="muted" title={d.home.programmes} action={<Link href={lp(locale, '/programmes')} className="text-sm font-semibold text-brand-text hover:underline">{d.common.viewAll} →</Link>}>
          <Grid>{programmes.data.map((p) => <FeatureCard key={p.id} e={p} href={hrefFor('programmes', locale, p)} />)}</Grid>
        </Section>
      )}

      {members.data.length > 0 && (
        <Section title={d.home.members} action={<Link href={lp(locale, '/community/members')} className="text-sm font-semibold text-brand-text hover:underline">{d.common.viewAll} →</Link>}>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
            {members.data.filter((m) => m.logo).slice(0, 12).map((m) => (
              <li key={m.id}><Link href={hrefFor('members', locale, m)} title={m.name} className="flex aspect-[3/2] items-center justify-center rounded-xl border border-line bg-white p-3 transition hover:border-brand hover:shadow-md"><Cover media={m.logo} contain className="!p-0" /></Link></li>
            ))}
          </ul>
        </Section>
      )}
    </>
  );
}
