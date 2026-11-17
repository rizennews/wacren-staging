'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';

export type MemberLogo = { id: string; name: string; href: string; logo: string };

export function MembersCarousel({ items }: { items: MemberLogo[] }) {
  const track = useRef<HTMLUListElement>(null);
  const [paused, setPaused] = useState(false);

  const scrollByPage = useCallback((dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
    if (dir === 1 && atEnd) el.scrollTo({ left: 0, behavior: 'smooth' });
    else if (dir === -1 && el.scrollLeft <= 4) el.scrollTo({ left: el.scrollWidth, behavior: 'smooth' });
    else el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => scrollByPage(1), 3500);
    return () => clearInterval(t);
  }, [paused, scrollByPage]);

  return (
    <div className="relative" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <ul ref={track} className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((m) => (
          <li key={m.id} className="w-[calc((100%-1rem)/2)] shrink-0 snap-start sm:w-[calc((100%-3rem)/4)] lg:w-[calc((100%-5rem)/6)]">
            <Link href={m.href} title={m.name} data-keep-light className="flex aspect-[3/2] items-center justify-center rounded-xl border border-line bg-white p-3 transition hover:border-brand hover:shadow-md">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.logo} alt={m.name} loading="lazy" decoding="async" className="h-full w-full object-contain" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
