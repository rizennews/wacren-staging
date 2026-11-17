'use client';

import { useEffect, useRef, useState } from 'react';

type Preview = { url: string; title: string; description: string; image: string; siteName: string; favicon: string };
type Shown = { p: Preview; x: number; y: number; above: boolean };
const memo = new Map<string, Preview | null>();

/**
 * Hover (or keyboard focus) on an external link inside article text shows a small card with the page's title, image and
 * description. One listener for the whole page; touch screens are skipped (no hover). If a page has no preview, nothing shows.
 */
export function LinkPreviews() {
  const [shown, setShown] = useState<Shown | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const current = useRef<HTMLAnchorElement | null>(null);
  const overCard = useRef(false);

  useEffect(() => {
    if (!window.matchMedia('(hover: hover)').matches) return;
    const external = (a: HTMLAnchorElement | null) => {
      if (!a || !a.closest('.prose-wacren')) return false;
      try { const u = new URL(a.href); return /^https?:$/.test(u.protocol) && u.host !== location.host; } catch { return false; }
    };
    const hide = () => { clearTimeout(timer.current); timer.current = setTimeout(() => { if (!overCard.current) { setShown(null); current.current = null; } }, 160); };
    const show = (a: HTMLAnchorElement) => {
      clearTimeout(timer.current);
      if (current.current === a) return;
      current.current = a;
      timer.current = setTimeout(async () => {
        let p = memo.get(a.href);
        if (p === undefined) {
          try { const r = await fetch(`/api/link-preview?url=${encodeURIComponent(a.href)}`); p = r.ok ? ((await r.json()) as Preview) : null; } catch { p = null; }
          memo.set(a.href, p);
        }
        if (!p || current.current !== a) return;
        const r = a.getBoundingClientRect(), above = r.bottom + 230 > window.innerHeight && r.top > 240;
        setShown({ p, above, x: Math.min(Math.max(8, r.left), window.innerWidth - 336), y: above ? r.top : r.bottom });
      }, 350);
    };
    const over = (e: Event) => { const a = (e.target as Element | null)?.closest?.('a') as HTMLAnchorElement | null; if (external(a)) show(a!); };
    const out = (e: Event) => { const a = (e.target as Element | null)?.closest?.('a') as HTMLAnchorElement | null; if (external(a)) hide(); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { clearTimeout(timer.current); setShown(null); current.current = null; } };
    const scroll = () => { clearTimeout(timer.current); setShown(null); current.current = null; };
    document.addEventListener('mouseover', over); document.addEventListener('mouseout', out);
    document.addEventListener('focusin', over); document.addEventListener('focusout', out);
    document.addEventListener('keydown', key); window.addEventListener('scroll', scroll, { passive: true });
    return () => {
      clearTimeout(timer.current);
      document.removeEventListener('mouseover', over); document.removeEventListener('mouseout', out);
      document.removeEventListener('focusin', over); document.removeEventListener('focusout', out);
      document.removeEventListener('keydown', key); window.removeEventListener('scroll', scroll);
    };
  }, []);

  if (!shown) return null;
  const { p } = shown;
  return (
    <div role="presentation" onMouseEnter={() => { overCard.current = true; clearTimeout(timer.current); }} onMouseLeave={() => { overCard.current = false; setShown(null); current.current = null; }}
      style={{ left: shown.x, top: shown.y, transform: shown.above ? 'translateY(-100%)' : undefined, paddingTop: shown.above ? 0 : 8, paddingBottom: shown.above ? 8 : 0 }}
      className="fixed z-[80] w-80 animate-[projfade_.2s_ease-out]">
      <a href={p.url} target="_blank" rel="noopener noreferrer" tabIndex={-1} className="block overflow-hidden rounded-xl border border-line bg-white text-left no-underline shadow-2xl">
        {p.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.image} alt="" referrerPolicy="no-referrer" loading="lazy" className="aspect-[1.91/1] w-full bg-sky object-cover" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
        )}
        <span className="block space-y-1 p-3">
          <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
            {p.favicon && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.favicon} alt="" referrerPolicy="no-referrer" width={14} height={14} className="h-3.5 w-3.5 rounded-sm" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            )}
            <span className="truncate">{p.siteName}</span>
          </span>
          <span className="line-clamp-2 block text-sm font-semibold leading-snug text-navy">{p.title}</span>
          {p.description && <span className="line-clamp-3 block text-xs leading-relaxed text-muted">{p.description}</span>}
        </span>
      </a>
    </div>
  );
}
