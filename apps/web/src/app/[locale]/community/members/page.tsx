import type { Metadata } from 'next';
import { MembersDirectory } from '@/components/MembersDirectory';
import { Reveal } from '@/components/Reveal';
import { Container } from '@/components/ui';
import { list } from '@/lib/api';
import { getDict, isLocale, type Locale } from '@/lib/i18n';
import { mergeCmsMembers } from '@/lib/membersData';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const l: Locale = isLocale(locale) ? locale : 'en';
  return buildMetadata({ locale: l, title: getDict(l).nav.members, path: '/community/members' });
}

export default async function MembersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'en';
  const d = getDict(locale);
  const cmsMembers = await list('members', locale, { kind: 'member', limit: 100 }).catch(() => ({ data: [] }));
  const members = mergeCmsMembers(cmsMembers.data);

  return (
    <>
      {/* Centered WACREN Navy hero with curved bottom */}
      <section className="relative overflow-x-clip bg-gradient-to-br from-[#002642] via-[#00395e] to-[#0072bc] pb-20 pt-32 text-center text-white sm:pb-24 sm:pt-36">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(50rem_25rem_at_85%_10%,rgba(124,196,242,0.22),transparent)]"
        />
        <Container className="relative">
          <h1 className="mx-auto max-w-3xl text-balance text-3xl font-bold leading-[1.12] tracking-tight sm:text-5xl lg:text-[3.5rem]">
            {d.nav.members}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-white/85 sm:text-xl">
            National Research and Education Networks and associate institutions shaping research and innovation across West and Central Africa.
          </p>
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

      {/* Official membership intro */}
      <section className="border-b border-line py-12 sm:py-16">
        <Container>
          <Reveal className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-center">
            <p className="text-base leading-[1.8] text-ink sm:text-lg">
              WACREN designs and delivers digital infrastructure and drives its adoption for West and Central Africa’s research, education and innovation communities. Members of WACREN play a critical role in the governance and evolution of the organization, helping ensure West and Central Africa remains at the forefront of research and innovation.
            </p>
            <p className="text-sm leading-relaxed text-muted lg:border-l lg:border-line lg:pl-10">
              We offer membership to organisations in education and research. To check if your organisation is eligible, email{' '}
              <a
                href="mailto:secretariat@wacren.net"
                className="font-semibold text-brand-text underline underline-offset-2 hover:text-navy"
              >
                secretariat@wacren.net
              </a>
              .
            </p>
          </Reveal>
        </Container>
      </section>

      <MembersDirectory members={members} locale={locale} />
    </>
  );
}
