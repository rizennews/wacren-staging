import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, ExternalLink, LayoutGrid } from 'lucide-react';
import { Reveal } from '@/components/Reveal';
import { Container } from '@/components/ui';
import { one } from '@/lib/api';
import { isLocale, lp, type Locale } from '@/lib/i18n';
import { MEMBER_CMS_SLUG, WACREN_MEMBERS } from '@/lib/membersData';
import { buildMetadata } from '@/lib/seo';

function readScrapedMemberHtml(slug: string, name: string): string | undefined {
  try {
    const dir = join(process.cwd(), '..', '..', 'migration', 'data', 'raw', 'member');
    if (!existsSync(dir)) return undefined;
    const files = readdirSync(dir).filter((f) => f.endsWith('.json'));
    const token = slug.toLowerCase().split('-')[0];
    const nameToken = name.toLowerCase().replace(/[^a-z0-9]/g, '');
    const match =
      files.find((f) => f.toLowerCase().includes(slug.toLowerCase())) ??
      files.find((f) => f.toLowerCase().includes(token) || (nameToken.length >= 3 && f.toLowerCase().replace(/[^a-z0-9]/g, '').includes(nameToken)));
    if (!match) return undefined;
    const raw = JSON.parse(readFileSync(join(dir, match), 'utf8')) as { html?: string; content?: string };
    return raw.html || raw.content || undefined;
  } catch {
    return undefined;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const l: Locale = isLocale(locale) ? locale : 'en';
  const m = WACREN_MEMBERS.find((x) => x.slug === slug);
  if (!m) return {};
  return buildMetadata({ locale: l, title: m.name, path: `/member/${slug}` });
}

export default async function MemberDetailPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: raw, slug } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'en';

  const idx = WACREN_MEMBERS.findIndex((x) => x.slug === slug);
  const fallback = idx >= 0 ? WACREN_MEMBERS[idx] : undefined;
  let cms = await one('members', slug, locale).catch(() => null);
  if (!cms && MEMBER_CMS_SLUG[slug]) cms = await one('members', MEMBER_CMS_SLUG[slug], locale).catch(() => null);
  if (!fallback && !cms) notFound();

  const prev = idx > 0 ? WACREN_MEMBERS[idx - 1] : null;
  const next = idx >= 0 && idx < WACREN_MEMBERS.length - 1 ? WACREN_MEMBERS[idx + 1] : null;

  const name = cms?.name ?? cms?.title ?? fallback?.fullName ?? fallback!.name;
  const country = cms?.country ?? fallback?.country ?? '';
  const effectiveTier = cms?.tier === 'PREMIUM' || cms?.tier === 'NREN' ? cms.tier : fallback?.tier;
  const tier = effectiveTier === 'PREMIUM' ? 'Premium Associate Member' : 'WACREN NREN Member';
  const logo = cms?.logo?.url ?? fallback?.logo;
  const websiteUrl = cms?.websiteUrl ?? fallback?.websiteUrl;
  const hasContact = !!(fallback?.contactName || fallback?.address?.length || fallback?.phone || fallback?.email);
  const body =
    typeof cms?.body === 'string'
      ? cms.body
      : fallback?.body ?? (!hasContact ? readScrapedMemberHtml(slug, fallback?.name ?? name) : undefined);

  return (
    <>
      <section className="relative overflow-x-clip bg-gradient-to-br from-[#002642] via-[#00395e] to-[#0072bc] pb-20 pt-32 text-center text-white sm:pb-24 sm:pt-36">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(50rem_25rem_at_85%_10%,rgba(124,196,242,0.22),transparent)]"
        />
        <Container className="relative">
          <Reveal delay={0.08} y={20}>
            <h1 className="mx-auto max-w-3xl text-balance text-3xl font-bold leading-[1.12] tracking-tight sm:text-5xl">
              {name}
            </h1>
          </Reveal>
        </Container>
        <svg
          aria-hidden
          viewBox="0 0 1440 74"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 -bottom-[2px] z-10 h-10 w-full fill-[var(--steadymeet-canvas)] sm:h-14"
        >
          <path d="M0,0 Q720,72 1440,0 L1440,74 L0,74 Z" />
        </svg>
      </section>

      <section className="py-14 sm:py-20">
        <Container>
          <Reveal delay={0.1} y={18} className="mx-auto max-w-3xl">
            {logo && (
              <div className="mb-10 inline-flex items-center dark:rounded-xl dark:bg-white dark:p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={logo} alt={name} className="max-h-24 w-auto object-contain sm:max-h-28" />
              </div>
            )}

            {body ? (
              <div className="prose-wacren" dangerouslySetInnerHTML={{ __html: body }} />
            ) : (
              <p className="text-base leading-[1.8] text-ink sm:text-lg">
                {name} is a {tier.toLowerCase()}
                {country ? ` representing ${country}` : ''}, collaborating with WACREN to advance regional research, education, and digital infrastructure across West and Central Africa.
              </p>
            )}

            <dl className="mt-10 divide-y divide-line border-y border-line text-sm sm:text-base">
              {country && (
                <div className="grid gap-1 py-4 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
                  <dt className="font-mono text-xs font-semibold uppercase tracking-wider text-muted sm:pt-0.5">Country</dt>
                  <dd className="font-medium text-navy">{country}</dd>
                </div>
              )}
              <div className="grid gap-1 py-4 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
                <dt className="font-mono text-xs font-semibold uppercase tracking-wider text-muted sm:pt-0.5">Membership</dt>
                <dd className="font-medium text-navy">{tier}</dd>
              </div>
              {fallback?.contactName && (
                <div className="grid gap-1 py-4 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
                  <dt className="font-mono text-xs font-semibold uppercase tracking-wider text-muted sm:pt-0.5">Contact</dt>
                  <dd className="font-medium text-navy">{fallback.contactName}</dd>
                </div>
              )}
              {fallback?.address?.length && (
                <div className="grid gap-1 py-4 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
                  <dt className="font-mono text-xs font-semibold uppercase tracking-wider text-muted sm:pt-0.5">Address</dt>
                  <dd className="leading-relaxed text-ink">
                    {fallback.address.map((line) => (
                      <span key={line} className="block">{line}</span>
                    ))}
                  </dd>
                </div>
              )}
              {fallback?.phone && (
                <div className="grid gap-1 py-4 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
                  <dt className="font-mono text-xs font-semibold uppercase tracking-wider text-muted sm:pt-0.5">Telephone</dt>
                  <dd>
                    <a href={`tel:${fallback.phone.replace(/[^+\d]/g, '')}`} className="font-medium text-brand-text hover:underline">
                      {fallback.phone}
                    </a>
                  </dd>
                </div>
              )}
              {fallback?.email && (
                <div className="grid gap-1 py-4 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
                  <dt className="font-mono text-xs font-semibold uppercase tracking-wider text-muted sm:pt-0.5">Email</dt>
                  <dd>
                    <a href={`mailto:${fallback.email}`} className="font-medium text-brand-text hover:underline">
                      {fallback.email}
                    </a>
                  </dd>
                </div>
              )}
              {websiteUrl && (
                <div className="grid gap-1 py-4 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
                  <dt className="font-mono text-xs font-semibold uppercase tracking-wider text-muted sm:pt-0.5">Website</dt>
                  <dd>
                    <a
                      href={websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-medium text-brand-text hover:underline"
                    >
                      <span>{websiteUrl}</span>
                      <ExternalLink aria-hidden className="h-3.5 w-3.5" />
                    </a>
                  </dd>
                </div>
              )}
            </dl>

          </Reveal>

          {(prev || next) && (
            <nav aria-label="Member navigation" className="mt-16 grid grid-cols-3 items-center gap-4 border-t border-line pt-8">
              <div>
                {prev && (
                  <Link href={lp(locale, `/member/${prev.slug}`)} className="group inline-flex flex-col items-start">
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-muted">
                      <ArrowLeft aria-hidden className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
                      <span>Previous</span>
                    </span>
                    <span className="mt-1 text-base font-semibold text-navy group-hover:text-brand-text">
                      {prev.name}
                    </span>
                  </Link>
                )}
              </div>
              <div className="text-center">
                <Link
                  href={lp(locale, '/community/members')}
                  aria-label="All members"
                  title="All members"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line text-muted transition hover:border-brand/40 hover:bg-sky hover:text-navy dark:border-white/15"
                >
                  <LayoutGrid aria-hidden className="h-4 w-4" />
                </Link>
              </div>
              <div className="text-right">
                {next && (
                  <Link href={lp(locale, `/member/${next.slug}`)} className="group inline-flex flex-col items-end">
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-muted">
                      <span>Next</span>
                      <ArrowRight aria-hidden className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                    <span className="mt-1 text-base font-semibold text-navy group-hover:text-brand-text">
                      {next.name}
                    </span>
                  </Link>
                )}
              </div>
            </nav>
          )}
        </Container>
      </section>
    </>
  );
}
