'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { motion, useInView } from 'framer-motion';
import { Container } from './ui';

export interface QuickPathItem {
  href: string;
  title: string;
  text: string;
  icon: 'network' | 'users' | 'book';
}

export interface StatItem {
  value: number;
  suffix: string;
  label: string;
}

function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(value);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const duration = 1100;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(eased * value));
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, value]);

  return <span ref={ref}>{display}</span>;
}

export function QuickPathsAndStats({
  paths,
  stats,
  quickLabel,
  impactLabel,
}: {
  paths: QuickPathItem[];
  stats: StatItem[];
  quickLabel: string;
  impactLabel: string;
}) {
  return (
    <section className="relative z-10 -mt-1 bg-[var(--steadymeet-canvas)] py-16 sm:py-24">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:items-start lg:gap-16">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            <h2 className="text-balance text-3xl font-bold leading-[1.12] tracking-tight text-navy sm:text-4xl lg:text-[2.65rem]">
              Building West &amp; Central Africa&apos;s research and education backbone.
            </h2>
            <p className="mt-5 max-w-md text-base leading-relaxed text-muted">
              Connect your institution, collaborate with national networks, and access shared digital infrastructure.
            </p>
          </motion.div>

          <nav aria-label={quickLabel}>
            <ul className="divide-y divide-line border-y border-line">
              {paths.map(({ href, title, text }, idx) => (
                <motion.li
                  key={href}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.65, delay: 0.1 + idx * 0.12, ease: [0.16, 1, 0.3, 1] }}
                >
                  <Link
                    href={href}
                    className="group flex items-start gap-5 py-6 transition hover:bg-sky/35 sm:px-4"
                  >
                    <span className="mt-1 font-mono text-xs font-semibold text-brand-text">0{idx + 1}</span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-lg font-semibold text-navy group-hover:text-brand-text">
                          {title}
                        </span>
                        <ArrowRight aria-hidden className="h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-1 group-hover:text-brand-text" />
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted">{text}</p>
                    </div>
                  </Link>
                </motion.li>
              ))}
            </ul>
          </nav>
        </div>

        {stats.length > 0 && (
          <dl
            aria-label={impactLabel}
            className="mt-16 grid gap-8 border-t border-line pt-12 sm:grid-cols-3 sm:divide-x sm:divide-line"
          >
            {stats.map((s, idx) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.65, delay: idx * 0.12, ease: [0.16, 1, 0.3, 1] }}
                className="text-center sm:px-6"
              >
                <dd className="text-5xl font-bold tracking-tight text-navy tabular-nums sm:text-6xl">
                  <CountUp value={s.value} />
                  <span className="text-brand">{s.suffix}</span>
                </dd>
                <dt className="mt-2 font-mono text-xs font-medium uppercase tracking-widest text-muted">
                  {s.label}
                </dt>
              </motion.div>
            ))}
          </dl>
        )}
      </Container>
    </section>
  );
}
