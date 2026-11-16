import Link from 'next/link';
import { getDict, lp, type Locale } from '@/lib/i18n';
import { buildNav } from '@/lib/nav';
import { SubscribeForm } from './Forms';
import { Container } from './ui';

export function Footer({ locale }: { locale: Locale }) {
  const d = getDict(locale);
  const nav = buildNav(d, []).filter((n) => n.href !== '/services');
  return (
    <footer className="mt-auto bg-navy text-white">
      <div className="border-b border-white/15">
        <Container className="flex flex-col items-start justify-between gap-5 py-10 md:flex-row md:items-center">
          <div><h2 className="text-xl font-bold">{d.home.stayInformed}</h2><p className="mt-1 text-white/80">{d.home.stayInformedText}</p></div>
          <SubscribeForm d={d} locale={locale} dark />
        </Container>
      </div>
      <Container className="grid gap-10 py-12 md:grid-cols-[1.3fr_2fr]">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <div className="inline-block rounded-lg bg-white p-2"><img src="/wacren-logo.png" alt="WACREN" width={68} height={48} className="h-12 w-auto" /></div>
          <p className="mt-4 max-w-xs text-sm text-white/80">{d.footer.tagline}</p>
        </div>
        <nav aria-label={d.footer.explore} className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-4">
          {nav.filter((n) => n.children).map((n) => (
            <div key={n.href}>
              <h3 className="text-sm font-semibold uppercase tracking-wide text-gold"><Link href={lp(locale, n.href)} className="hover:underline">{n.label}</Link></h3>
              <ul className="mt-3 space-y-2 text-sm">{n.children!.map((c) => <li key={c.href}><Link href={lp(locale, c.href)} className="text-white/80 hover:text-white hover:underline">{c.label}</Link></li>)}</ul>
            </div>
          ))}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-gold">{d.footer.explore}</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {nav.filter((n) => !n.children).map((n) => <li key={n.href}><Link href={lp(locale, n.href)} className="text-white/80 hover:text-white hover:underline">{n.label}</Link></li>)}
              <li><Link href={lp(locale, '/privacy-policy-2')} className="text-white/80 hover:text-white hover:underline">{d.footer.privacy}</Link></li>
            </ul>
          </div>
        </nav>
      </Container>
      <div className="border-t border-white/15"><Container className="py-5 text-sm text-white/70">© {new Date().getFullYear()} WACREN. {d.footer.rights}</Container></div>
    </footer>
  );
}
