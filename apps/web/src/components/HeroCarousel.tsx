'use client';

import Link from 'next/link';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { motion } from 'framer-motion';
import { Container, cx, extProps } from './ui';

export interface HeroSlideData { id: string; title: string; text?: string | null; imageUrl?: string | null; ctaLabel?: string | null; ctaHref?: string | null }
export interface HeroLabels { label: string; prev: string; next: string; goTo: string; pause: string; play: string; instructions: string }
/** Editable in the admin (Settings → Carousel settings). */
export interface HeroConfig { autoplay: boolean; intervalSeconds: number; transition: 'fade' | 'slide'; height: 'compact' | 'standard' | 'tall'; overlay: 'soft' | 'medium' | 'strong'; showArrows: boolean; showDots: boolean }
export const HERO_DEFAULTS: HeroConfig = { autoplay: true, intervalSeconds: 7, transition: 'slide', height: 'standard', overlay: 'medium', showArrows: true, showDots: true };
const HEIGHT = { compact: 'min-h-[36rem] lg:min-h-[42rem]', standard: 'min-h-[34rem] lg:min-h-[74vh]', tall: 'min-h-[48rem] lg:min-h-[92vh]' };

export function HeroCarousel({ slides, labels, config = HERO_DEFAULTS }: { slides: HeroSlideData[]; labels: HeroLabels; config?: HeroConfig }) {
  const n = slides.length;
  const hintId = useId();
  const region = useRef<HTMLElement>(null);
  const [i, setI] = useState(0);
  const [hover, setHover] = useState(false);
  const [focusIn, setFocusIn] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(true);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef<{ x: number; y: number; pointerId: number } | null>(null);
  const playing = config.autoplay && !reduced && !paused;
  const rotating = playing && !hover && !focusIn && !dragging;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches);
    update(); mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const go = useCallback((to: number) => {
    if (region.current?.querySelector('[data-active=true]')?.contains(document.activeElement)) region.current.focus({ preventScroll: true });
    if (n) setI(((to % n) + n) % n);
  }, [n]);

  useEffect(() => {
    if (!rotating || n < 2) return;
    const t = setTimeout(() => setI((x) => (x + 1) % n), Math.max(3, config.intervalSeconds) * 1000);
    return () => clearTimeout(t);
  }, [i, rotating, n, config.intervalSeconds]);

  const onPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (n < 2 || e.button > 0) return;
    if ((e.target as HTMLElement).closest('a, button')) return;
    dragStart.current = { x: e.clientX, y: e.clientY, pointerId: e.pointerId };
    setDragging(true);
    setDragX(0);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!dragStart.current || e.pointerId !== dragStart.current.pointerId) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    if (Math.abs(dx) > Math.abs(dy)) setDragX(dx);
  };

  const endDrag = (e: React.PointerEvent<HTMLElement>) => {
    if (!dragStart.current || e.pointerId !== dragStart.current.pointerId) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    dragStart.current = null;
    setDragging(false);
    setDragX(0);
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      setPaused(true);
      go(i + (dx < 0 ? 1 : -1));
    }
  };

  const slide = config.transition === 'slide';
  const control = 'flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/30 text-white transition hover:bg-white/15';
  if (!n) return null;

  return (
    <section ref={region} tabIndex={n > 1 ? 0 : undefined} aria-describedby={n > 1 ? hintId : undefined} aria-roledescription="carousel" aria-label={labels.label} data-transition={config.transition} data-overlay={config.overlay}
      className={cx('hero-carousel relative overflow-x-clip bg-navy text-white', n > 1 && 'cursor-grab active:cursor-grabbing select-none touch-pan-y')}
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
      onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={endDrag} onPointerCancel={endDrag}>
      {/* All slides share a grid cell, so long translations determine height without clipping. */}
      <div className={cx('hero-grid grid', HEIGHT[config.height])} aria-live={rotating ? 'off' : 'polite'}>
        {slides.map((s, idx) => {
          const active = idx === i;
          return (
            <div key={s.id} role="group" aria-roledescription="slide" aria-label={`${idx + 1} / ${n}`} aria-hidden={!active || undefined} data-active={active} inert={!active}
              style={slide ? { transform: `translateX(calc(${(idx - i) * 100}% + ${dragX}px))` } : undefined}
              className={cx('hero-slide relative col-start-1 row-start-1 min-w-0 motion-reduce:transition-none', slide ? (dragging ? 'transition-none' : 'transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]') : cx('transition-opacity duration-700', active ? 'opacity-100' : 'pointer-events-none opacity-0'))}>
              {s.imageUrl && <img src={s.imageUrl} alt="" className="hero-photo pointer-events-none" {...(idx === 0 ? { fetchPriority: 'high' as const, loading: 'eager' as const, decoding: 'sync' as const } : { loading: 'lazy' as const, decoding: 'async' as const })} />}
              <div aria-hidden className="hero-shade" />
              <Container className="hero-content flex flex-col items-center justify-center text-center">
                <div className="hero-copy">
                  <motion.h2
                    initial={{ opacity: 0, y: 24 }}
                    animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
                    transition={{ duration: 0.8, delay: active ? 0.22 : 0, ease: [0.16, 1, 0.3, 1] }}
                    className="text-3xl font-bold leading-[1.12] tracking-tight sm:text-5xl lg:text-[4rem] text-balance line-clamp-3 sm:line-clamp-2 drop-shadow-sm"
                  >
                    {s.title}
                  </motion.h2>
                  {s.text && (
                    <motion.p
                      initial={{ opacity: 0, y: 20 }}
                      animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
                      transition={{ duration: 0.75, delay: active ? 0.42 : 0, ease: [0.16, 1, 0.3, 1] }}
                      className="mx-auto mt-5 max-w-3xl text-base leading-relaxed text-white/90 sm:text-xl text-balance line-clamp-3 sm:line-clamp-2"
                    >
                      {s.text}
                    </motion.p>
                  )}
                  {s.ctaLabel && s.ctaHref && (
                    <motion.div
                      initial={{ opacity: 0, y: 16, scale: 0.96 }}
                      animate={active ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 12, scale: 0.96 }}
                      transition={{ duration: 0.75, delay: active ? 0.62 : 0, ease: [0.16, 1, 0.3, 1] }}
                      className="mt-8"
                    >
                      <Link href={s.ctaHref} {...extProps(s.ctaHref)} className="hero-action inline-flex min-h-10 items-center justify-center rounded-full bg-accent px-8 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:bg-accent-dark">
                        {s.ctaLabel}
                      </Link>
                    </motion.div>
                  )}
                </div>
              </Container>
            </div>
          );
        })}
      </div>

      {/* Subtle GÉANT-style curved bottom edge */}
      <svg aria-hidden viewBox="0 0 1440 74" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 -bottom-[2px] z-10 h-10 w-full sm:h-14 lg:h-16 fill-[var(--steadymeet-canvas)]">
        <path d="M0,0 Q720,72 1440,0 L1440,74 L0,74 Z" />
      </svg>

      {n > 1 && <>
        <p id={hintId} className="sr-only">{labels.instructions}</p>
        {config.showArrows !== false && <>
          <button type="button" className="hidden md:flex absolute left-4 md:left-6 top-1/2 z-20 -translate-y-1/2 h-11 w-11 items-center justify-center rounded-full bg-white text-[#00395e] shadow-lg transition hover:scale-105 hover:bg-[#e8f3fb]" aria-label={labels.prev} onClick={() => { setPaused(true); go(i - 1); }}><ArrowLeft aria-hidden className="h-5 w-5" /></button>
          <button type="button" className="hidden md:flex absolute right-4 md:right-6 top-1/2 z-20 -translate-y-1/2 h-11 w-11 items-center justify-center rounded-full bg-white text-[#00395e] shadow-lg transition hover:scale-105 hover:bg-[#e8f3fb]" aria-label={labels.next} onClick={() => { setPaused(true); go(i + 1); }}><ArrowRight aria-hidden className="h-5 w-5" /></button>
        </>}
        {config.showDots !== false && <div className="absolute bottom-10 sm:bottom-12 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2" role="group" aria-label={labels.label}>
          {slides.map((sl, k) => <button key={sl.id} type="button" className="flex h-6 w-6 items-center justify-center rounded-full" aria-label={`${labels.goTo} ${k + 1}`} aria-current={k === i ? 'true' : undefined} onClick={() => { setPaused(true); go(k); }}><span aria-hidden className={k === i ? 'h-2.5 w-6 rounded-full bg-accent transition-all' : 'h-2.5 w-2.5 rounded-full bg-white/55 hover:bg-white/80 transition-all'} /></button>)}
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
