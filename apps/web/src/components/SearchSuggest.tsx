'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { lp, type Locale } from '@/lib/i18n';
import { cx } from './ui';

export type Suggestion = { title: string; type: string; href: string };
export interface SuggestLabels { empty: string; resultsFor: string; types: Record<string, string> }

/** Type-ahead matches for a query: after two characters and a short pause; earlier requests are cancelled. `null` = nothing to show yet. */
export function useSuggest(q: string, locale: Locale, types?: string): Suggestion[] | null {
  const [sugg, setSugg] = useState<Suggestion[] | null>(null);
  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) { setSugg(null); return; }
    const ctl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const r = await fetch(`/api/suggest?q=${encodeURIComponent(term)}&locale=${locale}${types ? `&types=${types}` : ''}`, { signal: ctl.signal });
        setSugg(r.ok ? ((await r.json()) as { results: Suggestion[] }).results : []);
      } catch { /* aborted or offline: keep what is shown */ }
    }, 100);
    return () => { clearTimeout(t); ctl.abort(); };
  }, [q, locale, types]);
  return sugg;
}

/** Bold the typed term inside a suggestion title. */
export function Highlight({ text, term }: { text: string; term: string }) {
  const i = term ? text.toLowerCase().indexOf(term.toLowerCase()) : -1;
  if (i < 0) return <>{text}</>;
  return <>{text.slice(0, i)}<mark className="rounded bg-transparent font-bold text-brand-text">{text.slice(i, i + term.length)}</mark>{text.slice(i + term.length)}</>;
}

const SHARED_INPUT = 'w-full rounded-xl border border-line bg-white py-2.5 pl-10 pr-12 text-sm text-ink transition focus:border-line focus:ring-0 !outline-none focus:!outline-none focus-visible:!outline-none dark:border-white/15 dark:bg-white/5';
const SHARED_ICON = 'absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4';
const VARIANT = {
  page: { form: 'mb-8 flex items-center', input: SHARED_INPUT, icon: SHARED_ICON },
  inline: { form: 'mb-8 flex max-w-xl items-center', input: SHARED_INPUT, icon: SHARED_ICON },
  menu: { form: 'mb-5 flex items-center', input: SHARED_INPUT, icon: SHARED_ICON },
} as const;

/** Search form with a type-ahead dropdown under the input (used on the news page, search page and mobile menu). */
export function SearchField({ locale, action, labels, label, placeholder, buttonLabel, variant, types, defaultValue = '', autoFocus }: {
  locale: Locale; action: string; labels: SuggestLabels; label: string; placeholder: string; buttonLabel: string; variant: keyof typeof VARIANT; types?: string; defaultValue?: string; autoFocus?: boolean;
}) {
  const v = VARIANT[variant];
  const router = useRouter();
  const id = useId();
  const [q, setQ] = useState(defaultValue);
  const [focused, setFocused] = useState(false);
  const [active, setActive] = useState(-1);
  const box = useRef<HTMLDivElement>(null);
  const sugg = useSuggest(q, locale, types);
  const open = focused && sugg !== null && q.trim().length >= 2;
  useEffect(() => setActive(-1), [q]);

  return (
    <form role="search" action={action} method="get" className={v.form} onSubmit={(e) => { if (active >= 0 && sugg?.[active]) { e.preventDefault(); setFocused(false); router.push(sugg[active].href); } }}>
      <div ref={box} className="relative min-w-0 flex-1" onBlur={(e) => { if (!box.current?.contains(e.relatedTarget as Node)) setFocused(false); }}>
        <label className="relative block"><span className="sr-only">{label}</span>
          <input name="q" type="search" value={q} onChange={(e) => { setQ(e.target.value); setFocused(true); }} onFocus={() => setFocused(true)} onClick={() => setFocused(true)} autoFocus={autoFocus} autoComplete="off" enterKeyHint="search"
            placeholder={placeholder} minLength={variant === 'menu' ? 2 : undefined} required={variant === 'menu'}
            role="combobox" aria-expanded={open && !!sugg?.length} aria-controls={`${id}-list`} aria-autocomplete="list" aria-activedescendant={open && active >= 0 ? `${id}-${active}` : undefined}
            onKeyDown={(e) => {
              const n = open ? sugg?.length ?? 0 : 0;
              if (e.key === 'ArrowDown' && n) { e.preventDefault(); setActive((a) => (a + 1) % n); }
              else if (e.key === 'ArrowUp' && n) { e.preventDefault(); setActive((a) => (a <= 0 ? n - 1 : a - 1)); }
              else if (e.key === 'Escape' && open) { e.preventDefault(); e.stopPropagation(); setFocused(false); }
            }}
            className={v.input} />
          <Search aria-hidden className={cx('pointer-events-none text-muted', v.icon)} />
          <button type="submit" aria-label={buttonLabel} className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md border border-line bg-ice px-2 py-0.5 font-mono text-[11px] font-medium text-muted transition hover:bg-sky hover:text-navy dark:border-white/15 dark:bg-white/10">↵</button>
        </label>
        {open && (
          <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-2xl bg-white p-2 text-left shadow-2xl ring-1 ring-black/5">
            {sugg!.length === 0 ? <p className="px-3 py-3 text-sm text-muted">{labels.empty}</p> : <>
              <ul id={`${id}-list`} role="listbox" aria-label={label} className="max-h-[50vh] overflow-y-auto">
                {sugg!.map((r, i) => (
                  <li key={r.href} id={`${id}-${i}`} role="option" aria-selected={i === active}>
                    <Link href={r.href} tabIndex={-1} onMouseEnter={() => setActive(i)} onClick={() => setFocused(false)}
                      className={cx('flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 transition', i === active ? 'bg-sky' : 'hover:bg-sky')}>
                      <span className="min-w-0 truncate text-[.9375rem] font-medium text-navy"><Highlight text={r.title} term={q.trim()} /></span>
                      <span className="shrink-0 rounded-full bg-sky px-2.5 py-0.5 text-xs font-semibold text-brand-text">{labels.types[r.type] ?? r.type}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href={`${lp(locale, '/search')}?q=${encodeURIComponent(q.trim())}`} onClick={() => setFocused(false)} className="mt-1 flex min-h-11 items-center px-3 text-sm font-semibold text-brand-text hover:underline">{labels.resultsFor} “{q.trim()}” →</Link>
            </>}
          </div>
        )}
      </div>
    </form>
  );
}
