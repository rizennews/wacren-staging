'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Container, cx, extProps } from './ui';

export interface HeroSlideData { id: string; title: string; text?: string | null; imageUrl?: string | null; ctaLabel?: string | null; ctaHref?: string | null }
export interface HeroLabels { label: string; prev: string; next: string; goTo: string; pause: string; play: string }
/** Editable in the admin (Settings → Carousel settings) */
export interface HeroConfig { autoplay: boolean; intervalSeconds: number; transition: 'fade' | 'slide'; height: 'compact' | 'standard' | 'tall'; overlay: 'soft' | 'medium' | 'strong'; showArrows: boolean; showDots: boolean }
export const HERO_DEFAULTS: HeroConfig = { autoplay: true, intervalSeconds: 7, transition: 'fade', height: 'standard', overlay: 'medium', showArrows: true, showDots: true };

const HEIGHT: Record<HeroConfig['height'], string> = {
  compact: 'h-[26rem] sm:h-[28rem] lg:h-[30rem]',
  standard: 'h-[34rem] sm:h-[37rem] lg:h-[40rem]',
  tall: 'h-[38rem] sm:h-[42rem] lg:h-[calc(100svh-4.1rem)] lg:max-h-[54rem] lg:min-h-[40rem]',
};
const OVERLAY: Record<HeroConfig['overlay'], string> = {
  soft: 'from-navy/75 via-navy/40 to-transparent',
  medium: 'from-navy/90 via-navy/65 to-navy/15',
  strong: 'from-navy/95 via-navy/80 to-navy/45',
};

export function HeroCarousel({ slides, labels, config = HERO_DEFAULTS }: { slides: HeroSlideData[]; labels: HeroLabels; config?: HeroConfig }) {
  const n = slides.length;
  const [i, setI] = useState(0);
  const [hover, setHover] = useState(false);
  const [focusIn, setFocusIn] = useState(false);
  const touchX = useRef<number | null>(null);
  const [reduced, setReduced] = useState(false);
  const playing = config.autoplay && !reduced;

  // visitors who prefer reduced motion get a still slideshow (swipe / arrow keys still work)
  useEffect(() => { if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setReduced(true); }, []);

  const go = useCallback((to: number) => setI(((to % n) + n) % n), [n]);

  useEffect(() => {
    if (!playing || hover || focusIn || n < 2) return;
    const t = setTimeout(() => setI((x) => (x + 1) % n), config.intervalSeconds * 1000);
    return () => clearTimeout(t);
  }, [i, playing, hover, focusIn, n, config.intervalSeconds]);

  const slide = config.transition === 'slide';

  return (
    <section
      aria-roledescription="carousel" aria-label={labels.label} data-transition={config.transition}
      className="relative overflow-hidden bg-navy text-white"
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      onFocus={() => setFocusIn(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocusIn(false); }}
      onKeyDown={(e) => { if (e.key === 'ArrowLeft') go(i - 1); else if (e.key === 'ArrowRight') go(i + 1); }}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => { if (touchX.current === null) return; const dx = e.changedTouches[0].clientX - touchX.current; touchX.current = null; if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1)); }}
    >
      <div className={cx('relative', HEIGHT[config.height])} aria-live={playing ? 'off' : 'polite'}>
        {slides.map((s, idx) => {
          const active = idx === i;
          return (
            <div key={s.id} role="group" aria-roledescription="slide" aria-label={`${idx + 1} / ${n}`} data-active={active} inert={!active}
              style={slide ? { transform: `translateX(${(idx - i) * 100}%)` } : undefined}
              className={cx('absolute inset-0 motion-reduce:transition-none', slide ? 'transition-transform duration-700 ease-in-out' : cx('transition-opacity duration-700', active ? 'opacity-100' : 'pointer-events-none opacity-0'))}>
              {s.imageUrl
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={s.imageUrl} alt="" className="absolute inset-0 h-full w-full object-cover" {...(idx === 0 ? { fetchPriority: 'high' as const } : { loading: 'lazy' as const })} decoding="async" />
                : <div aria-hidden className="absolute inset-0 bg-gradient-to-br from-navy to-brand" />}
              <div aria-hidden className={cx('absolute inset-0 bg-gradient-to-r', OVERLAY[config.overlay])} />
              <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-navy/70 to-transparent" />
              <Container className="relative flex h-full flex-col justify-center pb-16 pt-8">
                <h2 className="max-w-3xl text-4xl font-bold leading-[1.1] tracking-tight drop-shadow-sm sm:text-5xl lg:text-6xl">{s.title}</h2>
                {s.text && <p className="mt-5 max-w-2xl text-lg text-white/90 sm:text-xl">{s.text}</p>}
                {s.ctaLabel && s.ctaHref && (
                  <div className="mt-8">
                    <Link href={s.ctaHref} {...extProps(s.ctaHref)} className="inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-navy shadow transition hover:bg-sky">{s.ctaLabel}<ArrowRight className="h-4 w-4" /></Link>
                  </div>
                )}
              </Container>
            </div>
          );
        })}
      </div>
    </section>
  );
}
