'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ChevronDown, Menu, Search, X } from 'lucide-react';
import { lp, type Locale } from '@/lib/i18n';
import type { NavItem } from '@/lib/nav';
import { cx } from './ui';

export function SiteNav({ nav, locale, labels, actions }: { nav: NavItem[]; locale: Locale; labels: { menu: string; close: string; search: string; placeholder: string }; actions?: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; return () => { document.body.style.overflow = ''; }; }, [open]);

  const active = (href: string) => { const full = lp(locale, href); return path === full || path.startsWith(full + '/'); };
  const itemActive = (i: NavItem) => active(i.href) || !!i.children?.some((c) => active(c.href));

  return (
    <>
      {/* desktop */}
      <nav aria-label="Main" className="hidden xl:block">
        <ul className="flex items-center gap-0.5">
          {nav.map((i) => (
            <li key={i.href} className="group relative">
              <Link href={lp(locale, i.href)} aria-current={itemActive(i) ? 'true' : undefined}
                className={cx('flex items-center gap-1 rounded-lg px-3 py-2 text-[0.95rem] font-medium text-navy transition hover:bg-sky hover:text-brand-text', itemActive(i) && 'text-brand-text')}>
                {i.label}{i.children && i.children.length > 0 && <ChevronDown aria-hidden className="h-3.5 w-3.5 transition group-hover:rotate-180 group-focus-within:rotate-180" />}
              </Link>
              {i.children && i.children.length > 0 && (
                <ul className="invisible absolute left-0 top-full z-40 min-w-64 translate-y-1 rounded-xl border border-line bg-white p-2 opacity-0 shadow-xl transition group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                  {i.children.map((c) => (
                    <li key={c.href}><Link href={lp(locale, c.href)} aria-current={active(c.href) ? 'page' : undefined} className={cx('block rounded-lg px-3 py-2 text-sm text-ink hover:bg-sky hover:text-brand-text', active(c.href) && 'bg-sky font-semibold text-brand-text')}>{c.label}</Link></li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </nav>

      {actions && <div className="flex items-center gap-1">{actions}</div>}

      {/* mobile */}
      <button type="button" aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen((o) => !o)} className="rounded-lg p-2 text-navy hover:bg-sky xl:hidden">
        {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}<span className="sr-only">{open ? labels.close : labels.menu}</span>
      </button>
      {open && (
        <div id="mobile-nav" className="fixed inset-x-0 bottom-0 top-[var(--header-h,4.5rem)] z-40 overflow-y-auto bg-white p-4 xl:hidden">
          <form action={lp(locale, '/search')} method="get" role="search" className="relative mb-4">
            <input name="q" type="search" placeholder={labels.placeholder} aria-label={labels.search} className="w-full rounded-lg border border-line px-4 py-3 pr-11 text-sm" />
            <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-muted"><Search className="h-5 w-5" /><span className="sr-only">{labels.search}</span></button>
          </form>
          <ul className="space-y-1">
            {nav.map((i) => (
              <li key={i.href}>
                {i.children && i.children.length > 0 ? (
                  <details open={itemActive(i)} className="group rounded-lg">
                    <summary className="flex cursor-pointer list-none items-center justify-between rounded-lg px-3 py-3 font-semibold text-navy hover:bg-sky">{i.label}<ChevronDown aria-hidden className="h-4 w-4 transition group-open:rotate-180" /></summary>
                    <ul className="ml-3 border-l-2 border-sky pl-2">
                      <li><Link href={lp(locale, i.href)} className="block rounded-lg px-3 py-2 text-sm text-muted hover:bg-sky">{i.label}</Link></li>
                      {i.children.map((c) => <li key={c.href}><Link href={lp(locale, c.href)} className={cx('block rounded-lg px-3 py-2 text-sm hover:bg-sky', active(c.href) && 'font-semibold text-brand-text')}>{c.label}</Link></li>)}
                    </ul>
                  </details>
                ) : <Link href={lp(locale, i.href)} className="block rounded-lg px-3 py-3 font-semibold text-navy hover:bg-sky">{i.label}</Link>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
