import type { Entry } from './api';

export type MemberTier = 'NREN' | 'PREMIUM';

export interface MemberRecord {
  slug: string;
  name: string;
  fullName?: string;
  country: string;
  tier: MemberTier;
  logo?: string;
  websiteUrl?: string;
  contactName?: string;
  address?: string[];
  phone?: string;
  email?: string;
  body?: string;
}

export const WACREN_MEMBERS: MemberRecord[] = [
  { slug: 'rber', name: 'RBER', country: 'Bénin', tier: 'NREN', logo: '/members/agence-pour-le-developpement-du-numerique.png' },
  { slug: 'fasoren', name: 'FasoREN', country: 'Burkina Faso', tier: 'NREN', logo: '/members/burkina-faso-research-and-education-network-fasoren.png' },
  { slug: 'ric', name: 'RIC', country: 'Cameroon', tier: 'NREN' },
  { slug: 'tchadren', name: 'TchadREN', country: 'Tchad', tier: 'NREN' },
  { slug: 'riter', name: 'RITER', country: 'Côte d’Ivoire', tier: 'NREN' },
  { slug: 'rnep-gw', name: 'RNEP-GW', country: 'Guinea-Bissau', tier: 'NREN' },
  { slug: 'garnet', name: 'GARNET', country: 'Ghana', tier: 'NREN' },
  { slug: 'ghren', name: 'GhREN', country: 'Ghana', tier: 'NREN' },
  { slug: 'gn-ren', name: 'Gn-REN', country: 'Guinea', tier: 'NREN' },
  { slug: 'lrren', name: 'LRREN', country: 'Liberia', tier: 'NREN' },
  { slug: 'maliren', name: 'MaliREN', country: 'Mali', tier: 'NREN' },
  { slug: 'ngren', name: 'NgREN', country: 'Nigeria', tier: 'NREN' },
  { slug: 'nigerren', name: 'NigerREN', country: 'Niger', tier: 'NREN' },
  { slug: 'slren', name: 'SLREN', country: 'Sierra Leone', tier: 'NREN' },
  { slug: 'togorer', name: 'TogoRER', country: 'Togo', tier: 'NREN' },
  { slug: 'rimer', name: 'RIMER', country: 'Mauritania', tier: 'NREN' },
  { slug: 'snrer', name: 'snRER', country: 'Senegal', tier: 'NREN' },
  { slug: 'gamren', name: 'GAMREN', country: 'The Gambia', tier: 'NREN' },
  { slug: 'gabonren', name: 'GabonREN', country: 'Gabon', tier: 'NREN' },
  { slug: 'renater', name: 'RENATER', country: 'France', tier: 'PREMIUM' },
  {
    slug: 'eko-konnect',
    name: 'Eko-Konnect',
    fullName: 'Eko-Konnect Research and Education Initiative (EKREI)',
    country: 'Nigeria',
    tier: 'PREMIUM',
    logo: '/members/eko-konnect.jpg',
    contactName: 'Owen Iyoha',
    address: ['11B Taiye Olowu Street', 'Lekki Phase 1', 'Lagos, Nigeria'],
    phone: '+234 (01) 3428566',
    email: 'secretariat@eko-konnect.org.ng',
  },
  { slug: 'uvci', name: 'Université Virtuelle de Côte d’Ivoire (UVCI)', country: 'Côte d’Ivoire', tier: 'PREMIUM' },
  { slug: 'utg', name: 'University of The Gambia', country: 'The Gambia', tier: 'PREMIUM' },
  { slug: 'uac', name: 'Universidade Amilcar Cabral (UAC)', country: 'Guinea-Bissau', tier: 'PREMIUM' },
  { slug: 'wascal', name: 'West African Science Service Centre on Climate Change and Adapted Land use (WASCAL)', country: 'Regional', tier: 'PREMIUM' },
];

// Imported CMS members carry long WordPress slugs; map them to the short seed-catalog slugs so overlays match.
const CMS_SLUG_ALIASES: Record<string, string> = {
  'burkina-faso-research-and-education-network-fasoren': 'fasoren',
  'chad-research-and-education-network': 'tchadren',
  'eko-konnect-research-and-education-initiative-ekrei': 'eko-konnect',
  'ghana-research-and-education-network-ghren': 'ghren',
  'ghanaian-academic-and-research-network-garnet': 'garnet',
  'liberia-research-and-education-network-lrren': 'lrren',
  'niger-national-research-and-education-network-nigerren': 'nigerren',
  'nigerian-research-and-education-network-ngren': 'ngren',
  'reseau-deducation-et-de-recherche-du-benin': 'rber',
  'reseau-deducation-et-de-recherche-du-togo-togo-rer': 'togorer',
  'reseau-interuniversitaire-du-cameroun-ric': 'ric',
  'reseau-ivoirien-de-telecommunications-pour-lenseignement-et-la-recherche-riter': 'riter',
  'reseau-national-deducation-et-de-recherche-de-guinee': 'gn-ren',
  'reseau-national-deducation-et-de-recherche-du-mali-maliren': 'maliren',
  'sierra-leone-research-education-network-slren': 'slren',
  'universidade-amilcar-cabral-uac': 'uac',
  'university-of-the-gambia': 'utg',
};
export const MEMBER_CMS_SLUG: Record<string, string> = Object.fromEntries(
  Object.entries(CMS_SLUG_ALIASES).map(([dbSlug, seedSlug]) => [seedSlug, dbSlug]),
);
const canonicalMemberSlug = (slug: string) => CMS_SLUG_ALIASES[slug] ?? slug;

/** Merges live CMS members into the directory catalog in production. */
export function mergeCmsMembers(cmsEntries: Entry[]): MemberRecord[] {
  if (!cmsEntries.length) return WACREN_MEMBERS;
  const bySlug = new Map(cmsEntries.map((e) => [canonicalMemberSlug(e.slug), e]));
  const merged = WACREN_MEMBERS.map((m) => {
    const cms = bySlug.get(m.slug);
    if (!cms) return m;
    return {
      ...m,
      name: cms.name ?? cms.title ?? m.name,
      country: cms.country ?? m.country,
      tier: cms.tier === 'PREMIUM' || cms.tier === 'NREN' ? cms.tier : m.tier,
      logo: cms.logo?.url ?? m.logo,
      websiteUrl: cms.websiteUrl ?? m.websiteUrl,
      body: typeof cms.body === 'string' ? cms.body : m.body,
    };
  });
  // CMS-only members (created in the dashboard, not in the seed catalog) belong in the directory too.
  const known = new Set(WACREN_MEMBERS.map((m) => m.slug));
  for (const e of cmsEntries) {
    // Partners live on their own page; keep them out of the members directory.
    if (!e.slug || known.has(canonicalMemberSlug(e.slug)) || e.kind === 'PARTNER') continue;
    known.add(canonicalMemberSlug(e.slug));
    merged.push({
      slug: e.slug,
      name: e.name ?? e.title ?? e.slug,
      country: e.country ?? '',
      tier: e.tier === 'PREMIUM' ? 'PREMIUM' : 'NREN',
      logo: e.logo?.url ?? undefined,
      websiteUrl: e.websiteUrl ?? undefined,
      body: typeof e.body === 'string' ? e.body : undefined,
    });
  }
  return merged;
}
