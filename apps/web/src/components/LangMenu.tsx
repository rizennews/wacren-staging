'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Check, ChevronDown } from 'lucide-react';
import { Dropdown, DropdownItem } from 'steadymeet-ui';
import { LOCALES, LOCALE_NAMES, type Locale } from '@/lib/i18n';
import { Flag } from './Flag';

/** Language dropdown for the main navigation bar: each option keeps the visitor on the same page in the other language. */
export function LangMenu({ locale, label }: { locale: Locale; label: string }) {
  const path = usePathname();
  const sp = useSearchParams();
  const rest = path.replace(/^\/(en|fr|pt)(?=\/|$)/, '');
  const qs = sp.toString();
  return (
    <Dropdown
      align="end"
      trigger={
        <button type="button" aria-label={`${label}: ${LOCALE_NAMES[locale]}`} className="flex h-10 items-center gap-2 rounded-lg px-2.5 text-sm font-semibold text-navy transition hover:bg-sky data-[state=open]:bg-sky">
          <Flag locale={locale} />
          <span className="hidden uppercase sm:inline">{locale}</span>
          <ChevronDown aria-hidden className="h-3.5 w-3.5 text-muted" />
        </button>
      }
    >
      {LOCALES.map((l) => (
        <DropdownItem key={l} asChild>
          <Link
            href={`/${l}${rest}${qs ? `?${qs}` : ''}`} hrefLang={l} lang={l} aria-current={l === locale ? 'true' : undefined}
            onClick={() => { document.cookie = `wacren_locale=${l}; path=/; max-age=31536000; samesite=lax`; }}
            className="flex w-full items-center gap-3"
          >
            <Flag locale={l} /><span className="flex-1">{LOCALE_NAMES[l]}</span>{l === locale && <Check aria-hidden className="h-4 w-4 text-brand" />}
          </Link>
        </DropdownItem>
      ))}
    </Dropdown>
  );
}
