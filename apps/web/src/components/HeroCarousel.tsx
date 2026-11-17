'use client';

import Link from 'next/link';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { Container, cx, extProps } from './ui';

export interface HeroSlideData { id: string; title: string; text?: string | null; imageUrl?: string | null; ctaLabel?: string | null; ctaHref?: string | null }
export interface HeroLabels { label: string; prev: string; next: string; goTo: string; pause: string; play: string; instructions: string }
/** Editable in the admin (Settings → Carousel settings). */
export interface HeroConfig { autoplay: boolean; intervalSeconds: number; transition: 'fade' | 'slide'; height: 'compact' | 'standard' | 'tall'; overlay: 'soft' | 'medium' | 'strong'; showArrows: boolean; showDots: boolean }
export const HERO_DEFAULTS: HeroConfig = { autoplay: true, intervalSeconds: 7, transition: 'fade', height: 'standard', overlay: 'medium', showArrows: false, showDots: false };
const HEIGHT = { compact: 'min-h-[24rem]', standard: 'min-h-[29rem] lg:min-h-[31rem]', tall: 'min-h-[36rem] lg:min-h-[38rem]' };

export function HeroCarousel({ slides, labels, config = HERO_DEFAULTS }: { slides: HeroSlideData[]; labels: HeroLabels; config?: HeroConfig }) {
  const n = slides.length;
  const hintId = useId();
  const region = useRef<HTMLElement>(null);
  const [i, setI] = useState(0);
  const [hover, setHover] = useState(false);
  const [focusIn, setFocusIn] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(true);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const playing = config.autoplay && !reduced && !paused;
  const rotating = playing && !hover && !focusIn;
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches);
    update(); mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  const go = useCallback((to: number) => {
    // Move focus off a link before its slide becomes inert.
    if (region.current?.querySelector('[data-active=true]')?.contains(document.activeElement)) region.current.focus({ preventScroll: true });
    if (n) setI(((to % n) + n) % n);
  }, [n]);
  useEffect(() => {
    if (!rotating || n < 2) return;
    const t = setTimeout(() => setI((x) => (x + 1) % n), Math.max(3, config.intervalSeconds) * 1000);
    return () => clearTimeout(t);
  }, [i, rotating, n, config.intervalSeconds]);
  const slide = config.transition === 'slide';
  const control = 'flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/30 text-white transition hover:bg-white/15';
  if (!n) return null;
  return (
    <section ref={region} tabIndex={n > 1 ? 0 : undefined} aria-describedby={n > 1 ? hintId : undefined} aria-roledescription="carousel" aria-label={labels.label} data-transition={config.transition} data-overlay={config.overlay}
      className="hero-carousel relative overflow-hidden bg-navy text-white"
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      onFocus={() => setFocusIn(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocusIn(false); }}
      onKeyDown={(e) => {
        if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
          e.preventDefault(); setPaused(true);
          go(e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : i + (e.key === 'ArrowLeft' ? -1 : 1));
        } else if (e.key === ' ' && e.target === e.currentTarget && config.autoplay && !reduced) {
          e.preventDefault(); setPaused((p) => !p);
        }
      }}
      onTouchStart={(e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
      onTouchEnd={(e) => { if (!touch.current) return; const dx = e.changedTouches[0].clientX - touch.current.x; const dy = e.changedTouches[0].clientY - touch.current.y; touch.current = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { setPaused(true); go(i + (dx < 0 ? 1 : -1)); } }}>
      {/* All slides share a grid cell, so long translations determine height without clipping. */}
      <div className={cx('grid', HEIGHT[config.height])} aria-live={rotating ? 'off' : 'polite'}>
        {slides.map((s, idx) => {
          const active = idx === i;
          return (
            <div key={s.id} role="group" aria-roledescription="slide" aria-label={`${idx + 1} / ${n}`} aria-hidden={!active || undefined} data-active={active} inert={!active}
              style={slide ? { transform: `translateX(${(idx - i) * 100}%)` } : undefined}
              className={cx('hero-slide relative col-start-1 row-start-1 min-w-0 motion-reduce:transition-none', slide ? 'transition-transform duration-700 ease-in-out' : cx('transition-opacity duration-700', active ? 'opacity-100' : 'pointer-events-none opacity-0'))}>
              {s.imageUrl && <img src={s.imageUrl} alt="" className="hero-photo" {...(idx === 0 ? { fetchPriority: 'high' as const } : { loading: 'lazy' as const })} decoding="async" />}
              <div aria-hidden className="hero-shade" />
              <Container className="hero-content flex flex-col justify-center">
                <div className="hero-copy">
                  <h2 className="text-3xl font-semibold leading-[1.14] tracking-tight sm:text-4xl lg:text-[3.25rem]">{s.title}</h2>
                  {s.text && <p className="mt-5 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">{s.text}</p>}
                  {s.ctaLabel && s.ctaHref && <div className="mt-7"><Link href={s.ctaHref} {...extProps(s.ctaHref)} className="hero-action inline-flex min-h-12 items-center gap-4 rounded-lg px-6 py-3 text-sm font-semibold transition">{s.ctaLabel}<ArrowRight aria-hidden className="h-4 w-4" /></Link></div>}
                </div>
              </Container>
            </div>
          );
        })}
      </div>
      {n > 1 && <>
        <p id={hintId} className="sr-only">{labels.instructions}</p>
        {config.showArrows && n > 1 && <>
          <button type="button" className="hero-arrow hero-arrow-prev" aria-label={labels.prev} onClick={() => { setPaused(true); go(i - 1); }}><ChevronLeft aria-hidden className="h-6 w-6" /></button>
          <button type="button" className="hero-arrow hero-arrow-next" aria-label={labels.next} onClick={() => { setPaused(true); go(i + 1); }}><ChevronRight aria-hidden className="h-6 w-6" /></button>
        </>}
        {config.showDots && n > 1 && <div className="hero-dots" role="group" aria-label={labels.label}>
          {slides.map((sl, k) => <button key={sl.id} type="button" aria-label={`${labels.goTo} ${k + 1}`} aria-current={k === i ? 'true' : undefined} onClick={() => { setPaused(true); go(k); }}><span aria-hidden /></button>)}
        </div>}
        <div className="hero-keyboard-controls">
          <button type="button" className={control} aria-label={labels.prev} onClick={() => { setPaused(true); go(i - 1); }}><ChevronLeft aria-hidden className="h-5 w-5" /></button>
          <button type="button" className={control} aria-label={labels.next} onClick={() => { setPaused(true); go(i + 1); }}><ChevronRight aria-hidden className="h-5 w-5" /></button>
          {config.autoplay && !reduced && <button type="button" className={control} aria-label={paused ? labels.play : labels.pause} onClick={() => setPaused((p) => !p)}>{paused ? <Play aria-hidden className="h-4 w-4" /> : <Pause aria-hidden className="h-4 w-4" />}</button>}
        </div>
      </>}
    </section>
  );
}
