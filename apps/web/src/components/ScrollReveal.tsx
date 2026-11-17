'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/**
 * Fades each page section in as it scrolls into view. Server-rendered HTML stays fully visible: only
 * sections that start below the fold are hidden (after hydration), so nothing is lost without JS, and
 * visitors who prefer reduced motion see no animation at all. Styles live in globals.css (.reveal).
 */
const TARGETS = 'main > section:not(:first-child), main > div:not(:first-child)';

export function ScrollReveal() {
  const path = usePathname();
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((entries) => {
      for (const en of entries) if (en.isIntersecting) { en.target.classList.add('reveal-in'); io.unobserve(en.target); }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    const els = Array.from(document.querySelectorAll<HTMLElement>(TARGETS)).filter((el) => el.getBoundingClientRect().top > window.innerHeight * 0.92);
    els.forEach((el) => { el.classList.add('reveal'); io.observe(el); });
    return () => { io.disconnect(); els.forEach((el) => el.classList.remove('reveal', 'reveal-in')); };
  }, [path]);
  return null;
}
