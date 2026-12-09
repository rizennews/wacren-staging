import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, ExternalLink, LayoutGrid } from 'lucide-react';
import { ShareLinks } from '@/components/Detail';
import { Reveal } from '@/components/Reveal';
import { Container } from '@/components/ui';
import { apiGet, list, SITE_URL, textOf } from '@/lib/api';
import { getEventBySlug, mergeCmsEvents } from '@/lib/eventsData';
import { fmtDate, getDict, isLocale, lp, type Locale } from '@/lib/i18n';
import { buildMetadata } from '@/lib/seo';

function parseJsonArray(v: unknown): unknown[] | undefined {
  if (typeof v !== 'string' || !v.trim()) return undefined;
  try {
    const p = JSON.parse(v);
    return Array.isArray(p) ? p : undefined;
  } catch {
    return undefined;
  }
}

type EventScheduleRow = {
  time: string;
  session: string;
  description?: string;
  speaker?: string;
  speakers?: { name: string; role?: string }[];
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const l: Locale = isLocale(locale) ? locale : 'en';
  const fallback = getEventBySlug(slug, l);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const cms = await apiGet<any>(`/events/${encodeURIComponent(slug)}?locale=${l}`, ['events']).catch(() => null);
  const title = cms?.title ?? fallback?.title ?? getDict(l).nav.events;
  const description = textOf(cms?.summary ?? cms?.excerpt) || fallback?.summary;
  return buildMetadata({ locale: l, title, description, path: `/event/${slug}` });
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: raw, slug } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'en';
  const d = getDict(locale);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const cms = await apiGet<any>(`/events/${encodeURIComponent(slug)}?locale=${locale}`, ['events']).catch(() => null);
  const fallback = getEventBySlug(slug, locale);

  if (!cms && !fallback) notFound();

  const title = cms?.title ?? fallback!.title;
  const summary = textOf(cms?.summary ?? cms?.excerpt ?? cms?.description) || fallback?.summary || '';
  const image = cms?.coverImage?.url ?? fallback?.image ?? null;
  const dateLabel = cms?.startsAt
    ? `${fmtDate(cms.startsAt, locale)}${cms.endsAt ? ` – ${fmtDate(cms.endsAt, locale)}` : ''}`
    : fallback?.dateLabel ?? '';
  const location = cms?.location ?? fallback?.location ?? 'Online';
  const category = cms?.category?.name ?? fallback?.category ?? 'Event';
  const status = cms?.startsAt
    ? new Date(cms.startsAt).getTime() >= Date.now()
      ? 'Upcoming'
      : 'Past'
    : fallback?.status === 'upcoming'
      ? 'Upcoming'
      : 'Past';
  const registrationUrl = cms?.registrationUrl ?? fallback?.registrationUrl;
  const body =
    typeof cms?.body === 'string' && textOf(cms.body).trim().length > 0
      ? cms.body
      : undefined;
  const overview = fallback?.overview ?? [];
  const time = cms?.time ?? fallback?.time;
  const organiser = cms?.organiser ?? fallback?.organiser;
  const cmsSections = parseJsonArray(cms?.sections) as { heading: string; body: string }[] | undefined;
  const cmsSchedule = parseJsonArray(cms?.schedule) as EventScheduleRow[] | undefined;
  const sections = cmsSections ?? (body ? [] : fallback?.sections ?? []);
  const schedule = cmsSchedule ?? fallback?.schedule ?? [];

  const cmsList = await list('events', locale, { limit: 100 }).catch(() => ({ data: [] }));
  const allEvents = mergeCmsEvents(cmsList.data, locale);
  const idx = allEvents.findIndex((e) => e.slug === slug.toLowerCase());
  const prev = idx > 0 ? allEvents[idx - 1] : null;
  const next = idx >= 0 && idx < allEvents.length - 1 ? allEvents[idx + 1] : null;

  const scheduleBlock = schedule.length > 0 && (
    <section aria-labelledby="event-schedule" className="mt-10">
      <h2 id="event-schedule" className="text-xl font-bold tracking-tight text-navy sm:text-2xl">
        Programme Schedule
      </h2>
      <div className="mt-4 overflow-x-auto rounded-2xl border border-line">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="bg-ice text-xs font-semibold uppercase tracking-wider text-navy dark:bg-white/5 dark:text-white">
            <tr>
              <th className="border-b border-line px-4 py-3">Time</th>
              <th className="border-b border-line px-4 py-3">Session</th>
              <th className="border-b border-line px-4 py-3">Lead / Speaker</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {schedule.map((row, i) => (
              <tr key={i} className="align-top transition hover:bg-sky/20">
                <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-medium text-brand-text">{row.time}</td>
                <td className="px-4 py-3.5">
                  <div className="font-semibold text-navy">{row.session}</div>
                  {row.description && <p className="mt-1 text-xs leading-relaxed text-muted">{row.description}</p>}
                </td>
                <td className="px-4 py-3.5">
                  {row.speakers && row.speakers.length > 0 ? (
                    <div className="space-y-2">
                      {row.speakers.map((sp, j) => (
                        <div key={j}>
                          <div className="font-medium text-navy">{sp.name}</div>
                          {sp.role && <div className="text-xs text-muted">{sp.role}</div>}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <span className="text-muted">{row.speaker ?? '—'}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );

  return (
    <>
      <section className="relative overflow-x-clip bg-gradient-to-br from-[#002642] via-[#00395e] to-[#0072bc] pb-20 pt-28 text-white sm:pb-24 sm:pt-36">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(45rem_24rem_at_80%_10%,rgba(124,196,242,0.22),transparent)]"
        />
        <Container className="relative text-center">
          <h1 className="mx-auto max-w-3xl text-balance text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            {title}
          </h1>
        </Container>
        <svg
          aria-hidden
          viewBox="0 0 1440 56"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 -bottom-[2px] h-8 w-full fill-[var(--steadymeet-canvas)] sm:h-12"
        >
          <path d="M0,0 C360,56 1080,56 1440,0 L1440,56 L0,56 Z" />
        </svg>
      </section>

      <Container className="py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-12">
          <Reveal className="min-w-0">
            <div className="mb-10 aspect-[16/9] overflow-hidden rounded-2xl border border-line/80 bg-white">
              {image ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={image}
                  alt={title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-sky/70 p-8 dark:bg-[#0f1d2b]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/wacren-logo.png"
                    alt={title}
                    className="h-20 w-auto object-contain sm:h-24"
                  />
                </div>
              )}
            </div>

            <dl className="mb-10 divide-y divide-line border-y border-line text-sm">
              {dateLabel && (
                <div className="flex flex-wrap items-baseline justify-between gap-2 py-3.5">
                  <dt className="font-medium text-muted">Date</dt>
                  <dd className="font-mono text-navy">{dateLabel}</dd>
                </div>
              )}
              {time && (
                <div className="flex flex-wrap items-baseline justify-between gap-2 py-3.5">
                  <dt className="font-medium text-muted">Time</dt>
                  <dd className="font-mono text-navy">{time}</dd>
                </div>
              )}
              <div className="flex flex-wrap items-baseline justify-between gap-2 py-3.5">
                <dt className="font-medium text-muted">Location</dt>
                <dd className="font-semibold text-navy">{location}</dd>
              </div>
              {organiser && (
                <div className="flex flex-wrap items-baseline justify-between gap-2 py-3.5">
                  <dt className="font-medium text-muted">Organiser</dt>
                  <dd className="font-semibold text-navy">{organiser}</dd>
                </div>
              )}
              <div className="flex flex-wrap items-baseline justify-between gap-2 py-3.5">
                <dt className="font-medium text-muted">Category</dt>
                <dd className="text-navy">{category}</dd>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 py-3.5">
                <dt className="font-medium text-muted">Status</dt>
                <dd className="font-semibold text-brand-text">{status}</dd>
              </div>
            </dl>

            {summary && (
              <p className="text-lg font-medium leading-relaxed text-navy sm:text-xl">
                {summary}
              </p>
            )}

            {body ? (
              <>
                <div
                  className="prose prose-slate mt-6 max-w-none overflow-x-auto text-muted [&_table]:w-full [&_table]:border-collapse [&_table]:text-sm [&_td]:border-b [&_td]:border-line [&_td]:px-4 [&_td]:py-3 [&_th]:border-b [&_th]:border-line [&_th]:px-4 [&_th]:py-3 [&_th]:text-left [&_th]:font-semibold [&_th]:text-navy [&_thead]:bg-ice"
                  dangerouslySetInnerHTML={{ __html: body }}
                />
                {scheduleBlock}
              </>
            ) : (
              <>
                {overview.length > 0 && (
                  <div className="mt-6 space-y-4 text-base leading-relaxed text-muted">
                    {overview.map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>
                )}
                {sections.length > 0 && (
                  <div className="mt-8 space-y-6">
                    {sections.map((sec, i) => (
                      <section key={i}>
                        <h2 className="text-xl font-bold tracking-tight text-navy sm:text-2xl">
                          {sec.heading}
                        </h2>
                        <p className="mt-2.5 text-base leading-relaxed text-muted">
                          {sec.body}
                        </p>
                      </section>
                    ))}
                  </div>
                )}
                {scheduleBlock}
              </>
            )}

            {registrationUrl && (
              <div className="mt-8">
                <a
                  href={registrationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-accent-dark"
                >
                  <span>Register for event</span>
                  <ExternalLink aria-hidden className="h-4 w-4" />
                </a>
              </div>
            )}

            <div className="mt-10 border-t border-line pt-6">
              <ShareLinks
                url={`${SITE_URL}${lp(locale, `/event/${slug}`)}`}
                title={title}
                d={d}
              />
            </div>
          </Reveal>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <Reveal delay={0.12}>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
                {d.nav.events}
              </h2>
              <nav aria-label="More events" className="mt-3 space-y-1">
                {allEvents.slice(0, 6).map((e) => {
                  const active = e.slug === slug.toLowerCase();
                  return (
                    <Link
                      key={e.id}
                      href={e.href}
                      className={
                        active
                          ? 'block rounded-xl bg-navy px-3.5 py-2.5 text-sm font-semibold text-white'
                          : 'block rounded-xl px-3.5 py-2.5 text-sm font-medium text-muted transition hover:bg-ice hover:text-navy'
                      }
                    >
                      {e.title}
                    </Link>
                  );
                })}
              </nav>

              <div className="mt-8 border-t border-line pt-6">
                <p className="text-sm font-semibold text-navy">Have a question?</p>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Contact the WACREN secretariat for event or registration inquiries.
                </p>
                <Link
                  href={lp(locale, '/contact')}
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-text hover:underline"
                >
                  <span>{d.footer.getInTouch}</span>
                  <ArrowRight aria-hidden className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Reveal>
          </aside>
        </div>

        <nav
          aria-label="Event navigation"
          className="mt-16 flex items-center justify-between border-t border-line pt-8"
        >
          {prev ? (
            <Link
              href={prev.href}
              className="group inline-flex items-center gap-2 text-sm font-semibold text-navy transition hover:text-brand-text"
            >
              <ArrowLeft aria-hidden className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
              <span className="line-clamp-1 max-w-[14rem]">{prev.title}</span>
            </Link>
          ) : (
            <span />
          )}

          <Link
            href={lp(locale, '/media-centre/events')}
            aria-label="All events"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-muted transition hover:border-navy hover:text-navy"
          >
            <LayoutGrid aria-hidden className="h-4 w-4" />
          </Link>

          {next ? (
            <Link
              href={next.href}
              className="group inline-flex items-center gap-2 text-sm font-semibold text-navy transition hover:text-brand-text"
            >
              <span className="line-clamp-1 max-w-[14rem]">{next.title}</span>
              <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </Container>
    </>
  );
}
