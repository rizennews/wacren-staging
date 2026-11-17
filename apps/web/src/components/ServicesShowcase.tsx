import Link from 'next/link';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { type Entry, textOf } from '@/lib/api';
import { getDict, lp, type Locale } from '@/lib/i18n';
import { hrefFor } from '@/lib/routes';
import { Container } from './ui';

type ServiceKind = 'connectivity' | 'identity' | 'hosting' | 'capacity';
const ORDER: ServiceKind[] = ['connectivity', 'identity', 'hosting', 'capacity'];
const COPY: Record<Locale, { title: string; all: string; more: string; learn: string; benefits: Record<ServiceKind, string> }> = {
  en: {
    title: 'Big ideas deserve great connections.', all: 'Explore all services', more: 'More ways to support your network', learn: 'Learn more',
    benefits: { connectivity: 'Your research.\nConnected to the world.', identity: 'One identity.\nMore possibilities.', hosting: 'A reliable home\nfor your digital work.', capacity: 'Build skills.\nGrow possibilities.' },
  },
  fr: {
    title: 'Les grandes idées méritent de grandes connexions.', all: 'Découvrir tous les services', more: 'D’autres services pour votre réseau', learn: 'En savoir plus',
    benefits: { connectivity: 'Votre recherche.\nConnectée au monde.', identity: 'Une identité.\nPlus de possibilités.', hosting: 'Un hébergement fiable\npour vos projets numériques.', capacity: 'Développez vos compétences.\nOuvrez des perspectives.' },
  },
  pt: {
    title: 'Grandes ideias merecem grandes ligações.', all: 'Explorar todos os serviços', more: 'Mais serviços para a sua rede', learn: 'Saiba mais',
    benefits: { connectivity: 'A sua investigação.\nLigada ao mundo.', identity: 'Uma identidade.\nMais possibilidades.', hosting: 'Um alojamento fiável\npara os seus projetos digitais.', capacity: 'Desenvolva competências.\nAbra possibilidades.' },
  },
};

function kindOf(entry: Entry): ServiceKind | undefined {
  const path = entry.path ?? entry.slug ?? '';
  return ORDER.find((kind) => path.includes(kind));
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
    </svg>
  </div>;
}

export function ServicesShowcase({ services, locale }: { services: Entry[]; locale: Locale }) {
  const d = getDict(locale);
  const copy = COPY[locale];
  // Feature published services only. New CMS entries remain discoverable in the list below.
  const featured = ORDER.flatMap((kind) => {
    const entry = services.find((service) => kindOf(service) === kind);
    return entry ? [{ entry, kind }] : [];
  });
  const featuredIds = new Set(featured.map(({ entry }) => entry.id));
  const more = services.filter((entry) => !featuredIds.has(entry.id));
  return <section id="services" aria-labelledby="services-title" className="services-showcase py-16 sm:py-24">
    <Container>
      <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div><p className="mb-3 text-base font-semibold text-brand-text">{d.home.whatWeDo}</p><h2 id="services-title" className="max-w-3xl text-3xl font-semibold leading-[1.12] tracking-tight text-navy sm:text-4xl lg:text-5xl">{copy.title}</h2></div>
        <Link href={lp(locale, '/services')} className="inline-flex min-h-11 shrink-0 items-center gap-2 self-start text-base font-medium text-brand-text hover:underline lg:self-end">{copy.all}<ChevronRight aria-hidden className="h-4 w-4" /></Link>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        {featured.map(({ entry, kind }) => <Link key={entry.id} href={hrefFor('pages', locale, entry)} className={`service-feature service-feature-${kind}`}>
          <div className="service-feature-copy"><p className="service-feature-name">{entry.title}</p><h3>{copy.benefits[kind]}</h3><span className="service-feature-link">{copy.learn}<ChevronRight aria-hidden className="h-4 w-4" /></span></div>
          <ServiceArt kind={kind} />
        </Link>)}
      </div>
      {more.length > 0 && <div className="mt-12">
        <h3 className="mb-4 text-xl font-semibold text-navy">{copy.more}</h3>
        <ul className="grid gap-x-10 md:grid-cols-2">{more.map((entry) => <li key={entry.id} className="border-b border-line"><Link href={hrefFor('pages', locale, entry)} className="group flex min-h-20 items-center justify-between gap-6 py-5 text-navy"><div><h4 className="font-medium group-hover:text-brand-text">{entry.title}</h4>{!featured.length && entry.summary && <p className="mt-2 text-sm text-muted">{textOf(entry.summary)}</p>}</div><ArrowRight aria-hidden className="h-4 w-4 shrink-0 text-brand-text transition group-hover:translate-x-1" /></Link></li>)}</ul>
      </div>}
    </Container>
  </section>;
}
