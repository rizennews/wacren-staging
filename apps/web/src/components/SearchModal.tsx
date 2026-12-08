'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { CornerDownLeft, Search } from 'lucide-react';
import { lp, type Locale } from '@/lib/i18n';
import { cx } from './ui';
import { Highlight, useSuggest } from './SearchSuggest';

export interface SearchLabels { search: string; placeholder: string; hint: string; close: string; quick: string; empty: string; resultsFor: string; types: Record<string, string> }

/** Clay-style command-palette search trigger (`⌘ K` + icon) and modal. */
export function SearchModal({ locale, labels, quick }: { locale: Locale; labels: SearchLabels; quick: { label: string; href: string }[] }) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [q, setQ] = useState('');
  const dlg = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    if (!mounted) return;
    if (!dlg.current?.open) dlg.current?.showModal();
    document.body.style.overflow = 'hidden';
    let r2 = 0;
    const r1 = requestAnimationFrame(() => { r2 = requestAnimationFrame(() => { setVisible(true); input.current?.focus(); }); });
    return () => { cancelAnimationFrame(r1); cancelAnimationFrame(r2); document.body.style.overflow = ''; };
  }, [mounted]);

  const open = useCallback(() => { clearTimeout(timer.current); setMounted(true); }, []);
  const close = useCallback((restoreFocus = true) => {
    setVisible(false);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => { dlg.current?.close(); setMounted(false); if (restoreFocus) opener.current?.focus(); }, 120);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (mounted) close(); else open();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [mounted, open, close]);

  const sugg = useSuggest(q, locale);
  const term = q.trim();
  const quickMatches = term ? quick.filter((l) => l.label.toLowerCase().includes(term.toLowerCase())) : quick;
  useEffect(() => setActive(-1), [q]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const term = q.trim();
    if (!term) { input.current?.focus(); return; }
    if (active >= 0 && sugg?.[active]) { router.push(sugg[active].href); close(false); return; }
    router.push(`${lp(locale, '/search')}?q=${encodeURIComponent(term)}`);
    close(false);
  };

  return (
    <>
      <button ref={opener} type="button" onClick={open} aria-haspopup="dialog" aria-label={labels.search}
        className="flex h-9 items-center gap-1.5 rounded-full px-2.5 text-navy transition hover:bg-sky">
        <span aria-hidden className="hidden sm:inline-flex items-center gap-1">
          <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded border border-line bg-white px-1 font-mono text-[11px] font-medium text-muted shadow-[0_1px_0_rgba(0,0,0,0.05)] dark:border-white/15 dark:bg-white/10 dark:text-white/80">⌘</kbd>
          <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded border border-line bg-white px-1 font-mono text-[11px] font-medium text-muted shadow-[0_1px_0_rgba(0,0,0,0.05)] dark:border-white/15 dark:bg-white/10 dark:text-white/80">K</kbd>
        </span>
        <Search aria-hidden className="h-4 w-4" />
      </button>

      {mounted && (
        <dialog ref={dlg} aria-label={labels.search}
          onCancel={(e) => { e.preventDefault(); close(); }}
          onClick={(e) => { if (e.target === dlg.current) close(); }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
            if (e.key !== 'Tab' || !dlg.current) return;
            const f = [...dlg.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled])')];
            if (!f.length) return;
            const first = f[0], last = f[f.length - 1], act = document.activeElement;
            if (e.shiftKey && act === first) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && act === last) { e.preventDefault(); first.focus(); }
          }}
          className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none border-0 bg-transparent p-0 text-ink backdrop:bg-transparent">
          <div aria-hidden onClick={() => close()} className={cx('absolute inset-0 bg-navy/30 backdrop-blur-md transition-opacity duration-150 motion-reduce:transition-none', visible ? 'opacity-100' : 'opacity-0')} />
          <div data-state={visible ? 'open' : 'closed'}
            className={cx('relative mx-auto mt-[14vh] w-[calc(100%-2rem)] max-w-xl overflow-hidden rounded-2xl border border-line/80 bg-white shadow-2xl transition duration-150 ease-out motion-reduce:transition-none dark:border-white/15 dark:bg-[#12202c]',
              visible ? 'translate-y-0 scale-100 opacity-100' : '-translate-y-4 scale-[.97] opacity-0')}>
            <form onSubmit={submit} role="search" className="flex items-center gap-3 border-b border-line/70 px-4 py-3.5">
              <Search aria-hidden className="h-5 w-5 shrink-0 text-muted" />
              <label className="min-w-0 flex-1">
                <span className="sr-only">{labels.search}</span>
                <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} name="q" type="search" autoComplete="off" enterKeyHint="search" placeholder={labels.placeholder}
                  role="combobox" aria-expanded={!!sugg?.length} aria-controls="search-suggestions" aria-autocomplete="list" aria-activedescendant={active >= 0 ? `sugg-${active}` : undefined}
                  onKeyDown={(e) => {
                    const n = sugg?.length ?? 0;
                    if (e.key === 'ArrowDown' && n) { e.preventDefault(); setActive((a) => (a + 1) % n); }
                    else if (e.key === 'ArrowUp' && n) { e.preventDefault(); setActive((a) => (a <= 0 ? n - 1 : a - 1)); }
                  }}
                  className="w-full border-0 bg-transparent text-base text-ink placeholder:text-muted !outline-none focus:!outline-none focus-visible:!outline-none focus:ring-0" />
              </label>
              <button type="button" onClick={() => close()} aria-label={labels.close} className="rounded-md border border-line bg-ice px-2 py-0.5 font-mono text-[11px] font-medium text-muted transition hover:bg-sky hover:text-navy">ESC</button>
            </form>
            <div aria-live="polite" className="sr-only">{sugg ? (sugg.length ? `${sugg.length}` : labels.empty) : ''}</div>
            <div className="p-2.5">
              {sugg && (
                <>
                  {sugg.length === 0 ? <p className="px-3 py-4 text-sm text-muted">{labels.empty}</p> : (
                    <ul id="search-suggestions" role="listbox" aria-label={labels.search} className="max-h-[42vh] space-y-0.5 overflow-y-auto">
                      {sugg.map((r, i) => (
                        <li key={r.href} id={`sugg-${i}`} role="option" aria-selected={i === active}>
                          <Link href={r.href} tabIndex={-1} onClick={() => close(false)} onMouseEnter={() => setActive(i)}
                            className={cx('flex items-center justify-between gap-4 rounded-xl px-3 py-2.5 transition', i === active ? 'bg-sky' : 'hover:bg-sky')}>
                            <span className="min-w-0 truncate text-sm font-medium text-navy"><Highlight text={r.title} term={q.trim()} /></span>
                            <span className="shrink-0 rounded-full bg-sky px-2.5 py-0.5 text-xs font-semibold text-brand-text">{labels.types[r.type] ?? r.type}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                  {sugg.length > 0 && <Link href={`${lp(locale, '/search')}?q=${encodeURIComponent(q.trim())}`} onClick={() => close(false)} className="mt-1 flex min-h-10 items-center gap-1 rounded-xl px-3 text-sm font-semibold text-brand-text hover:bg-sky">{labels.resultsFor} “{q.trim()}” →</Link>}
                </>
              )}
              {(!sugg || sugg.length === 0) && quickMatches.length > 0 && (
                <div>
                  <h2 className="px-3 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-wider text-muted">{labels.quick}</h2>
                  <ul className="space-y-0.5">
                    {quickMatches.map((l) => (
                      <li key={l.href}>
                        <Link href={l.href} onClick={() => close(false)} className="group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-navy transition hover:bg-sky">
                          <span>{l.label}</span>
                          <CornerDownLeft aria-hidden className="h-3.5 w-3.5 text-muted opacity-0 transition group-hover:opacity-100" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </dialog>
      )}
    </>
  );
}
