import Link from 'next/link';
import { apiGet, list } from '@/lib/api';
import { getDict, lp, type Locale } from '@/lib/i18n';
import { buildNav, type NavItem } from '@/lib/nav';
import { SubscribeForm } from './Forms';
import { BRAND_NAMES, SocialLinks, type SocialNetwork } from './SocialIcons';
import { ButtonLink, Container } from './ui';

async function services(locale: Locale): Promise<NavItem[]> {
  try { return (await list('pages', locale, { parent: 'services', limit: 30 })).data.map((p) => ({ label: p.title, href: `/${p.path}` })); } catch { return []; }
}
async function social(): Promise<Partial<Record<SocialNetwork, string>>> {
  try { return (await apiGet<{ social?: Partial<Record<SocialNetwork, string>> }>('/settings', ['settings']))?.social ?? {}; } catch { return {}; }
}

export async function Footer({ locale }: { locale: Locale }) {
  const d = getDict(locale);
  const [svc, links] = await Promise.all([services(locale), social()]);
  const nav = buildNav(d, svc);
  const columns = nav.filter((n) => n.children?.length);
  const quick = nav.filter((n) => !n.children?.length && n.href !== '/contact'); // Programmes, Projects
  const colTitle = 'text-sm font-semibold uppercase tracking-wide text-gold';
  const link = 'text-white/80 transition hover:text-white hover:underline';

  return (
    <footer className="mt-auto bg-navy text-white">
      {/* newsletter */}
      <div className="border-b border-white/15 bg-white/[.04]">
        <Container className="flex flex-col items-start justify-between gap-5 py-10 md:flex-row md:items-center">
          <div><h2 className="text-xl font-bold">{d.home.stayInformed}</h2><p className="mt-1 text-white/80">{d.home.stayInformedText}</p></div>
          <SubscribeForm d={d} locale={locale} dark />
        </Container>
      </div>

      {/* brand + links */}
      <Container className="grid gap-12 py-14 lg:grid-cols-[minmax(0,21rem)_minmax(0,1fr)] lg:gap-14">
        <div>
          <Link href={lp(locale)} aria-label="WACREN – home" className="inline-block rounded-xl bg-white p-2.5 shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/wacren-logo.png" alt="" width={85} height={60} className="h-14 w-auto" />
          </Link>
          <p className="mt-5 font-semibold leading-snug">{d.footer.tagline}</p>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/70">{d.home.heroText}</p>
          {Object.values(links).some(Boolean) && (
            <div className="mt-7">
              <h2 className={colTitle}>{d.nav.social}</h2>
              <div className="mt-3"><SocialLinks size="lg" links={links} label={d.nav.social} newTab={d.nav.newTab} names={{ ...BRAND_NAMES, photos: d.nav.photos, video: d.nav.videos }} /></div>
            </div>
          )}
          <div className="mt-7"><ButtonLink href={lp(locale, '/contact')} variant="light">{d.footer.getInTouch}</ButtonLink></div>
        </div>

        <nav aria-label={d.footer.explore} className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3 xl:grid-cols-4">
          {columns.map((n) => (
            <div key={n.href}>
              <h2 className={colTitle}><Link href={lp(locale, n.href)} className="hover:underline">{n.label}</Link></h2>
              <ul className="mt-4 space-y-2.5 text-sm">{n.children!.map((c) => <li key={c.href}><Link href={lp(locale, c.href)} className={link}>{c.label}</Link></li>)}</ul>
            </div>
          ))}
          <div>
            <h2 className={colTitle}>{d.footer.more}</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {quick.map((n) => <li key={n.href}><Link href={lp(locale, n.href)} className={link}>{n.label}</Link></li>)}
              <li><Link href={lp(locale, '/contact')} className={link}>{d.nav.contact}</Link></li>
            </ul>
          </div>
        </nav>
      </Container>

      {/* legal bar */}
      <div className="border-t border-white/15">
        <Container className="flex flex-col items-start justify-between gap-3 py-5 text-sm text-white/70 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} WACREN. {d.footer.rights}</p>
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <li><Link href={lp(locale, '/privacy-policy-2')} className={link}>{d.footer.privacy}</Link></li>
            <li><a href="/sitemap.xml" className={link}>{d.footer.sitemap}</a></li>
            <li><a href={`/${locale}/feed.xml`} className={link}>{d.footer.rss}</a></li>
          </ul>
        </Container>
      </div>
    </footer>
  );
}
