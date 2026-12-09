import fs from 'node:fs';
import path from 'node:path';
import type { Metadata } from 'next';
import { SecretariatGrid, type SecretariatMember } from '@/components/SecretariatGrid';
import { Container } from '@/components/ui';
import { list } from '@/lib/api';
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
    title: getDict(l).nav.secretariat,
    path: '/about-us/secretariat',
  });
}

const FALLBACK_SECRETARIAT: SecretariatMember[] = [
  {
    id: 'eyouleki-palanga',
    name: 'Dr Eyouléki T.G. PALANGA',
    position: 'Chief Executive Officer',
    photo: null,
    bioHtml:
      '<p>Dr Eyouléki Tcheyi Gnadi Palanga is the CEO of WACREN. Between 2000 and early 2010, he was at the heart of the University of Lomé’s digital transformation and served as Technical Advisor for digital technology to the Minister of Higher Education and Research of Togo.</p><p>Since 2006, he has worked for the Togo Education and Research Network (TogoRER) and was confirmed as Executive Director in 2020. He was a member of the Board of Directors of WACREN before being elected Chairman of the Board in 2021.</p>',
  },
  {
    id: 'abigail-essel',
    name: 'Abigail Essel',
    position: 'Project Manager',
    photo: null,
    bioHtml:
      '<p>Abigail is WACREN’s Project Manager (PM), overseeing all key projects in WACREN. She is a Project Management Professional (PMP®), certified in Practical Project Management (PPM) and Certified Data Protection Supervisor (CDPS).</p><p>Abigail holds a BSc in Computer Science &amp; Engineering from UMaT Tarkwa and an MSc in Engineering &amp; Management from Coventry University, UK.</p>',
  },
  {
    id: 'edward-banjo',
    name: 'Edward Banjo',
    position: 'Senior Networking & Infrastructure Engineer',
    photo: null,
    bioHtml:
      '<p>Edward leads the networking and infrastructure domain of WACREN’s operations, bringing over 15 years of telecommunications and network engineering experience across leading OEMs and regional backbones.</p><p>He holds a Bachelor of Engineering Degree in Communication and Electronic Engineering from Manchester Metropolitan University, UK.</p>',
  },
  {
    id: 'brahim-nagi',
    name: 'Brahim Nagi',
    position: 'NOC Engineer',
    photo: null,
    bioHtml:
      '<p>Brahim Nagi is a member of the NOC team at WACREN based in Dakar, Senegal. Since 2014 he has worked in telecommunications, including at SONATEL and France Telecom’s Global Network Operations Center (GNOC).</p><p>He holds an engineering degree in telecommunications from ESMT in Dakar.</p>',
  },
];

const SECRETARIAT_ROLES: Record<string, string> = {
  'dr-eyouleki-venant-palanga': 'Chief Executive Officer (CEO)',
  'omo-oaiya': 'Chief Strategy Officer (CSO)',
  'ernest-kwame-anokye': 'Chief Technology Officer (CTO)',
  'abigail-essel': 'Project Manager (PM)',
  'alain-aina': 'Senior Networking & Infrastructure Engineer',
  'ivan-yeboah': 'Finance and Administration Officer (FAO)',
  'effah-amponsah': 'Communication and Marketing Officer',
  'eric-attou': 'Network and Systems Engineer (SNE)',
  'brahim-nagi': 'NOC Engineer',
  'juliet-ahiagbede': 'Accountant',
  'tiguidanke-bah': 'Executive Assistant to the CEO',
};

function hierarchyRank(position: string): number {
  if (/^\s*(chief executive|ceo)\b/i.test(position)) return 0;
  if (/\bchief\b|\bcto\b|\bcfo\b|\bcoo\b|director/i.test(position)) return 1;
  if (/head of|\bmanager\b|\blead\b/i.test(position)) return 2;
  if (/\bsenior\b/i.test(position)) return 3;
  if (/engineer|coordinator|officer|specialist|administrator/i.test(position)) return 4;
  return 5;
}

function readScrapedTeam(): SecretariatMember[] {
  const candidates = [
    path.resolve(process.cwd(), '../../migration/data/raw/team_member'),
    path.resolve(process.cwd(), 'migration/data/raw/team_member'),
  ];
  const dir = candidates.find((d) => fs.existsSync(d));
  if (!dir) return FALLBACK_SECRETARIAT;

  try {
    const files = fs
      .readdirSync(dir)
      .filter((f) => f.endsWith('.json'))
      .sort();
    const out: SecretariatMember[] = [];
    for (const file of files) {
      const raw = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
      const terms: string[] = Array.isArray(raw.terms) ? raw.terms : [];
      if (!terms.includes('team_member_category-secretariat')) continue;
      const slug = String(raw.slug ?? file);
      const html = String(raw.html ?? '');
      const posMatch =
        html.match(/sub-hero__subtitle[^>]*>[\s\S]*?<p[^>]*>([\s\S]*?)<\/p>/i) ??
        html.match(/class="[^"]*position[^"]*"[^>]*>([\s\S]*?)<\/[^>]+>/i);
      const extractedPos = posMatch
        ? posMatch[1].replace(/<[^>]+>/g, '').trim()
        : '';
      const position = extractedPos || SECRETARIAT_ROLES[slug] || 'Secretariat';
      const paras = Array.from(html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi))
        .map((m) => m[1].replace(/<[^>]+>/g, '').trim())
        .filter((t) => t.length > 40);
      out.push({
        id: String(raw.slug ?? file),
        name: String(raw.title ?? raw.slug ?? ''),
        position,
        photo: raw.featuredImage ?? raw.ogImage ?? null,
        bioHtml: paras.length > 0 ? paras.map((p) => `<p>${p}</p>`).join('') : undefined,
      });
    }
    out.sort(
      (a, b) =>
        hierarchyRank(a.position) - hierarchyRank(b.position) ||
        a.name.localeCompare(b.name),
    );
    return out.length > 0 ? out : FALLBACK_SECRETARIAT;
  } catch {
    return FALLBACK_SECRETARIAT;
  }
}

export default async function SecretariatPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'en';
  const d = getDict(locale);

  const res = await list('team', locale, { group: 'secretariat', limit: 100 }).catch(
    () => ({ data: [], meta: { page: 1, limit: 100, total: 0, totalPages: 1 } }),
  );

  const members: SecretariatMember[] =
    res.data.length > 0
      ? res.data
          .map((p) => ({
            id: String(p.id),
            name: p.name ?? p.title ?? '',
            position: p.position ?? '',
            photo: p.photo?.url ?? p.coverImage?.url ?? null,
            bioHtml: typeof p.body === 'string' ? p.body : undefined,
          }))
          // Hierarchy first (CEO → chiefs → managers → seniors → staff); stable sort keeps the
          // API's sortOrder within each rank.
          .sort((a, b) => hierarchyRank(a.position) - hierarchyRank(b.position))
      : readScrapedTeam();

  return (
    <>
      <section className="relative overflow-x-clip bg-gradient-to-br from-[#002642] via-[#00395e] to-[#0072bc] pb-20 pt-28 text-white sm:pb-28 sm:pt-36">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(45rem_24rem_at_80%_10%,rgba(124,196,242,0.22),transparent)]"
        />
        <Container className="relative text-center">
          <h1 className="mx-auto max-w-3xl text-balance text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            {d.nav.secretariat}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-relaxed text-white/85 sm:text-lg">
            Meet the executive leadership, network engineers, and programme specialists driving WACREN&apos;s operations across West and Central Africa.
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
        <SecretariatGrid members={members} />
      </Container>
    </>
  );
}
