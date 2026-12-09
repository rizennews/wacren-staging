import Link from 'next/link';
import { Suspense } from 'react';
import { apiGet, list } from '@/lib/api';
import { getDict, lp, type Locale } from '@/lib/i18n';
import { buildNav, type NavItem } from '@/lib/nav';
import { WACREN_PROGRAMMES } from '@/lib/programmesData';
import { WACREN_PROJECTS } from '@/lib/projectsData';
import { WACREN_SERVICES } from '@/lib/servicesData';
import { AccessibilityMenu } from './AccessibilityMenu';
import { LangMenu } from './LangMenu';
import { SearchModal } from './SearchModal';
import { SiteNav } from './SiteNav';
import { BRAND_NAMES, SocialLinks, type SocialNetwork } from './SocialIcons';
import { Container } from './ui';

async function serviceLinks(locale: Locale): Promise<NavItem[]> {
  try {
    const r = await list('pages', locale, { limit: 100 });
    const svcs = r.data.filter((p) => p.path?.startsWith('services/'));
    if (svcs.length) return svcs.map((p) => ({ label: p.title, href: `/${p.path}` }));
  } catch { /* fallback below */ }
  return WACREN_SERVICES.map((s) => ({ label: s.title, href: `/services/${s.slug}` }));
}

async function projectLinks(locale: Locale): Promise<NavItem[]> {
  try {
    const r = await list('projects', locale, { limit: 20 });
    if (r.data.length) return r.data.map((p) => ({ label: p.title, href: `/projects/${p.slug}` }));
  } catch { /* fallback below */ }
  return WACREN_PROJECTS.map((p) => ({ label: p.title, href: `/projects/${p.slug}` }));
}

async function programmeLinks(locale: Locale): Promise<NavItem[]> {
  try {
    const r = await list('programmes', locale, { limit: 20 });
    if (r.data.length) return r.data.map((p) => ({ label: p.title, href: `/programmes/${p.slug}` }));
  } catch { /* fallback below */ }
  return WACREN_PROGRAMMES.map((p) => ({ label: p.title, href: `/programmes/${p.slug}` }));
}

/** Social links are edited in the admin (Settings -> Social links); if the settings call fails the icons are simply omitted */
async function socialLinks(): Promise<Partial<Record<SocialNetwork, string>>> {
  try { return (await apiGet<{ social?: Partial<Record<SocialNetwork, string>> }>('/settings', ['settings']))?.social ?? {}; } catch { return {}; }
}

export async function Header({ locale }: { locale: Locale }) {
  const d = getDict(locale);
  const [services, projects, programmes, social] = await Promise.all([
    serviceLinks(locale),
    projectLinks(locale),
    programmeLinks(locale),
    socialLinks(),
  ]);
  const nav = buildNav(d, services, projects, programmes);
  const quick = [
    { label: d.nav.news, href: lp(locale, '/media-centre/news') }, { label: d.nav.events, href: lp(locale, '/media-centre/events') },
    { label: d.nav.resources, href: lp(locale, '/media-centre/resources') }, { label: d.nav.services, href: lp(locale, '/services') },
    { label: d.nav.members, href: lp(locale, '/community/members') }, { label: d.nav.careers, href: lp(locale, '/about-us/careers') },
  ];
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 sm:px-6 [--header-h:4.75rem]">
      <a href="#main" className="pointer-events-auto sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-[60] focus:rounded focus:bg-white focus:px-3 focus:py-2">{d.nav.skip}</a>
      <div className="pointer-events-auto mx-auto flex max-w-[90rem] items-center justify-between gap-4 rounded-b-2xl border-x border-b border-line/80 bg-white/95 px-4 py-2.5 shadow-md backdrop-blur-md transition-colors sm:px-6 dark:border-white/15 dark:bg-[#0f1d2b]/95">
        <Link href={lp(locale)} className="flex shrink-0 items-center" aria-label="WACREN – home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/wacren-logo.png" alt="" width={68} height={48} className="h-11 sm:h-12 w-auto" />
        </Link>
        <div className="ml-auto flex items-center gap-1.5">
          <SiteNav nav={nav} locale={locale} labels={{ menu: d.nav.menu, close: d.nav.close, search: d.nav.search, placeholder: d.common.searchPlaceholder, suggest: { empty: d.search.empty, resultsFor: d.search.for, types: d.search.types } }}
            actions={<div className="flex items-center gap-1">
              <SearchModal locale={locale} quick={quick} labels={{ search: d.nav.search, placeholder: d.common.searchPlaceholder, hint: d.search.hint, close: d.nav.close, quick: d.search.quick, empty: d.search.empty, resultsFor: d.search.for, types: d.search.types }} />
              <AccessibilityMenu labels={d.a11y} />
              <Suspense fallback={<span className="h-9 w-14" />}><LangMenu locale={locale} label={d.common.language} /></Suspense>
            </div>} />
        </div>
      </div>
    </header>
  );
}
