import type { Metadata } from 'next';
import { Reveal } from '@/components/Reveal';
import { Container } from '@/components/ui';
import { pageByPath, textOf } from '@/lib/api';
import { getDict, isLocale, type Locale } from '@/lib/i18n';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const l: Locale = isLocale(locale) ? locale : 'en';
  return buildMetadata({
    locale: l,
    title: getDict(l).nav.aup,
    path: '/network/acceptable-use-policy-2026',
  });
}

const TERMS = [
  'Each Member is responsible for ensuring that its users that directly or indirectly use the Global REN Services comply with this Policy.',
  'Members shall inform all their users of the contents of this Policy and of the obligation to comply with it.',
  'WACREN may seek to terminate the provision of the Global REN Services to any Member that, after having been warned by WACREN, continues to violate and let violate the provisions of this Policy.',
  'Each Member shall have its own Acceptable Use Policy (AUP) governing the use of the Member’s resources. Such AUP shall be consistent with this Policy, and cannot in any case, be less restrictive.',
  'Prior to admission, any applicant for membership will be required to submit an AUP that is consistent with this Policy. In the absence of such a policy for the Member, WACREN’s AUP applies.',
  'WACREN reserves the right to amend this Acceptable Use Policy, which will be available on WACREN website. Notice of any significant amendments will be given to all Members.',
];

const ACCEPTABLE_USES = [
  { num: '7.1.', text: 'Furthers the aims and objects of the Member;' },
  {
    num: '7.2.',
    text: 'Complies with the provisions of this Policy and any other agreements entered into between the Member and WACREN;',
  },
  { num: '7.3.', text: 'Complies with current good Internet practice;' },
  {
    num: '7.4.',
    text: 'Complies with rules and regulations of the country where the Member operates; and',
  },
  {
    num: '7.5.',
    text: 'Does not involve any unacceptable use or uses, as defined in Clause 8 below.',
  },
];

const UNACCEPTABLE_USES = [
  {
    num: '8.1.',
    text: 'Transiting traffic between any commercial Internet service providers;',
  },
  {
    num: '8.2.',
    text: 'The transmission, storage or distribution of any material or content where such action would violate any applicable laws prohibiting child pornography; obscenity; discrimination (including racial, gender or religious slurs) and hate speech; or speech designed to incite violence or hatred, or threats to cause bodily harm;',
  },
  {
    num: '8.3.',
    text: 'The transmission, storage or distribution of any material or content where such action is intended to defame, abuse, stalk, harass or physically threaten any individual; including any attempt to link to, post, transmit or otherwise distribute any inappropriate or defamatory material;',
  },
  {
    num: '8.4.',
    text: 'The transmission, storage and distribution of any material or content where such action violates any intellectual property laws including laws concerning local and international copyright, trademarks and trade secrets;',
  },
  {
    num: '8.5.',
    text: 'Any effort to use the Global REN Services in a way that circumvents or would circumvent the user authentication or security of any host, network or account (“cracking” or “hacking”);',
  },
  {
    num: '8.6.',
    text: 'The forging of any TCP-IP packet header (spoofing) or any part of the header information in an email or a newsgroup posting;',
  },
  {
    num: '8.7.',
    text: 'Any attempt to use the Global REN Services in a way that breaches or would breach the security of another user’s account or that gains or would gain access to any other person’s computer, software, or data or otherwise threaten another person’s privacy, without the knowledge and consent of such person;',
  },
  {
    num: '8.8.',
    text: 'Any activity which threatens to disrupt the provision of or access to Global REN Services through “denial of service attacks”, flooding of a network, or overloading a service or any unauthorised probes (“scanning” or “nuking”) of other networks;',
  },
  {
    num: '8.9.',
    text: 'Any activity which in any way threatens the security of the network by knowingly posting, transmitting, linking to or otherwise distributing any information or software which contains a virus, trojan horse, worm, lock, mail bomb, cancelbot or other harmful, destructive or disruptive component;',
  },
  {
    num: '8.10.',
    text: 'Any unsolicited mass mailing activity including direct marketing, spam and chain letters for commercial or other purposes, without the prior consent of the recipients of those mails;',
  },
  {
    num: '8.11.',
    text: 'Any failure to secure a server that is connected via the WACREN network to the Internet against being abused by third parties as an open relay or open proxy.',
  },
];

export default async function AcceptableUsePolicyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'en';

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const cms = await pageByPath('network/acceptable-use-policy-2026', locale).catch(
    () => null,
  );
  const cmsHtml =
    typeof cms?.body === 'string'
      ? cms.body
      : typeof cms?.body?.content === 'string'
        ? cms.body.content
        : '';
  const cmsBody = textOf(cmsHtml).trim().length > 0 ? cmsHtml : undefined;

  return (
    <>
      <section className="relative overflow-x-clip bg-gradient-to-br from-[#002642] via-[#00395e] to-[#0072bc] pb-20 pt-28 text-white sm:pb-24 sm:pt-36">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(45rem_24rem_at_80%_10%,rgba(124,196,242,0.22),transparent)]"
        />
        <Container className="relative text-center">
          <h1 className="mx-auto max-w-3xl text-balance text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            {cms?.title ?? 'Acceptable Use Policy (AUP)'}
          </h1>
          <p className="mx-auto mt-4 font-mono text-sm uppercase tracking-widest text-white/80">
            Updated 2026
          </p>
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
        <Reveal className="mx-auto max-w-3xl">
          <div className="mb-10 border-b border-line pb-5 font-mono text-xs text-muted">
            Last updated: 2026
          </div>

          {cmsBody ? (
            <div
              className="text-base leading-relaxed text-muted [&_h2]:mb-2.5 [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:tracking-tight [&_h2]:text-navy [&_h3]:mb-2 [&_h3]:mt-6 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-navy [&_ol]:my-4 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-5 [&_p]:mb-4 [&_ul]:my-4 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5"
              dangerouslySetInnerHTML={{ __html: cmsBody }}
            />
          ) : (
            <div className="space-y-10 text-base leading-relaxed text-muted">
              <section>
                <h2 className="text-xl font-bold tracking-tight text-navy sm:text-2xl">
                  Motivation
                </h2>
                <div className="mt-3 space-y-4">
                  <p>
                    The global research and education community aims at providing cost-effective, internet-based discourse among its members through the establishment of dedicated research and education networks that are functionally separated from those of commercial internet service providers. While research and education networks generally operate their networks (directly or through other parties) and provide services on a non-profit basis, the quid pro quo is that they may not be used to carry or channel commercial traffic, except in interfacing their primary users to the commodity Internet.
                  </p>
                  <p>
                    Secondly, any network requires a code of conduct that ensures that the benefit of use carries the obligation not to adversely impact other users. These requirements are enforced through compliance with an Acceptable Use Policy (AUP) at the levels of campus networks, national research and education networks, and regional research and education networks. This AUP applies to all users of the WACREN network.
                  </p>
                </div>
              </section>

              <section>
                <h2 className="text-xl font-bold tracking-tight text-navy sm:text-2xl">
                  Terms of the Policy
                </h2>
                <ol className="mt-4 list-decimal space-y-3 pl-5">
                  {TERMS.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ol>
              </section>

              <section>
                <h2 className="text-xl font-bold tracking-tight text-navy sm:text-2xl">
                  Acceptable Use of WACREN’s Global REN Services
                </h2>
                <p className="mt-3">
                  Each Member may use the Global REN Services for any legal activity that:
                </p>
                <ul className="mt-4 space-y-3">
                  {ACCEPTABLE_USES.map((item) => (
                    <li key={item.num} className="flex items-baseline gap-3">
                      <span className="shrink-0 font-mono text-xs font-semibold text-brand-text">
                        {item.num}
                      </span>
                      <span>{item.text}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section>
                <h2 className="text-xl font-bold tracking-tight text-navy sm:text-2xl">
                  Unacceptable Use of the Global REN Services
                </h2>
                <p className="mt-3">
                  The following are unacceptable uses of the Global REN Services:
                </p>
                <ul className="mt-4 space-y-3">
                  {UNACCEPTABLE_USES.map((item) => (
                    <li key={item.num} className="flex items-baseline gap-3">
                      <span className="shrink-0 font-mono text-xs font-semibold text-brand-text">
                        {item.num}
                      </span>
                      <span>{item.text}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          )}
        </Reveal>
      </Container>
    </>
  );
}
