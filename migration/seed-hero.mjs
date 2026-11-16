// Creates the starter home-page hero slides (EN/FR/PT) through the API. Safe to re-run: slides are matched by headline.
// Images are found by their ORIGINAL wacren.net URL, so run it after `npm run import` (or wherever those files are in the media library).
//   node seed-hero.mjs        env/creds as import.mjs (API_URL, ADMIN_EMAIL, ADMIN_PASSWORD or ../apps/api/.env)
import { readFileSync, existsSync } from 'node:fs';

const envFile = new URL('../apps/api/.env', import.meta.url);
const fileEnv = existsSync(envFile) ? Object.fromEntries(readFileSync(envFile, 'utf8').split('\n').filter((l) => l.includes('=') && !l.startsWith('#')).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)])) : {};
const env = (k, d) => process.env[k] ?? fileEnv[k] ?? d;
const API = env('API_URL', `http://localhost:${env('PORT', 4000)}/api/v1`);

const U = 'https://wacren.net/wp-content/uploads/';
const SLIDES = [
  { image: U + '2026/02/WhatsApp-Image-2026-02-09-at-4.06.19-PM.jpeg', cta: '/services', order: 10, t: {
    en: ['Connecting research and education across West and Central Africa', 'WACREN designs and delivers digital infrastructure and drives its adoption for West and Central Africa’s research, education and innovation communities.', 'Our services'],
    fr: ['Relier la recherche et l’éducation en Afrique de l’Ouest et du Centre', 'WACREN conçoit et déploie l’infrastructure numérique et en favorise l’adoption au service des communautés de recherche, d’éducation et d’innovation d’Afrique de l’Ouest et du Centre.', 'Nos services'],
    pt: ['Ligar a investigação e a educação na África Ocidental e Central', 'A WACREN concebe e disponibiliza infraestrutura digital e promove a sua adoção pelas comunidades de investigação, educação e inovação da África Ocidental e Central.', 'Os nossos serviços'] } },
  { image: U + '2025/02/blue-optic-fiber-with-ethernet-cable-scaled.jpg', cta: '/network', order: 20, t: {
    en: ['A regional backbone for research and education', 'The WACREN network connects and interconnects national research and education networks (NRENs) in West and Central Africa.', 'Explore the network'],
    fr: ['Une dorsale régionale pour la recherche et l’éducation', 'Le réseau WACREN relie et interconnecte les réseaux nationaux de recherche et d’éducation (NREN) d’Afrique de l’Ouest et du Centre.', 'Découvrir le réseau'],
    pt: ['Uma espinha dorsal regional para a investigação e a educação', 'A rede WACREN liga e interliga as redes nacionais de investigação e educação (NREN) da África Ocidental e Central.', 'Explorar a rede'] } },
  { image: U + '2024/06/WACREN-new-cluster-scaled.jpg', cta: '/services', order: 30, t: {
    en: ['Services for research and education communities', 'From connectivity and identity federation to hosting, security and capacity building.', 'Our services'],
    fr: ['Des services pour les communautés de recherche et d’éducation', 'De la connectivité et de la fédération d’identités à l’hébergement, la sécurité et le renforcement des capacités.', 'Nos services'],
    pt: ['Serviços para as comunidades de investigação e educação', 'Da conectividade e da federação de identidades ao alojamento, à segurança e ao reforço de capacidades.', 'Os nossos serviços'] } },
  { image: U + '2026/07/NgREN-Board-Charts-New-Course-for-Nigerias-Digital-Research-and-Education-Infrastructure-scaled.jpg', cta: '/community/members', order: 40, t: {
    en: ['A community of national research and education networks', 'Members of WACREN play a critical role in the governance and evolution of the organisation.', 'Our members'],
    fr: ['Une communauté de réseaux nationaux de recherche et d’éducation', 'Les membres de WACREN jouent un rôle essentiel dans la gouvernance et l’évolution de l’organisation.', 'Nos membres'],
    pt: ['Uma comunidade de redes nacionais de investigação e educação', 'Os membros da WACREN desempenham um papel essencial na governação e na evolução da organização.', 'Os nossos membros'] } },
  { image: U + '2026/07/LIBSENSE-Ghana-Leads-Workshop-at-the-5th-CARLIGH-International-Conference-.webp', cta: '/programmes', order: 50, t: {
    en: ['Building skills and open science', 'Programmes such as NREN Academy, LIBSENSE and Women in WACREN grow capacity across the region.', 'Our programmes'],
    fr: ['Renforcer les compétences et la science ouverte', 'Des programmes comme NREN Academy, LIBSENSE et Women in WACREN développent les capacités dans toute la région.', 'Nos programmes'],
    pt: ['Desenvolver competências e ciência aberta', 'Programas como a NREN Academy, a LIBSENSE e a Women in WACREN reforçam as capacidades em toda a região.', 'Os nossos programas'] } },
];

let token = '';
async function api(method, path, body) {
  const r = await fetch(API + path, { method, headers: { ...(token ? { authorization: `Bearer ${token}` } : {}), ...(body ? { 'content-type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const json = await r.json().catch(() => null);
  if (!r.ok) throw new Error(`${method} ${path} -> ${r.status} ${JSON.stringify(json)}`);
  return json;
}
const canon = (u) => { try { return decodeURI(u); } catch { return u; } };

token = (await api('POST', '/auth/login', { email: env('ADMIN_EMAIL'), password: env('ADMIN_PASSWORD') })).accessToken;

// media library: original URL -> id
const byLegacy = new Map();
for (let page = 1; ; page++) {
  const r = await api('GET', `/admin/media?limit=100&page=${page}`);
  for (const m of r.data) if (m.legacyUrl) byLegacy.set(canon(m.legacyUrl), m.id);
  if (page >= r.meta.totalPages) break;
}

let created = 0, skipped = 0;
for (const s of SLIDES) {
  const imageId = byLegacy.get(canon(s.image));
  if (!imageId) console.warn(`! image not in the media library, slide will have no photo: ${s.image}`);
  let group;
  for (const locale of ['en', 'fr', 'pt']) {
    const [title, text, ctaLabel] = s.t[locale];
    const existing = (await api('GET', `/admin/hero-slides?locale=${locale}&limit=50`)).data.find((x) => x.title === title);
    if (existing) { group ??= existing.translationGroupId; skipped++; continue; }
    const row = await api('POST', '/admin/hero-slides', { locale, ...(group ? { translationGroupId: group } : {}), title, text, imageId: imageId ?? null, ctaLabel, ctaUrl: s.cta, sortOrder: s.order, status: 'PUBLISHED' });
    group ??= row.translationGroupId;
    created++;
  }
}
console.log(`hero slides: ${created} created, ${skipped} already existed`);
