import Link from 'next/link';
import { Suspense } from 'react';
import { apiGet, list } from '@/lib/api';
import { getDict, lp, type Locale } from '@/lib/i18n';
import { buildNav, type NavItem } from '@/lib/nav';
import { AccessibilityMenu } from './AccessibilityMenu';
import { LangMenu } from './LangMenu';
import { SearchModal } from './SearchModal';
import { SiteNav } from './SiteNav';
import { BRAND_NAMES, SocialLinks, type SocialNetwork } from './SocialIcons';
import { Container } from './ui';

async function serviceLinks(locale: Locale): Promise<NavItem[]> {
  try {
    const r = await list('pages', locale, { parent: 'services', limit: 30 });
    return r.data.map((p) => ({ label: p.title, href: `/${p.path}` }));
  } catch { return []; }
}

/** Social links are edited in the admin (Settings -> Social links); if the settings call fails the icons are simply omitted */
async function socialLinks(): Promise<Partial<Record<SocialNetwork, string>>> {
  try { return (await apiGet<{ social?: Partial<Record<SocialNetwork, string>> }>('/settings', ['settings']))?.social ?? {}; } catch { return {}; }
}

export async function Header({ locale }: { locale: Locale }) {
  const d = getDict(locale);
  const [services, social] = await Promise.all([serviceLinks(locale), socialLinks()]);
  const nav = buildNav(d, services);
  const quick = [
    { label: d.nav.news, href: lp(locale, '/media-centre/news') }, { label: d.nav.events, href: lp(locale, '/media-centre/events') },
    { label: d.nav.resources, href: lp(locale, '/media-centre/resources') }, { label: d.nav.services, href: lp(locale, '/services') },
    { label: d.nav.members, href: lp(locale, '/community/members') }, { label: d.nav.careers, href: lp(locale, '/about-us/careers') },
  ];
  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm [--header-h:6.35rem]">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-[60] focus:rounded focus:bg-white focus:px-3 focus:py-2">{d.nav.skip}</a>
      <div data-topbar className="bg-navy">
        <Container className="flex min-h-9 flex-wrap items-center justify-end gap-1 [&_ul]:flex-wrap [&_ul]:justify-end">
          <SocialLinks links={social} label={d.nav.social} newTab={d.nav.newTab} names={{ ...BRAND_NAMES, photos: d.nav.photos, video: d.nav.videos }} />
          {Object.values(social).some(Boolean) && <span aria-hidden className="mx-1.5 h-4 w-px bg-white/25" />}
          <AccessibilityMenu labels={d.a11y} />
          <SearchModal locale={locale} quick={quick} labels={{ search: d.nav.search, placeholder: d.common.searchPlaceholder, hint: d.search.hint, close: d.nav.close, quick: d.search.quick, empty: d.search.empty, resultsFor: d.search.for, types: d.search.types }} />
        </Container>
      </div>
      <Container className="flex items-center justify-between gap-4 py-2">
        <Link href={lp(locale)} className="flex shrink-0 items-center" aria-label="WACREN – home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/wacren-logo.png" alt="" width={68} height={48} className="h-12 w-auto" />
        </Link>
        <div className="ml-auto flex items-center gap-1">
          <SiteNav nav={nav} locale={locale} labels={{ menu: d.nav.menu, close: d.nav.close, search: d.nav.search, placeholder: d.common.searchPlaceholder, suggest: { empty: d.search.empty, resultsFor: d.search.for, types: d.search.types } }}
            actions={<Suspense fallback={<span className="h-10 w-16" />}><LangMenu locale={locale} label={d.common.language} /></Suspense>} />
        </div>
      </Container>
    </header>
  );
}
