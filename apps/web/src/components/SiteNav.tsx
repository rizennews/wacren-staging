'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, Search, X } from 'lucide-react';
import { lp, type Locale } from '@/lib/i18n';
import type { NavItem } from '@/lib/nav';
import { cx } from './ui';
import { SearchField, type SuggestLabels } from './SearchSuggest';

export function SiteNav({ nav, locale, labels, actions }: { nav: NavItem[]; locale: Locale; labels: { menu: string; close: string; search: string; placeholder: string; suggest: SuggestLabels }; actions?: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const desktop = useRef<HTMLElement>(null);
  const toggles = useRef(new Map<string, HTMLButtonElement>());
  useEffect(() => { setOpen(false); setExpanded(null); }, [path]);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1280px)');
    const resize = () => { if (mq.matches) setOpen(false); else setExpanded(null); };
    mq.addEventListener('change', resize);
    return () => mq.removeEventListener('change', resize);
  }, []);
  useEffect(() => {
    if (!open) { dialog.current?.close(); return; }
    const previous = document.body.style.overflow;
    dialog.current?.showModal();
    document.body.style.overflow = 'hidden';
    return () => { dialog.current?.close(); document.body.style.overflow = previous; };
  }, [open]);
  useEffect(() => {
    if (!expanded) return;
    const outside = (e: PointerEvent) => { if (!desktop.current?.contains(e.target as Node)) setExpanded(null); };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [expanded]);
  const close = () => { setOpen(false); opener.current?.focus(); };
  const active = (href: string) => { const full = lp(locale, href); return path === full || path.startsWith(full + '/'); };
  const itemActive = (i: NavItem) => active(i.href) || !!i.children?.some((c) => active(c.href));
  return (
    <>
      <nav ref={desktop} aria-label="Main" className="hidden xl:block" onKeyDown={(e) => {
        if (e.key === 'Escape' && expanded) { e.preventDefault(); toggles.current.get(expanded)?.focus(); setExpanded(null); }
      }}>
        <ul className="flex items-center gap-1">
          {nav.map((item, index) => {
            const hasChildren = !!item.children?.length;
            const shown = expanded === item.href;
            const id = `desktop-nav-${index}`;
            const isContact = item.href === '/contact';
            return <li key={item.href} className={cx('relative flex items-center rounded-full transition', !isContact && (shown ? 'bg-navy text-white' : 'hover:bg-sky'))}
              onPointerEnter={(e) => { if (e.pointerType === 'mouse') setExpanded(hasChildren ? item.href : null); }}
              onPointerLeave={(e) => { if (e.pointerType === 'mouse' && !e.currentTarget.contains(document.activeElement)) setExpanded(null); }}
              onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setExpanded(null); }}>
              <Link href={lp(locale, item.href)} onClick={() => setExpanded(null)} aria-current={path === lp(locale, item.href) ? 'page' : undefined}
                className={cx('block whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium transition',
                  isContact ? 'ml-2 bg-accent px-5 py-2 font-semibold text-white shadow-sm hover:bg-accent-dark'
                    : shown ? 'text-white'
                    : itemActive(item) ? 'bg-sky text-brand-text' : 'text-navy hover:text-brand-text')}>
                {item.label}
              </Link>
              {hasChildren && <>
                <button ref={(el) => { if (el) toggles.current.set(item.href, el); else toggles.current.delete(item.href); }} type="button" aria-label={`${item.label}: ${labels.menu}`} aria-expanded={shown} aria-controls={id} onClick={() => setExpanded(shown ? null : item.href)} className={cx('mr-1 flex h-8 w-6 items-center justify-center rounded-full transition', shown ? 'text-white hover:bg-white/10' : 'text-navy hover:bg-sky')}>
                  <ChevronDown aria-hidden className={cx('h-3.5 w-3.5 transition-transform duration-200', shown && 'rotate-180')} />
                </button>
                <ul id={id} aria-hidden={!shown} inert={!shown} className={cx('absolute top-full z-40 mt-2.5 origin-top rounded-2xl border border-line bg-white p-4 shadow-xl transition-all duration-200 ease-out before:absolute before:-top-3 before:inset-x-0 before:h-3 before:content-[\'\'] dark:border-white/15 dark:bg-[#12202c]', item.children!.length > 4 ? 'grid w-[32rem] grid-cols-2 gap-x-6 gap-y-1' : 'w-64 space-y-0.5', index > 4 ? 'right-0' : 'left-0', shown ? 'pointer-events-auto translate-y-0 scale-100 opacity-100' : 'pointer-events-none -translate-y-1.5 scale-[0.98] opacity-0')}>
                  {item.children!.map((child) => <li key={child.href}><Link href={lp(locale, child.href)} onClick={() => setExpanded(null)} aria-current={active(child.href) ? 'page' : undefined} className={cx('block rounded-lg px-3 py-2 text-sm font-medium text-ink transition hover:bg-sky hover:text-brand-text', active(child.href) && 'bg-sky font-semibold text-brand-text')}>{child.label}</Link></li>)}
                </ul>
              </>}
            </li>;
          })}
        </ul>
      </nav>
      {actions && <div className="flex items-center gap-1">{actions}</div>}
      <button ref={opener} type="button" aria-label={labels.menu} aria-expanded={open} aria-controls="mobile-nav" aria-haspopup="dialog" onClick={() => setOpen(true)} className="flex min-h-10 items-center gap-2 rounded-full px-2.5 text-navy hover:bg-sky sm:px-3 xl:hidden">
        <Menu aria-hidden className="h-5 w-5" /><span className="hidden text-sm font-semibold sm:inline">{labels.menu}</span>
      </button>
      <dialog ref={dialog} id="mobile-nav" aria-label={labels.menu} onCancel={(e) => { e.preventDefault(); close(); }}
        onKeyDown={(e) => {
          if (e.key !== 'Tab') return;
          const nodes = [...e.currentTarget.querySelectorAll<HTMLElement>('a[href], button, input, summary')].filter((el) => el.getClientRects().length > 0);
          const first = nodes[0], last = nodes[nodes.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
        }}
        className="mobile-menu fixed inset-0 m-0 h-[100dvh] max-h-none w-full max-w-none overflow-y-auto border-0 bg-white p-0 text-ink">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-white px-5 py-4"><span className="text-lg font-semibold text-navy">{labels.menu}</span><button type="button" autoFocus onClick={close} aria-label={labels.close} className="flex h-11 w-11 items-center justify-center rounded-lg text-navy hover:bg-sky"><X aria-hidden className="h-6 w-6" /></button></div>
        <nav aria-label={labels.menu} className="px-4 py-5" onClick={(e) => { if ((e.target as HTMLElement).closest('a')) close(); }}>
          <SearchField locale={locale} action={lp(locale, '/search')} variant="menu" label={labels.search} placeholder={labels.placeholder} buttonLabel={labels.search} labels={labels.suggest} />
          <ul className="divide-y divide-line">
            {nav.map((item) => <li key={item.href}>
              {item.children?.length ? <details open={itemActive(item)} className="group">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between rounded-lg px-3 py-3 font-semibold text-navy hover:bg-sky">{item.label}<ChevronDown aria-hidden className="h-4 w-4 transition group-open:rotate-180" /></summary>
                <ul className="mb-4 ml-3 border-l-2 border-line pl-2">
                  {[{ label: item.label, href: item.href }, ...item.children].map((child) => <li key={child.href}><Link href={lp(locale, child.href)} aria-current={path === lp(locale, child.href) ? 'page' : undefined} className={cx('block rounded-lg px-3 py-3 text-sm hover:bg-sky', active(child.href) && 'font-semibold text-brand-text')}>{child.label}</Link></li>)}
                </ul>
              </details> : <Link href={lp(locale, item.href)} aria-current={active(item.href) ? 'page' : undefined} className="block rounded-lg px-3 py-4 font-semibold text-navy hover:bg-sky">{item.label}</Link>}
            </li>)}
          </ul>
        </nav>
      </dialog>
    </>
  );
}
