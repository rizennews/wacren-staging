'use client';

import { Children, type ReactNode, useCallback, useEffect, useRef, useState } from 'react';

/** Scroll-snap carousel, two cards per slide on wider screens, with dot pagination. */
export function NewsCarousel({ children, label, goTo }: { children: ReactNode; label: string; goTo: string }) {
  const track = useRef<HTMLUListElement>(null);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(0);
  const [paused, setPaused] = useState(false);
  const items = Children.toArray(children);

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const p = Math.max(1, Math.round(el.scrollWidth / el.clientWidth));
    setPages(p);
    setPage(Math.min(p - 1, Math.round(el.scrollLeft / el.clientWidth)));
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [measure, items.length]);

  const go = (i: number) => track.current?.scrollTo({ left: i * track.current.clientWidth, behavior: 'smooth' });

  // auto-advance every 6s, looping back to the first slide; pauses on hover/focus and for reduced motion
  useEffect(() => {
    if (paused || pages < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(() => go((page + 1) % pages), 6000);
    return () => clearTimeout(t);
  }, [paused, pages, page]);

  return (
    <div role="region" aria-roledescription="carousel" aria-label={label} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <ul ref={track} onScroll={measure} className="flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((c, i) => <li key={i} className="w-full shrink-0 snap-start sm:w-[calc((100%-1.25rem)/2)]">{c}</li>)}
      </ul>
      {pages > 1 && (
        <div className="mt-5 flex justify-center gap-2">
          {Array.from({ length: pages }, (_, i) => (
            <button key={i} type="button" onClick={() => go(i)} aria-label={`${goTo} ${i + 1}`} aria-current={i === page ? 'true' : undefined} className="flex h-6 w-6 items-center justify-center">
              <span className={`block h-2.5 rounded-full transition-all ${i === page ? 'w-6 bg-brand' : 'w-2.5 bg-line hover:bg-brand/50'}`} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
