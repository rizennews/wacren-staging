'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, Search, X } from 'lucide-react';
import { lp, type Locale } from '@/lib/i18n';
import type { NavItem } from '@/lib/nav';
import { cx } from './ui';

export function SiteNav({ nav, locale, labels, actions }: { nav: NavItem[]; locale: Locale; labels: { menu: string; close: string; search: string; placeholder: string }; actions?: React.ReactNode }) {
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
        <ul className="flex items-center gap-0.5">
          {nav.map((item, index) => {
            const hasChildren = !!item.children?.length;
            const shown = expanded === item.href;
            const id = `desktop-nav-${index}`;
            return <li key={item.href} className="relative flex items-center rounded-lg hover:bg-sky"
              onPointerEnter={(e) => { if (e.pointerType === 'mouse') setExpanded(hasChildren ? item.href : null); }}
              onPointerLeave={(e) => { if (e.pointerType === 'mouse' && !e.currentTarget.contains(document.activeElement)) setExpanded(null); }}
              onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setExpanded(null); }}>
              <Link href={lp(locale, item.href)} onClick={() => setExpanded(null)} aria-current={path === lp(locale, item.href) ? 'page' : undefined}
                className={cx('block whitespace-nowrap rounded-lg px-2 py-3 text-sm font-medium text-navy transition hover:text-brand-text', itemActive(item) && 'bg-sky text-brand-text', item.href === '/contact' && 'ml-2 !bg-brand px-4 !text-white hover:!bg-brand-dark')}>
                {item.label}
              </Link>
              {hasChildren && <>
                <button ref={(el) => { if (el) toggles.current.set(item.href, el); else toggles.current.delete(item.href); }} type="button" aria-label={`${item.label}: ${labels.menu}`} aria-expanded={shown} aria-controls={id} onClick={() => setExpanded(shown ? null : item.href)} className="flex h-11 w-6 items-center justify-center rounded-md text-navy hover:bg-sky">
                  <ChevronDown aria-hidden className={cx('h-3.5 w-3.5 transition', shown && 'rotate-180')} />
                </button>
                <ul id={id} hidden={!shown} className={cx('absolute top-full z-40 w-72 rounded-xl border border-line bg-white p-2 shadow-xl', index > 4 ? 'right-0' : 'left-0')}>
                  {item.children!.map((child) => <li key={child.href}><Link href={lp(locale, child.href)} onClick={() => setExpanded(null)} aria-current={active(child.href) ? 'page' : undefined} className={cx('block rounded-lg px-3 py-3 text-sm text-ink hover:bg-sky hover:text-brand-text', active(child.href) && 'bg-sky font-semibold text-brand-text')}>{child.label}</Link></li>)}
                </ul>
              </>}
            </li>;
          })}
        </ul>
      </nav>
      {actions && <div className="flex items-center gap-1">{actions}</div>}
      <button ref={opener} type="button" aria-expanded={open} aria-controls="mobile-nav" aria-haspopup="dialog" onClick={() => setOpen(true)} className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-navy hover:bg-sky xl:hidden">
        <Menu aria-hidden className="h-5 w-5" /><span className="text-sm font-semibold">{labels.menu}</span>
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
          <form role="search" action={lp(locale, '/search')} className="mb-5 flex gap-2">
            <label className="min-w-0 flex-1"><span className="sr-only">{labels.search}</span><input name="q" type="search" placeholder={labels.placeholder} required minLength={2} className="h-12 w-full rounded-lg border border-line bg-white px-4 text-ink" /></label><button type="submit" aria-label={labels.search} className="flex h-12 w-12 items-center justify-center rounded-lg bg-brand text-white"><Search aria-hidden className="h-5 w-5" /></button>
          </form>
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
