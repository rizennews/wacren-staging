'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

export type ProjectItem = { id: string; title: string; summary: string; highlights?: string[]; href: string; image?: string | null };

// the API stores one summary paragraph per project: first sentence is the lead, the next ones become highlights
function split(summary: string, custom?: string[]) {
  if (custom?.length) return { lead: summary.replace(/\s+/g, ' ').trim(), highlights: custom.slice(0, 4) };
  const parts = summary.replace(/\s+/g, ' ').trim().match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g)?.map((s) => s.trim()).filter(Boolean) ?? [];
  return { lead: parts[0] ?? '', highlights: parts.slice(1, 4) };
}

export function ProjectsShowcase({ items, readMore }: { items: ProjectItem[]; readMore: string }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  // auto-advance every 6s; pauses on hover/focus, restarts after manual selection, skipped for reduced motion
  useEffect(() => {
    if (paused || items.length < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(() => setActive((a) => (a + 1) % items.length), 6000);
    return () => clearTimeout(t);
  }, [active, paused, items.length]);
  const p = items[active];
  const { lead, highlights } = split(p.summary, p.highlights);

  const onKey = (e: React.KeyboardEvent) => {
    const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (active + d + items.length) % items.length;
    setActive(n);
    document.getElementById(`proj-tab-${items[n].id}`)?.focus();
  };

  return (
    <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
      className="grid overflow-hidden rounded-3xl border border-line bg-white shadow-xl shadow-navy/5 lg:grid-cols-[18rem_1fr]">
      <div role="tablist" aria-orientation="vertical" onKeyDown={onKey}
        className="flex gap-1 overflow-x-auto bg-navy p-3 [scrollbar-width:none] lg:flex-col lg:overflow-visible lg:p-4 [&::-webkit-scrollbar]:hidden">
        {items.map((it, i) => (
          <button key={it.id} id={`proj-tab-${it.id}`} role="tab" type="button" aria-selected={i === active} aria-controls="proj-panel" tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            className={`group flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition lg:w-full ${i === active ? 'bg-white text-navy shadow-md' : 'text-white/75 hover:bg-white/10 hover:text-white'}`}>
            <span className="whitespace-nowrap lg:whitespace-normal">{it.title}</span>
            <ArrowRight aria-hidden className={`ml-auto hidden h-4 w-4 transition lg:block ${i === active ? 'translate-x-0 opacity-100' : '-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-60'}`} />
          </button>
        ))}
      </div>

      <div key={p.id} id="proj-panel" role="tabpanel" aria-labelledby={`proj-tab-${p.id}`} className="grid animate-[projfade_.35s_ease-out] gap-6 p-6 sm:p-8 md:grid-cols-[1fr_16rem] md:items-center">
        <div>
          <h3 className="text-2xl font-bold text-navy sm:text-3xl">{p.title}</h3>
          {lead && <p className="mt-3 text-base leading-relaxed text-muted">{lead}</p>}
          {highlights.length > 0 && (
            <ul className="mt-5 space-y-2.5">
              {highlights.map((h, i) => (
                <li key={i} className="flex gap-2.5 text-sm text-navy"><CheckCircle2 aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-brand" /><span>{h}</span></li>
              ))}
            </ul>
          )}
          <Link href={p.href} className="mt-7 inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:gap-3 hover:bg-navy">
            {readMore}<ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div data-keep-light className="order-first flex aspect-[4/3] items-center justify-center rounded-2xl bg-gradient-to-br from-sky to-white p-6 ring-1 ring-line md:order-none">
          {p.image
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={p.image} alt={p.title} loading="lazy" decoding="async" className="max-h-full max-w-full object-contain" />
            : <span className="text-center text-xl font-bold text-brand/60">{p.title}</span>}
        </div>
      </div>
      <style>{`@keyframes projfade{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}@media (prefers-reduced-motion:reduce){#proj-panel{animation:none!important}}`}</style>
    </div>
  );
}
