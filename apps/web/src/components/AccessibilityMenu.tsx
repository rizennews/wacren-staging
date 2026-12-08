'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Minus, Monitor, Moon, Plus, RotateCcw, Sun, Type, Underline } from 'lucide-react';
import { cx } from './ui';

export interface A11yLabels { title: string; open: string; textSize: string; smaller: string; larger: string; underline: string; readable: string; reset: string; mode: string; light: string; dark: string; auto: string; toDark: string; toLight: string }
type Mode = 'system' | 'light' | 'dark';
type State = { size: number; underline: boolean; readable: boolean; mode: Mode };

export const A11Y_KEY = 'wacren-a11y';
const DEFAULT: State = { size: 1, underline: false, readable: false, mode: 'light' };
const SIZES = [87.5, 100, 112.5, 125, 150]; // % of the browser's base font size; every rem-based size scales with it

const isDark = (m: Mode) => m === 'dark' || (m === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);

function apply(s: State) {
  const h = document.documentElement;
  h.classList.toggle('dark', isDark(s.mode));
  h.style.fontSize = s.size === DEFAULT.size ? '' : `${SIZES[s.size]}%`;
  h.classList.toggle('a11y-underline', s.underline);
  h.classList.toggle('a11y-readable', s.readable);
}
function load(): State {
  try {
    const v = JSON.parse(localStorage.getItem(A11Y_KEY) ?? 'null');
    if (v && typeof v === 'object') return { size: Math.min(SIZES.length - 1, Math.max(0, Number(v.size ?? 1) | 0)), underline: !!v.underline, readable: !!v.readable, mode: v.mode === 'dark' || v.mode === 'system' ? v.mode : 'light' };
  } catch { /* unreadable storage: use defaults */ }
  return DEFAULT;
}

/** Inline script (runs before first paint) that re-applies the visitor's saved settings, so the page never flashes at the default size. */
export const A11Y_INIT_SCRIPT = `try{var h=document.documentElement,s=JSON.parse(localStorage.getItem('${A11Y_KEY}')||'null')||{},m=s.mode,z=[87.5,100,112.5,125,150][Math.min(4,Math.max(0,Number(s.size??1)|0))];if(z&&z!==100)h.style.fontSize=z+'%';if(s.underline)h.classList.add('a11y-underline');if(s.readable)h.classList.add('a11y-readable');if(m==='dark'||(m==='system'&&matchMedia('(prefers-color-scheme: dark)').matches))h.classList.add('dark')}catch(e){}`;

export function AccessibilityMenu({ labels }: { labels: A11yLabels }) {
  const [open, setOpen] = useState(false);
  const [s, setS] = useState<State>(DEFAULT);
  const root = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);

  const [mounted, setMounted] = useState(false);
  useEffect(() => { const l = load(); setS(l); apply(l); setMounted(true); }, []); // re-assert after hydration, which can reset <html>'s class
  // while the mode is "auto", follow the device setting live
  useEffect(() => {
    if (s.mode !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const on = () => apply(s);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [s]);
  // only known after mount, so the first client render matches the server HTML
  const dark = mounted && isDark(s.mode);
  const update = useCallback((n: State) => {
    setS(n); apply(n);
    try { localStorage.setItem(A11Y_KEY, JSON.stringify(n)); } catch { /* storage blocked */ }
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus(); } };
    document.addEventListener('mousedown', onDown); document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);

  const row = 'flex w-full items-center gap-2 rounded-lg border border-line px-3 py-2 text-left text-sm font-medium text-navy transition hover:border-brand';
  const toggle = (on: boolean) => cx(row, on && 'border-brand bg-sky');
  return (
    <div ref={root} className="relative flex items-center gap-2">
      <button type="button" onClick={() => update({ ...s, mode: dark ? 'light' : 'dark' })} aria-label={dark ? labels.toLight : labels.toDark} title={dark ? labels.toLight : labels.toDark}
        className="flex h-8 w-8 items-center justify-center rounded-full border border-line bg-ice text-navy transition hover:bg-sky hover:text-brand-text dark:border-white/15 dark:bg-white/10 dark:text-white dark:hover:bg-white/20">
        {dark ? <Sun aria-hidden className="h-4 w-4" /> : <Moon aria-hidden className="h-4 w-4" />}
      </button>
      <button ref={btn} type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="a11y-panel" aria-label={labels.open} title={labels.open}
        className="flex h-8 w-8 items-center justify-center rounded-full bg-navy text-white transition hover:bg-brand dark:bg-brand dark:text-white dark:hover:bg-brand-dark">
        <svg role="presentation" viewBox="0 0 45 45" width="28" height="28" fill="none" preserveAspectRatio="xMidYMid meet" aria-hidden="true" className="h-7 w-7">
          <path fill="currentColor" fillRule="evenodd" d="M22.5 11.25a2.578 2.578 0 1 0 0 5.156 2.578 2.578 0 0 0 0-5.156Zm-6.586 6.4a1.406 1.406 0 0 0-.89 2.669l6.07 2.023v3.248l-4.451 6.677a1.406 1.406 0 1 0 2.34 1.56L22.5 28.55l3.518 5.276a1.406 1.406 0 1 0 2.34-1.56l-4.451-6.677v-3.248l6.07-2.023a1.406 1.406 0 0 0-.89-2.669L22.5 19.846l-6.586-2.196Z" clipRule="evenodd" />
        </svg>
      </button>
      {open && (
        <div id="a11y-panel" role="group" aria-label={labels.title} className="absolute right-0 top-full z-[70] mt-1 w-64 space-y-3 rounded-xl border border-line bg-white p-4 text-ink shadow-xl">
          <p className="text-sm font-bold text-navy">{labels.title}</p>
          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted">{labels.mode}</p>
            <div className="flex gap-2">
              {([['light', labels.light, Sun], ['dark', labels.dark, Moon], ['system', labels.auto, Monitor]] as const).map(([m, label, Icon]) => (
                <button key={m} type="button" aria-pressed={s.mode === m} onClick={() => update({ ...s, mode: m })} className={cx(row, 'flex-col !gap-1 !px-1 !py-2 text-xs', s.mode === m && 'border-brand bg-sky')}><Icon aria-hidden className="h-4 w-4" />{label}</button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted"><Type aria-hidden className="h-3.5 w-3.5" />{labels.textSize} · <span aria-live="polite">{SIZES[s.size]}%</span></p>
            <div className="flex gap-2">
              <button type="button" className={cx(row, 'justify-center disabled:opacity-40')} disabled={s.size === 0} onClick={() => update({ ...s, size: s.size - 1 })} aria-label={labels.smaller}><Minus aria-hidden className="h-4 w-4" />A</button>
              <button type="button" className={cx(row, 'justify-center text-base disabled:opacity-40')} disabled={s.size === SIZES.length - 1} onClick={() => update({ ...s, size: s.size + 1 })} aria-label={labels.larger}><Plus aria-hidden className="h-4 w-4" />A</button>
            </div>
          </div>
          <button type="button" className={toggle(s.underline)} aria-pressed={s.underline} onClick={() => update({ ...s, underline: !s.underline })}><Underline aria-hidden className="h-4 w-4" />{labels.underline}</button>
          <button type="button" className={toggle(s.readable)} aria-pressed={s.readable} onClick={() => update({ ...s, readable: !s.readable })}><Type aria-hidden className="h-4 w-4" />{labels.readable}</button>
          <button type="button" className={row} onClick={() => update(DEFAULT)}><RotateCcw aria-hidden className="h-4 w-4" />{labels.reset}</button>
        </div>
      )}
    </div>
  );
}
