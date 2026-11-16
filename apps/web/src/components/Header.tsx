import Link from 'next/link';
import { Suspense } from 'react';
import { Search } from 'lucide-react';
import { list } from '@/lib/api';
import { getDict, lp, type Locale } from '@/lib/i18n';
import { buildNav, type NavItem } from '@/lib/nav';
import { LangMenu } from './LangMenu';
import { SiteNav } from './SiteNav';
import { Container } from './ui';

async function serviceLinks(locale: Locale): Promise<NavItem[]> {
  try {
    const r = await list('pages', locale, { parent: 'services', limit: 30 });
    return r.data.map((p) => ({ label: p.title, href: `/${p.path}` }));
  } catch { return []; }
}

export async function Header({ locale }: { locale: Locale }) {
  const d = getDict(locale);
  const nav = buildNav(d, await serviceLinks(locale));
  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm [--header-h:4.1rem]">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-[60] focus:rounded focus:bg-white focus:px-3 focus:py-2">{d.nav.skip}</a>
      <Container className="flex items-center justify-between gap-4 py-2">
        <Link href={lp(locale)} className="flex shrink-0 items-center gap-3" aria-label="WACREN">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/wacren-logo.png" alt="" width={68} height={48} className="h-12 w-auto" />
          <span className="hidden text-sm font-semibold leading-tight text-navy 2xl:block">West and Central African<br />Research and Education Network</span>
        </Link>
        <div className="ml-auto flex items-center gap-1">
          <SiteNav nav={nav} locale={locale} labels={{ menu: d.nav.menu, close: d.nav.close, search: d.nav.search, placeholder: d.common.searchPlaceholder }}
            actions={<>
              <Link href={lp(locale, '/search')} aria-label={d.nav.search} title={d.nav.search} className="flex h-10 w-10 items-center justify-center rounded-lg text-navy transition hover:bg-sky"><Search className="h-5 w-5" /></Link>
              <Suspense fallback={<span className="h-10 w-16" />}><LangMenu locale={locale} label={d.common.language} /></Suspense>
            </>} />
        </div>
      </Container>
    </header>
  );
}
