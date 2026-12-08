import Link from 'next/link';
import { ArrowRight, MapPin } from 'lucide-react';
import { Reveal } from './Reveal';
import { Container } from './ui';

export interface HomeNewsItem {
  id: string;
  title: string;
  excerpt?: string;
  date: string;
  href: string;
  image?: string | null;
}

export interface HomeEventItem {
  id: string;
  title: string;
  dateLabel: string;
  location?: string;
  href: string;
  image?: string | null;
}

export function HomeNewsAndEvents({
  newsTitle,
  newsAllLabel,
  newsAllHref,
  newsItems,
  eventsTitle,
  eventsAllLabel,
  eventsAllHref,
  eventItems,
}: {
  newsTitle: string;
  newsAllLabel: string;
  newsAllHref: string;
  newsItems: HomeNewsItem[];
  eventsTitle: string;
  eventsAllLabel: string;
  eventsAllHref: string;
  eventItems: HomeEventItem[];
}) {
  if (!newsItems.length && !eventItems.length) return null;

  return (
    <section className="border-t border-line bg-ice/40 py-16 sm:py-24 dark:bg-white/[0.02]">
      <Container>
        <div className="grid gap-14 lg:grid-cols-2 lg:gap-12 xl:gap-16">
          {/* Left column: News */}
          <Reveal>
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
                {newsTitle}
              </h2>
              <Link
                href={newsAllHref}
                className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-brand-text transition hover:text-navy hover:underline"
              >
                <span>{newsAllLabel}</span>
                <ArrowRight aria-hidden className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-6 divide-y divide-line border-t border-line">
              {newsItems.map((n) => (
                <article key={n.id} className="py-5 first:pt-5">
                  <Link
                    href={n.href}
                    className="group flex items-start justify-between gap-5"
                  >
                    <div className="min-w-0 flex-1">
                      <time className="font-mono text-xs font-medium text-brand-text">
                        {n.date}
                      </time>
                      <h3 className="mt-1.5 text-base font-bold leading-snug tracking-tight text-navy transition-colors group-hover:text-brand-text sm:text-lg">
                        {n.title}
                      </h3>
                      {n.excerpt && (
                        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">
                          {n.excerpt}
                        </p>
                      )}
                    </div>
                    {n.image && (
                      <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-line/80 bg-white sm:h-24 sm:w-28">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={n.image}
                          alt={n.title}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      </div>
                    )}
                  </Link>
                </article>
              ))}
            </div>
          </Reveal>

          {/* Right column: Events */}
          <Reveal delay={0.1} className="lg:border-l lg:border-line lg:pl-12 xl:pl-16">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
                {eventsTitle}
              </h2>
              <Link
                href={eventsAllHref}
                className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-brand-text transition hover:text-navy hover:underline"
              >
                <span>{eventsAllLabel}</span>
                <ArrowRight aria-hidden className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-6 divide-y divide-line border-t border-line">
              {eventItems.map((e) => (
                <article key={e.id} className="py-5 first:pt-5">
                  <Link
                    href={e.href}
                    className="group flex items-start justify-between gap-5"
                  >
                    <div className="min-w-0 flex-1">
                      <time className="font-mono text-xs font-medium text-brand-text">
                        {e.dateLabel}
                      </time>
                      <h3 className="mt-1.5 text-base font-bold leading-snug tracking-tight text-navy transition-colors group-hover:text-brand-text sm:text-lg">
                        {e.title}
                      </h3>
                      {e.location && (
                        <p className="mt-1.5 inline-flex items-center gap-1 text-xs text-muted">
                          <MapPin aria-hidden className="h-3 w-3 shrink-0" />
                          <span>{e.location}</span>
                        </p>
                      )}
                    </div>
                    {e.image && (
                      <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-line/80 bg-white sm:h-24 sm:w-28">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={e.image}
                          alt={e.title}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      </div>
                    )}
                  </Link>
                </article>
              ))}
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
