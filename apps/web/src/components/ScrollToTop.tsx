'use client';

import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

/** Floating "back to top" button: appears once the page is scrolled and returns the visitor (and keyboard focus) to the top. */
export function ScrollToTop({ label = 'Back to top' }: { label?: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 500);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const up = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    // The button hides itself near the top. If it still held focus at that moment the browser would abandon the smooth scroll,
    // so hand focus to the document itself: the next Tab then starts from the top of the page (the skip link / first control).
    const body = document.body;
    body.tabIndex = -1;
    body.focus({ preventScroll: true });
    body.addEventListener('blur', () => body.removeAttribute('tabindex'), { once: true });
  };
  return (
    <button type="button" onClick={up} aria-label={label} title={label} hidden={!show}
      className="fixed bottom-5 right-5 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-brand text-white shadow-lg ring-1 ring-black/10 transition hover:-translate-y-0.5 hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 sm:bottom-7 sm:right-7">
      <ArrowUp className="h-5 w-5" />
    </button>
  );
}
