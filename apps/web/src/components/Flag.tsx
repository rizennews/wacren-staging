import type { Locale } from '@/lib/i18n';

/** Inline SVG flags (emoji flags do not render on Windows). English uses the UK flag. */
export function Flag({ locale, className = 'h-4 w-6' }: { locale: Locale; className?: string }) {
  const common = { viewBox: '0 0 60 40', className: `${className} shrink-0 rounded-[3px] ring-1 ring-black/15`, 'aria-hidden': true as const, focusable: false as const };
  if (locale === 'fr') return (
    <svg {...common}><rect width="20" height="40" fill="#0055A4" /><rect x="20" width="20" height="40" fill="#fff" /><rect x="40" width="20" height="40" fill="#EF4135" /></svg>
  );
  if (locale === 'pt') return (
    <svg {...common}>
      <rect width="60" height="40" fill="#FF0000" /><rect width="24" height="40" fill="#006600" />
      <circle cx="24" cy="20" r="7.5" fill="none" stroke="#FFCC00" strokeWidth="2" />
      <path d="M20.5 15.5h7v6a3.5 3.5 0 0 1-7 0z" fill="#fff" stroke="#FF0000" strokeWidth="1.2" />
    </svg>
  );
  return (
    <svg {...common}>
      <rect width="60" height="40" fill="#012169" />
      <path d="M0 0 60 40M60 0 0 40" stroke="#fff" strokeWidth="8" />
      <path d="M0 0 60 40M60 0 0 40" stroke="#C8102E" strokeWidth="2.6" />
      <path d="M30 0v40M0 20h60" stroke="#fff" strokeWidth="13" />
      <path d="M30 0v40M0 20h60" stroke="#C8102E" strokeWidth="7.5" />
    </svg>
  );
}
