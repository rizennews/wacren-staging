'use client';

import { useEffect, useRef, useState } from 'react';

export interface StatData { value: number; suffix: string; label: string }

function Counter({ value, suffix, run }: { value: number; suffix: string; run: boolean }) {
  const [n, setN] = useState(value);
  useEffect(() => {
    if (!run) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(value); return; }
    const start = performance.now(), dur = 1800;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      setN(Math.round(value * (1 - Math.pow(1 - p, 3)))); // ease-out
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, value]);
  // the real number is always in the text for screen readers and no-JS visitors; the animated one is decorative
  return <><span className="sr-only">{value.toLocaleString('en')}{suffix}</span><span aria-hidden>{(run ? n : value).toLocaleString('en')}{suffix}</span></>;
}

/** Row of impact numbers that count up the first time they scroll into view. Edited in the admin: Settings -> Impact numbers. */
export function StatsStrip({ items }: { items: StatData[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const [run, setRun] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) { setRun(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setRun(true); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <ul ref={ref} className="grid grid-cols-2 gap-y-8 sm:grid-cols-[repeat(auto-fit,minmax(10rem,1fr))]">
      {items.map((s, i) => (
        <li key={i} className="text-center">
          <p className="text-4xl font-bold tracking-tight text-brand-text sm:text-5xl"><Counter value={s.value} suffix={s.suffix} run={run} /></p>
          <p className="mt-2 text-sm font-medium text-muted">{s.label}</p>
        </li>
      ))}
    </ul>
  );
}
