'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { Container, cx } from './ui';

export interface HeroSlideData { id: string; title: string; text?: string | null; imageUrl?: string | null; ctaLabel?: string | null; ctaHref?: string | null }
export interface HeroLabels { label: string; prev: string; next: string; goTo: string; pause: string; play: string }

const INTERVAL = 7000;

export function HeroCarousel({ slides, labels }: { slides: HeroSlideData[]; labels: HeroLabels }) {
  const n = slides.length;
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hover, setHover] = useState(false);
  const [focusIn, setFocusIn] = useState(false);
  const touchX = useRef<number | null>(null);

  // visitors who prefer reduced motion get a still slideshow they can step through
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) setPlaying(false);
  }, []);

  const go = useCallback((to: number) => setI(((to % n) + n) % n), [n]);

  useEffect(() => {
    if (!playing || hover || focusIn || n < 2) return;
    const t = setTimeout(() => setI((x) => (x + 1) % n), INTERVAL);
    return () => clearTimeout(t);
  }, [i, playing, hover, focusIn, n]);

  return (
    <section
      aria-roledescription="carousel" aria-label={labels.label}
      className="relative overflow-hidden bg-navy text-white"
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      onFocus={() => setFocusIn(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocusIn(false); }}
      onKeyDown={(e) => { if (e.key === 'ArrowLeft') go(i - 1); else if (e.key === 'ArrowRight') go(i + 1); }}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => { if (touchX.current === null) return; const dx = e.changedTouches[0].clientX - touchX.current; touchX.current = null; if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1)); }}
    >
      <div className="relative h-[34rem] sm:h-[37rem] lg:h-[40rem]" aria-live={playing ? 'off' : 'polite'}>
        {slides.map((s, idx) => {
          const active = idx === i;
          return (
            <div key={s.id} role="group" aria-roledescription="slide" aria-label={`${idx + 1} / ${n}`} data-active={active} inert={!active}
              className={cx('absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none', active ? 'opacity-100' : 'pointer-events-none opacity-0')}>
              {s.imageUrl
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={s.imageUrl} alt="" className="absolute inset-0 h-full w-full object-cover" {...(idx === 0 ? { fetchPriority: 'high' as const } : { loading: 'lazy' as const })} decoding="async" />
                : <div aria-hidden className="absolute inset-0 bg-gradient-to-br from-navy to-brand" />}
              <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-navy/90 via-navy/65 to-navy/15" />
              <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-navy/70 to-transparent" />
              <Container className="relative flex h-full flex-col justify-center pb-16 pt-8">
                <h2 className="max-w-3xl text-4xl font-bold leading-[1.1] tracking-tight drop-shadow-sm sm:text-5xl lg:text-6xl">{s.title}</h2>
                {s.text && <p className="mt-5 max-w-2xl text-lg text-white/90 sm:text-xl">{s.text}</p>}
                {s.ctaLabel && s.ctaHref && (
                  <div className="mt-8">
                    <Link href={s.ctaHref} className="inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-navy shadow transition hover:bg-sky">{s.ctaLabel}<ArrowRight className="h-4 w-4" /></Link>
                  </div>
                )}
              </Container>
            </div>
          );
        })}
      </div>

      {n > 1 && (
        <>
          <button type="button" onClick={() => go(i - 1)} aria-label={labels.prev} className="absolute left-2 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur transition hover:bg-black/55 sm:flex lg:left-5"><ChevronLeft className="h-6 w-6" /></button>
          <button type="button" onClick={() => go(i + 1)} aria-label={labels.next} className="absolute right-2 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur transition hover:bg-black/55 sm:flex lg:right-5"><ChevronRight className="h-6 w-6" /></button>
          <div className="absolute inset-x-0 bottom-5">
            <Container className="flex items-center gap-4">
              <ul className="flex items-center gap-2">
                {slides.map((s, idx) => (
                  <li key={s.id}>
                    <button type="button" onClick={() => go(idx)} aria-label={`${labels.goTo} ${idx + 1}`} aria-current={idx === i ? 'true' : undefined}
                      className="group flex h-6 items-center"><span className={cx('block h-1.5 rounded-full transition-all', idx === i ? 'w-9 bg-white' : 'w-5 bg-white/45 group-hover:bg-white/80')} /></button>
                  </li>
                ))}
              </ul>
              <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? labels.pause : labels.play} title={playing ? labels.pause : labels.play}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur transition hover:bg-black/55">
                {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </button>
            </Container>
          </div>
        </>
      )}
    </section>
  );
}
