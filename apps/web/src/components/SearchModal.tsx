'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { lp, type Locale } from '@/lib/i18n';
import { cx } from './ui';

export interface SearchLabels { search: string; placeholder: string; hint: string; close: string; quick: string }

/** "Search" button for the top bar. Opens an animated modal; submitting continues on the search page with the query. */
export function SearchModal({ locale, labels, quick }: { locale: Locale; labels: SearchLabels; quick: { label: string; href: string }[] }) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [q, setQ] = useState('');
  const dlg = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // mount -> showModal() -> next frames: flip `visible` so the CSS transition has a starting state to animate from
  useEffect(() => {
    if (!mounted) return;
    if (!dlg.current?.open) dlg.current?.showModal();
    document.body.style.overflow = 'hidden';
    let r2 = 0;
    const r1 = requestAnimationFrame(() => { r2 = requestAnimationFrame(() => { setVisible(true); input.current?.focus(); }); });
    return () => { cancelAnimationFrame(r1); cancelAnimationFrame(r2); document.body.style.overflow = ''; };
  }, [mounted]);

  const open = () => { clearTimeout(timer.current); setMounted(true); };
  const close = (restoreFocus = true) => {
    setVisible(false);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => { dlg.current?.close(); setMounted(false); if (restoreFocus) opener.current?.focus(); }, 220);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const term = q.trim();
    if (!term) { input.current?.focus(); return; }
    router.push(`${lp(locale, '/search')}?q=${encodeURIComponent(term)}`);
    close(false);
  };

  return (
    <>
      <button ref={opener} type="button" onClick={open} aria-haspopup="dialog"
        className="flex h-8 items-center gap-2 rounded-md px-2.5 text-xs font-semibold text-white/90 transition hover:bg-white/15 hover:text-white">
        <Search aria-hidden className="h-4 w-4" /><span className="hidden sm:inline">{labels.search}</span><span className="sr-only sm:hidden">{labels.search}</span>
      </button>

      {mounted && (
        <dialog ref={dlg} aria-label={labels.search}
          onCancel={(e) => { e.preventDefault(); close(); }}
          onClick={(e) => { if (e.target === dlg.current) close(); }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
            // keep Tab / Shift+Tab cycling inside the modal instead of drifting out to the browser's own controls
            if (e.key !== 'Tab' || !dlg.current) return;
            const f = [...dlg.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled])')];
            if (!f.length) return;
            const first = f[0], last = f[f.length - 1], active = document.activeElement;
            if (e.shiftKey && active === first) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
          }}
          className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none border-0 bg-transparent p-0 text-ink backdrop:bg-transparent">
          <div aria-hidden onClick={() => close()} className={cx('absolute inset-0 bg-navy/60 backdrop-blur-sm transition-opacity duration-200 motion-reduce:transition-none', visible ? 'opacity-100' : 'opacity-0')} />
          <div data-state={visible ? 'open' : 'closed'}
            className={cx('relative mx-auto mt-[9vh] w-[calc(100%-2rem)] max-w-2xl rounded-2xl bg-white p-5 shadow-2xl ring-1 ring-black/5 transition duration-200 ease-out motion-reduce:transition-none sm:p-6',
              visible ? 'translate-y-0 scale-100 opacity-100' : '-translate-y-5 scale-[.97] opacity-0')}>
            <form onSubmit={submit} role="search" className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 sm:flex sm:items-center">
              <label className="relative col-span-2 min-w-0 flex-1 sm:order-none">
                <span className="sr-only">{labels.search}</span>
                <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
                <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} name="q" type="search" autoComplete="off" enterKeyHint="search" placeholder={labels.placeholder}
                  className="h-14 w-full rounded-xl border border-line bg-white pl-12 pr-4 text-lg text-ink outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/15 focus-visible:outline-none" />
              </label>
              <button type="submit" className="h-12 shrink-0 rounded-xl bg-brand px-5 sm:h-14 text-sm font-semibold text-white transition hover:bg-brand-dark">{labels.search}</button>
              <button type="button" onClick={() => close()} aria-label={labels.close} className="flex h-12 w-12 shrink-0 sm:h-14 items-center justify-center rounded-xl text-muted transition hover:bg-sky hover:text-ink"><X className="h-5 w-5" /></button>
            </form>
            <p className="mt-3 text-xs text-muted">{labels.hint}</p>
            {quick.length > 0 && (
              <div className="mt-5 border-t border-line pt-4">
                <h2 className="mb-2 text-xs font-bold uppercase tracking-wide text-brand-text">{labels.quick}</h2>
                <ul className="flex flex-wrap gap-2">
                  {quick.map((l) => <li key={l.href}><Link href={l.href} onClick={() => close(false)} className="inline-block rounded-full border border-line px-3.5 py-1.5 text-sm font-medium text-navy transition hover:border-brand hover:bg-sky">{l.label}</Link></li>)}
                </ul>
              </div>
            )}
          </div>
        </dialog>
      )}
    </>
  );
}
