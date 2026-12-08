'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { LOCALES, LOCALE_NAMES, type Locale } from '@/lib/i18n';
import { Flag } from './Flag';
import { cx } from './ui';

/** Language dropdown for the main navigation bar: each option keeps the visitor on the same page in the other language. */
export function LangMenu({ locale, label }: { locale: Locale; label: string }) {
  const path = usePathname();
  const sp = useSearchParams();
  const rest = path.replace(/^\/(en|fr|pt)(?=\/|$)/, '');
  const qs = sp.toString();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => { setOpen(false); }, [path]);

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', onKey); };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="menu" aria-label={`${label}: ${LOCALE_NAMES[locale]}`}
        className={cx('flex h-9 items-center gap-2 rounded-full px-2.5 text-sm font-semibold text-navy transition hover:bg-sky', open && 'bg-sky')}>
        <Flag locale={locale} />
        <span className="hidden uppercase sm:inline">{locale}</span>
        <ChevronDown aria-hidden className={cx('h-3.5 w-3.5 text-muted transition-transform duration-200', open && 'rotate-180')} />
      </button>

      <div role="menu" aria-hidden={!open} inert={!open}
        className={cx('absolute right-0 top-full z-50 mt-2.5 w-44 origin-top-right rounded-2xl border border-line bg-white p-1.5 shadow-xl transition-all duration-200 ease-out dark:border-white/15 dark:bg-[#12202c]',
          open ? 'pointer-events-auto translate-y-0 scale-100 opacity-100' : 'pointer-events-none -translate-y-1.5 scale-[0.98] opacity-0')}>
        {LOCALES.map((l) => (
          <Link key={l} role="menuitem"
            href={`/${l}${rest}${qs ? `?${qs}` : ''}`} hrefLang={l} lang={l} aria-current={l === locale ? 'true' : undefined}
            onClick={() => { document.cookie = `wacren_locale=${l}; path=/; max-age=31536000; samesite=lax`; setOpen(false); }}
            className={cx('flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-ink transition hover:bg-sky hover:text-brand-text', l === locale && 'bg-sky font-semibold text-brand-text')}>
            <Flag locale={l} /><span className="flex-1">{LOCALE_NAMES[l]}</span>{l === locale && <Check aria-hidden className="h-4 w-4 text-brand" />}
          </Link>
        ))}
      </div>
    </div>
  );
}
