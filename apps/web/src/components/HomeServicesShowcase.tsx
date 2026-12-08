'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Container, cx } from './ui';

export interface HomeServiceItem {
  id: string;
  tag: string;
  title: string;
  headline: string;
  description: string;
  href: string;
  image: string;
  highlights: string[];
}

export function HomeServicesShowcase({
  items,
  sectionTag,
  sectionTitle,
  exploreLabel,
  exploreHref,
  learnMoreLabel,
}: {
  items: HomeServiceItem[];
  sectionTag: string;
  sectionTitle: string;
  exploreLabel: string;
  exploreHref: string;
  learnMoreLabel: string;
}) {
  const [activeId, setActiveId] = useState(items[0]?.id ?? '');
  const refs = useRef<Map<string, HTMLElement>>(new Map());

  useEffect(() => {
    const els = [...refs.current.values()];
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          if (en.isIntersecting) {
            const id = en.target.getAttribute('data-service-id');
            if (id) setActiveId(id);
          }
        }
      },
      { rootMargin: '-35% 0px -45% 0px', threshold: 0.05 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);

  const scrollTo = (id: string) => {
    setActiveId(id);
    refs.current.get(id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  if (!items.length) return null;

  return (
    <section className="border-t border-line bg-ice/50 py-16 sm:py-24 dark:bg-white/[0.02]">
      <Container>
        <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <h2 className="text-3xl font-bold leading-[1.12] tracking-tight text-navy sm:text-4xl lg:text-[2.65rem] lg:whitespace-nowrap">
              {sectionTitle}
            </h2>
          </div>
          <Link
            href={exploreHref}
            className="inline-flex min-h-11 shrink-0 items-center gap-2 self-start text-sm font-semibold text-brand-text transition hover:text-navy hover:underline lg:self-end"
          >
            <span>{exploreLabel}</span>
            <ArrowRight aria-hidden className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-16">
          {/* Left sticky service index */}
          <aside className="hidden lg:block">
            <nav aria-label={sectionTag} className="sticky top-28 border-l border-line">
              <ul className="space-y-1">
                {items.map((item) => {
                  const active = activeId === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => scrollTo(item.id)}
                        className={cx(
                          'relative flex w-full items-center gap-2.5 py-2.5 pl-4 text-left text-sm transition',
                          active
                            ? 'font-semibold text-navy dark:text-white'
                            : 'font-medium text-muted hover:text-navy dark:hover:text-white',
                        )}
                      >
                        <span
                          aria-hidden
                          className={cx(
                            'absolute -left-px inset-y-0 w-0.5 bg-brand transition-opacity duration-200',
                            active ? 'opacity-100' : 'opacity-0',
                          )}
                        />
                        <span className="truncate">{item.title}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </aside>

          {/* Right editorial showcase cards */}
          <div className="space-y-16 divide-y divide-line">
            {items.map((item) => (
              <article
                key={item.id}
                data-service-id={item.id}
                ref={(el) => {
                  if (el) refs.current.set(item.id, el);
                  else refs.current.delete(item.id);
                }}
                className="pt-14 first:pt-0"
              >
                <h3 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
                  {item.headline}
                </h3>
                <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted">
                  {item.description}
                </p>
                <div className="mt-4">
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-text transition hover:text-navy hover:underline"
                  >
                    <span>{learnMoreLabel}</span>
                    <ArrowRight aria-hidden className="h-3.5 w-3.5" />
                  </Link>
                </div>

                {/* Framed WACREN photo + floating highlight card */}
                <Link
                  href={item.href}
                  className="group relative mt-7 block overflow-hidden rounded-2xl border border-line/80 bg-navy shadow-sm dark:border-white/10"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                    <div
                      aria-hidden
                      className="absolute inset-0 bg-gradient-to-t from-[#002642]/80 via-[#00395e]/35 to-transparent"
                    />
                  </div>

                  <div className="relative z-10 mx-3 -mt-10 mb-3 rounded-xl border border-line/80 bg-white p-4 shadow-lg sm:mx-6 sm:-mt-20 sm:mb-6 sm:p-5 dark:border-white/15 dark:bg-[#0f1d2b]">
                    <div className="border-b border-line/80 pb-2.5 dark:border-white/10">
                      <span className="text-sm font-semibold text-navy">{item.title}</span>
                    </div>
                    <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                      {item.highlights.map((h) => (
                        <li key={h} className="flex items-center gap-2 text-xs font-medium text-ink sm:text-sm">
                          <CheckCircle2 aria-hidden className="h-4 w-4 shrink-0 text-brand" />
                          <span className="truncate">{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
