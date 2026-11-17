import Link from 'next/link';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { type Entry, textOf } from '@/lib/api';
import { lp, type Locale } from '@/lib/i18n';
import { hrefFor } from '@/lib/routes';
import { INDEX_HEADS, type IndexKey, type PanelKey } from '@/lib/indexCopy';
import { Container } from './ui';
import { Illustration, type ArtName } from './Illustrations';

type ServiceKind = 'connectivity' | 'identity' | 'hosting' | 'capacity' | 'noc' | 'performance' | 'security' | 'trustbroker' | 'video' | 'infrastructure' | 'gren' | 'aup';
const ORDER: ServiceKind[] = ['connectivity', 'identity', 'hosting', 'capacity', 'noc', 'performance', 'security', 'trustbroker', 'video'];
const NETWORK_ORDER: ServiceKind[] = ['infrastructure', 'gren', 'aup'];
const HOME_COUNT = 4; // the homepage features the first four; the services page features all
const MATCH: Record<ServiceKind, string> = { connectivity: 'connectivity', identity: 'identity', hosting: 'hosting', capacity: 'capacity', noc: 'operating-centre', performance: 'performance', security: 'security', trustbroker: 'trustbroker', video: 'video', infrastructure: 'infrastructure', gren: 'global-ren', aup: 'acceptable-use' };
const COPY: Record<Locale, { network: { title: string }; title: string; all: string; more: string; learn: string; benefits: Record<ServiceKind, string> }> = {
  en: {
    network: { title: 'A network built to connect.' },
    title: 'Big ideas deserve great connections.', all: 'Explore all services', more: 'More ways to support your network', learn: 'Learn more',
    benefits: { connectivity: 'Your research.\nConnected to the world.', identity: 'One identity.\nMore possibilities.', hosting: 'A reliable home\nfor your digital work.', capacity: 'Build skills.\nGrow possibilities.', noc: 'Always watching.\nAlways ready.', performance: 'See your network.\nImprove it.', security: 'Threats spotted.\nNetworks protected.', trustbroker: 'Trust, built in.\nSecurity, shared.', video: 'Meet anyone.\nAnywhere.', infrastructure: 'Connecting\nthe whole region.', gren: 'One region.\nThe whole world.', aup: 'Clear rules.\nA network you can trust.' },
  },
  fr: {
    network: { title: 'Un réseau conçu pour connecter.' },
    title: 'Les grandes idées méritent de grandes connexions.', all: 'Découvrir tous les services', more: 'D’autres services pour votre réseau', learn: 'En savoir plus',
    benefits: { connectivity: 'Votre recherche.\nConnectée au monde.', identity: 'Une identité.\nPlus de possibilités.', hosting: 'Un hébergement fiable\npour vos projets numériques.', capacity: 'Développez vos compétences.\nOuvrez des perspectives.', noc: 'Toujours vigilant.\nToujours prêt.', performance: 'Voyez votre réseau.\nAméliorez-le.', security: 'Menaces détectées.\nRéseaux protégés.', trustbroker: 'La confiance intégrée.\nLa sécurité partagée.', video: 'Réunissez tout le monde.\nOù que ce soit.', infrastructure: 'Connecter\ntoute la région.', gren: 'Une région.\nLe monde entier.', aup: 'Des règles claires.\nUn réseau de confiance.' },
  },
  pt: {
    network: { title: 'Uma rede feita para ligar.' },
    title: 'Grandes ideias merecem grandes ligações.', all: 'Explorar todos os serviços', more: 'Mais serviços para a sua rede', learn: 'Saiba mais',
    benefits: { connectivity: 'A sua investigação.\nLigada ao mundo.', identity: 'Uma identidade.\nMais possibilidades.', hosting: 'Um alojamento fiável\npara os seus projetos digitais.', capacity: 'Desenvolva competências.\nAbra possibilidades.', noc: 'Sempre atento.\nSempre pronto.', performance: 'Veja a sua rede.\nMelhore-a.', security: 'Ameaças detetadas.\nRedes protegidas.', trustbroker: 'Confiança integrada.\nSegurança partilhada.', video: 'Reúna todos.\nEm qualquer lugar.', infrastructure: 'Ligar\ntoda a região.', gren: 'Uma região.\nO mundo inteiro.', aup: 'Regras claras.\nUma rede de confiança.' },
  },
};

function kindOf(entry: Entry): ServiceKind | undefined {
  const path = entry.path ?? entry.slug ?? '';
  return ORDER.find((kind) => path.includes(MATCH[kind]));
}

/** Decorative, code-native illustrations: no additional image downloads or live metrics. */
function ServiceArt({ kind }: { kind: ServiceKind }) {
  return <div className={`service-art service-art-${kind}`} aria-hidden="true">
    <svg viewBox="0 0 600 260" fill="none" focusable="false">
      {kind === 'connectivity' && <>
        <g stroke="currentColor" strokeWidth="1.5" opacity=".55">
          <circle cx="300" cy="135" r="106" /><ellipse cx="300" cy="135" rx="68" ry="106" /><ellipse cx="300" cy="135" rx="27" ry="106" />
          <ellipse cx="300" cy="135" rx="106" ry="38" /><ellipse cx="300" cy="135" rx="106" ry="78" />
          <path d="M194 135h212M300 29v212M93 191l120-118 158 97 142-81M93 191l197 21L513 89" />
        </g>
        <path d="M93 191Q250-39 513 89M213 73Q321 107 371 170" stroke="currentColor" strokeWidth="3" />
        {[[93,191],[213,73],[371,170],[513,89],[290,212]].map(([x,y]) => <g key={x}><circle cx={x} cy={y} r="13" fill="currentColor" opacity=".14" /><circle cx={x} cy={y} r="4" fill="currentColor" /></g>)}
      </>}
      {kind === 'identity' && <>
        <rect x="121" y="63" width="200" height="133" rx="17" fill="currentColor" opacity=".08" transform="rotate(-12 121 63)" />
        <rect x="168" y="65" width="242" height="151" rx="18" fill="var(--service-art-paper)" stroke="currentColor" strokeOpacity=".25" />
        <circle cx="222" cy="121" r="18" fill="currentColor" opacity=".2" /><path d="M196 167q26-38 52 0" fill="currentColor" opacity=".2" />
        <path d="M269 112h101M269 134h72M269 156h88" stroke="currentColor" strokeWidth="7" strokeLinecap="round" opacity=".18" />
        <circle cx="402" cy="159" r="59" fill="var(--service-art-paper)" stroke="currentColor" strokeOpacity=".2" />
        <path d="M402 121l28 11v25q0 26-28 40-28-14-28-40v-25l28-11z" fill="currentColor" opacity=".12" />
        <path d="m388 158 10 10 19-22" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      </>}
      {kind === 'hosting' && <>
        <ellipse cx="300" cy="237" rx="156" ry="15" fill="currentColor" opacity=".05" />
        {[35,101,167].map((y) => <g key={y}><rect x="171" y={y} width="258" height="55" rx="13" fill="var(--service-art-paper)" stroke="currentColor" strokeOpacity=".22" /><path d={`M195 ${y+18}h110M195 ${y+30}h80M195 ${y+42}h110`} stroke="currentColor" strokeOpacity=".18" strokeWidth="3" strokeLinecap="round" /><circle cx="388" cy={y+28} r="5" fill="currentColor" /><circle cx="405" cy={y+28} r="3" fill="currentColor" opacity=".35" /></g>)}
        <path d="M142 63h-24v132h24M458 63h24v132h-24" stroke="currentColor" strokeOpacity=".25" strokeWidth="2" strokeLinecap="round" />
      </>}
      {kind === 'capacity' && <>
        <rect x="153" y="162" width="80" height="73" rx="12" fill="currentColor" opacity=".12" />
        <rect x="254" y="116" width="80" height="119" rx="12" fill="currentColor" opacity=".2" />
        <rect x="355" y="58" width="80" height="177" rx="12" fill="currentColor" opacity=".32" />
        <circle cx="235" cy="95" r="66" fill="var(--service-art-paper)" />
        <path d="m181 83 54-27 54 27-54 27-54-27zM201 94v30q34 23 68 0V94M289 84v44" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
        <path d="m348 35 26-12 23 12M374 23v37" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity=".5" />
      </>}
      {kind === 'noc' && <>
        <rect x="120" y="50" width="360" height="170" rx="16" fill="var(--service-art-paper)" stroke="currentColor" strokeOpacity=".25" />
        <path d="M150 190h300" stroke="currentColor" strokeOpacity=".2" />
        <path d="M150 165l45-45 40 25 55-70 50 40 60-55" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        {[[195,120],[235,145],[290,75],[340,115],[400,60]].map(([x,y]) => <circle key={x} cx={x} cy={y} r="6" fill="currentColor" />)}
        <circle cx="440" cy="80" r="9" fill="currentColor" opacity=".25" />
        <path d="M260 220h80v14H260z" fill="currentColor" opacity=".18" />
      </>}
      {kind === 'performance' && <>
        <path d="M150 215a150 150 0 0 1 300 0" stroke="currentColor" strokeOpacity=".2" strokeWidth="22" strokeLinecap="round" />
        <path d="M150 215a150 150 0 0 1 220-132" stroke="currentColor" strokeWidth="22" strokeLinecap="round" />
        <path d="M300 215l70-96" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
        <circle cx="300" cy="215" r="14" fill="currentColor" />
        <path d="M205 238h40M355 238h40" stroke="currentColor" strokeOpacity=".3" strokeWidth="4" strokeLinecap="round" />
      </>}
      {kind === 'security' && <>
        <circle cx="300" cy="140" r="104" fill="currentColor" opacity=".07" />
        <circle cx="300" cy="140" r="78" stroke="currentColor" strokeOpacity=".25" strokeDasharray="4 8" strokeWidth="2" />
        <path d="M300 52l72 28v52q0 52-72 86-72-34-72-86V80l72-28z" fill="var(--service-art-paper)" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
        <rect x="270" y="125" width="60" height="48" rx="9" fill="currentColor" opacity=".85" />
        <path d="M280 125v-14a20 20 0 0 1 40 0v14" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
      </>}
      {kind === 'trustbroker' && <>
        <path d="M210 150h180M300 80v70M210 150v50M390 150v50" stroke="currentColor" strokeOpacity=".35" strokeWidth="3" />
        {[[300,70],[210,210],[390,210]].map(([x,y]) => <g key={x}><circle cx={x} cy={y} r="34" fill="var(--service-art-paper)" stroke="currentColor" strokeOpacity=".3" strokeWidth="2" /><circle cx={x} cy={y-6} r="9" fill="currentColor" opacity=".35" /><path d={`M${x-15} ${y+16}q15-24 30 0`} fill="currentColor" opacity=".35" /></g>)}
        <circle cx="300" cy="150" r="30" fill="currentColor" />
        <path d="m287 150 9 10 17-20" stroke="var(--service-art-paper)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      </>}
      {kind === 'video' && <>
        <rect x="150" y="55" width="300" height="170" rx="18" fill="var(--service-art-paper)" stroke="currentColor" strokeOpacity=".25" />
        {[[210,115],[300,115],[390,115],[255,185],[345,185]].map(([x,y]) => <g key={x+'-'+y}><rect x={x-34} y={y-30} width="68" height={y===115?60:56} rx="10" fill="currentColor" opacity=".1" /><circle cx={x} cy={y-6} r="9" fill="currentColor" opacity=".4" /><path d={`M${x-15} ${y+18}q15-22 30 0`} fill="currentColor" opacity=".4" /></g>)}
      </>}
      {kind === 'infrastructure' && <>
        <g stroke="currentColor" strokeOpacity=".4" strokeWidth="2.5" strokeLinecap="round">
          <path d="M300 135L170 80M300 135L430 80M300 135L130 175M300 135L470 175M300 135L230 225M300 135L370 225M170 80L130 175M430 80L470 175M230 225L370 225" />
        </g>
        <circle cx="300" cy="135" r="64" fill="currentColor" opacity=".08" /><circle cx="300" cy="135" r="38" fill="currentColor" opacity=".14" />
        <circle cx="300" cy="135" r="17" fill="currentColor" />
        {[[170,80],[430,80],[130,175],[470,175],[230,225],[370,225]].map(([x,y]) => <g key={x+'-'+y}><circle cx={x} cy={y} r="19" fill="var(--service-art-paper)" stroke="currentColor" strokeOpacity=".3" strokeWidth="2" /><circle cx={x} cy={y} r="7" fill="currentColor" /></g>)}
      </>}
      {kind === 'gren' && <>
        <ellipse cx="300" cy="135" rx="220" ry="62" stroke="currentColor" strokeOpacity=".3" strokeWidth="2" transform="rotate(-18 300 135)" />
        <ellipse cx="300" cy="135" rx="190" ry="48" stroke="currentColor" strokeOpacity=".2" strokeWidth="2" transform="rotate(24 300 135)" />
        <circle cx="300" cy="135" r="78" fill="var(--service-art-paper)" stroke="currentColor" strokeOpacity=".3" strokeWidth="2" />
        <g stroke="currentColor" strokeOpacity=".4" strokeWidth="2"><ellipse cx="300" cy="135" rx="32" ry="78" /><path d="M222 135h156M232 98h136M232 172h136" /></g>
        <circle cx="300" cy="135" r="78" stroke="currentColor" strokeWidth="3.5" />
        {[[100,200],[498,70],[455,205],[148,66]].map(([x,y]) => <g key={x}><circle cx={x} cy={y} r="12" fill="currentColor" opacity=".18" /><circle cx={x} cy={y} r="5" fill="currentColor" /></g>)}
      </>}
      {kind === 'aup' && <>
        <rect x="205" y="30" width="190" height="215" rx="18" fill="var(--service-art-paper)" stroke="currentColor" strokeOpacity=".3" strokeWidth="2" />
        <rect x="231" y="56" width="70" height="10" rx="5" fill="currentColor" opacity=".4" />
        {[96,138,180].map((y) => <g key={y}><circle cx="245" cy={y} r="13" fill="currentColor" opacity=".15" /><path d={`m238 ${y} 5 6 10-12`} stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" /><path d={`M272 ${y}h95`} stroke="currentColor" strokeOpacity=".25" strokeWidth="8" strokeLinecap="round" /></g>)}
        <path d="M231 220h60" stroke="currentColor" strokeOpacity=".2" strokeWidth="6" strokeLinecap="round" />
      </>}
    </svg>
  </div>;
}

function Feature({ entry, kind, locale, copy, small = false }: { entry: Entry; kind: ServiceKind; locale: Locale; copy: (typeof COPY)[Locale]; small?: boolean }) {
  return <Link href={hrefFor('pages', locale, entry)} className={`service-feature service-feature-${kind}${small ? ' service-feature-small' : ''}`}>
    <div className="service-feature-copy"><p className="service-feature-name">{entry.title}</p><h3>{copy.benefits[kind]}</h3><span className="service-feature-link">{copy.learn}<ChevronRight aria-hidden className="h-4 w-4" /></span></div>
    <ServiceArt kind={kind} />
  </Link>;
}

export function ServicesShowcase({ services, locale, hideAll = false }: { services: Entry[]; locale: Locale; hideAll?: boolean }) {
  const copy = COPY[locale];
  // Feature published services only. New CMS entries remain discoverable in the list below.
  const featured = ORDER.slice(0, hideAll ? ORDER.length : HOME_COUNT).flatMap((kind) => {
    const entry = services.find((service) => kindOf(service) === kind);
    return entry ? [{ entry, kind }] : [];
  });
  const featuredIds = new Set(featured.map(({ entry }) => entry.id));
  const more = services.filter((entry) => !featuredIds.has(entry.id));
  return <section id="services" aria-labelledby="services-title" className="services-showcase py-16 sm:py-24">
    <Container>
      <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div><h2 id="services-title" className="max-w-3xl text-3xl font-semibold leading-[1.12] tracking-tight text-navy sm:text-4xl lg:text-5xl">{copy.title}</h2></div>
        {!hideAll && <Link href={lp(locale, '/services')} className="inline-flex min-h-11 shrink-0 items-center gap-2 self-start text-base font-medium text-brand-text hover:underline lg:self-end">{copy.all}<ChevronRight aria-hidden className="h-4 w-4" /></Link>}
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        {featured.slice(0, HOME_COUNT).map(({ entry, kind }) => <Feature key={entry.id} entry={entry} kind={kind} locale={locale} copy={copy} />)}
      </div>
      {featured.length > HOME_COUNT && <div className="mt-5 grid gap-5 md:grid-cols-6">
        {featured.slice(HOME_COUNT).map(({ entry, kind }, i) => <div key={entry.id} className={i < 3 ? 'md:col-span-2 flex' : 'md:col-span-3 flex'}><Feature entry={entry} kind={kind} locale={locale} copy={copy} small /></div>)}
      </div>}
      {more.length > 0 && (hideAll || !featured.length) && <div className="mt-12">
        <h3 className="mb-4 text-xl font-semibold text-navy">{copy.more}</h3>
        <ul className="grid gap-x-10 md:grid-cols-2">{more.map((entry) => <li key={entry.id} className="border-b border-line"><Link href={hrefFor('pages', locale, entry)} className="group flex min-h-20 items-center justify-between gap-6 py-5 text-navy"><div><h4 className="font-medium group-hover:text-brand-text">{entry.title}</h4>{!featured.length && entry.summary && <p className="mt-2 text-sm text-muted">{textOf(entry.summary)}</p>}</div><ArrowRight aria-hidden className="h-4 w-4 shrink-0 text-brand-text transition group-hover:translate-x-1" /></Link></li>)}</ul>
      </div>}
    </Container>
  </section>;
}

/** /network index: the section's pages as the same illustrated panels used for services. */
export function NetworkShowcase({ pages, locale }: { pages: Entry[]; locale: Locale }) {
  const copy = COPY[locale];
  const items = NETWORK_ORDER.flatMap((kind) => {
    const entry = pages.find((p) => (p.path ?? p.slug ?? '').includes(MATCH[kind]));
    return entry ? [{ entry, kind }] : [];
  });
  const ids = new Set(items.map(({ entry }) => entry.id));
  const more = pages.filter((p) => !ids.has(p.id));
  return <section aria-labelledby="network-title" className="services-showcase py-16 sm:py-24">
    <Container>
      <div className="mb-10"><h2 id="network-title" className="max-w-3xl text-3xl font-semibold leading-[1.12] tracking-tight text-navy sm:text-4xl lg:text-5xl">{copy.network.title}</h2></div>
      <div className="grid gap-5 md:grid-cols-3">{items.map(({ entry, kind }) => <div key={entry.id} className="flex"><Feature entry={entry} kind={kind} locale={locale} copy={copy} small /></div>)}</div>
      {more.length > 0 && <ul className="mt-10 grid gap-x-10 md:grid-cols-2">{more.map((entry) => <li key={entry.id} className="border-b border-line"><Link href={hrefFor('pages', locale, entry)} className="group flex min-h-20 items-center justify-between gap-6 py-5 text-navy"><h4 className="font-medium group-hover:text-brand-text">{entry.title}</h4><ArrowRight aria-hidden className="h-4 w-4 shrink-0 text-brand-text transition group-hover:translate-x-1" /></Link></li>)}</ul>}
    </Container>
  </section>;
}

export type PanelItem = { id: string; href: string; title: string; key: PanelKey; tone: ServiceKind; art: ArtName };

/** Header + illustrated panels used by the section index pages (About us, Community, Media centre). */
export function SectionPanels({ items, index, locale }: { items: PanelItem[]; index: IndexKey; locale: Locale }) {
  const c = INDEX_HEADS[locale];
  const head = c.heads[index];
  const three = items.length % 3 === 0;
  return <section aria-labelledby="index-title" className="services-showcase py-16 sm:py-24">
    <Container>
      <div className="mb-10"><h2 id="index-title" className="max-w-3xl text-3xl font-semibold leading-[1.12] tracking-tight text-navy sm:text-4xl lg:text-5xl">{head.title}</h2></div>
      <div className={three ? 'grid gap-5 md:grid-cols-3' : 'grid gap-5 md:grid-cols-2'}>
        {items.map((it) => <div key={it.id} className="flex"><Link href={it.href} className={`service-feature w-full service-feature-${it.tone}${three ? ' service-feature-small' : ''}`}>
          <div className="service-feature-copy"><p className="service-feature-name">{it.title}</p><h3>{c.panels[it.key]}</h3><span className="service-feature-link">{c.learn}<ChevronRight aria-hidden className="h-4 w-4" /></span></div>
          <Illustration name={it.art} tone={it.tone} />
        </Link></div>)}
      </div>
    </Container>
  </section>;
}
