import { ArrowUpRight, ExternalLink } from 'lucide-react';
import type { Entry } from '@/lib/api';
import { textOf } from '@/lib/api';
import type { Locale } from '@/lib/i18n';
import { Container, Cover, Prose, extProps } from './ui';
import { Illustration, type ArtName } from './Illustrations';

const clean = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#8217;|&rsquo;/g, '’').replace(/&#039;|&#39;/g, "'").replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

const COPY: Record<Locale, { visit: string; signup: string; all: string; help: string }> = {
  en: { visit: 'Visit website', signup: 'Sign up', all: 'Browse all lists', help: 'Trouble using the lists? Contact' },
  fr: { visit: 'Visiter le site', signup: 'S’inscrire', all: 'Voir toutes les listes', help: 'Un problème avec les listes ? Écrivez à' },
  pt: { visit: 'Visitar o site', signup: 'Subscrever', all: 'Ver todas as listas', help: 'Problemas com as listas? Contacte' },
};

/** Intro statement of a legacy CMS page (the blockquote, or its first paragraph). */
export function parseLead(html: string): string {
  const head = html.split(/<div id="team-members"|<ul class="sub-menu-grid"/)[0];
  const q = head.match(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/);
  return clean(q ? q[1] : (head.match(/<p[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? ''));
}

/** Website links in the CMS body, keyed by the partner's name. */
export function parsePartnerLinks(html: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of html.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>[\s\S]*?<a href="([^"]+)"[^>]*target="_blank"/g)) out[clean(m[1])] = m[2];
  return out;
}

export function PartnersSection({ page, partners, locale }: { page: Entry | null; partners: Entry[]; locale: Locale }) {
  const c = COPY[locale];
  const html = page ? (typeof page.body === 'string' ? page.body : page.body?.content ?? '') : '';
  const lead = parseLead(html); const links = parsePartnerLinks(html);
  return <section className="services-showcase py-14 sm:py-20"><Container>
    {lead && <p className="max-w-4xl text-xl font-medium leading-snug tracking-tight text-navy sm:text-2xl">{lead}</p>}
    <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {partners.map((p) => {
        const url = links[p.name ?? ''] ?? p.websiteUrl;
        return <li key={p.id} className="flex"><article className="member-card flex w-full flex-col rounded-[1.75rem] bg-sky p-3 max-md:rounded-[1.25rem]">
          <div data-keep-light className="flex aspect-[3/2] items-center justify-center rounded-2xl bg-white p-5">{p.logo ? <Cover media={p.logo} contain /> : <span className="text-lg font-bold text-brand/50">{p.name}</span>}</div>
          <div className="flex flex-1 flex-col px-3 pb-3 pt-5">
            <h3 className="text-xl font-semibold tracking-tight text-navy">{p.name}</h3>
            <p className="mt-3 flex-1 text-[.9375rem] leading-relaxed text-muted">{textOf(p.body)}</p>
            {url && <a href={url} data-link-preview {...extProps(url)} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex min-h-11 items-center gap-1.5 self-start text-[.9375rem] font-medium text-brand-text hover:underline">{c.visit}<ExternalLink aria-hidden className="h-4 w-4" /></a>}
          </div>
        </article></li>;
      })}
    </ul>
  </Container></section>;
}

const TONES = ['infrastructure', 'gren', 'aup', 'performance', 'noc', 'identity'] as const;
const artFor = (t: string): ArtName => /women|wiw/i.test(t) ? 'mlWiw' : /librar/i.test(t) ? 'mlLibraries' : /csirt|secur/i.test(t) ? 'mlCsirts' : /tech/i.test(t) ? 'mlTech' : /communit/i.test(t) ? 'mlCommunity' : 'lists';

/** Mailing lists page: intro, mailman links and one sign-up card per list. */
export function MailingLists({ html, locale }: { html: string; locale: Locale }) {
  const c = COPY[locale];
  const cards = [...html.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>([\s\S]*?)<\/div>\s*<div class="sub-menu-cta">\s*<a href="([^"]+)"/g)].map((m) => ({ title: clean(m[1]), text: clean(m[2]), href: m[3].trim() }));
  const intro = html.split(/<ul class="sub-menu-grid"/)[0];
  const paras = [...intro.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => m[1]);
  const lead = clean(paras[0] ?? '');
  const listinfo = intro.match(/href="(https:\/\/lists\.[^"]+)"/)?.[1];
  const help = clean(paras[1] ?? '').match(/[\w.+-]+@[\w.-]+\.\w+/)?.[0];
  if (!cards.length) return <Container className="py-10"><Prose html={html} locale={locale} /></Container>;
  return <section className="services-showcase py-14 sm:py-20"><Container>
    {lead && <p className="max-w-4xl text-xl font-medium leading-snug tracking-tight text-navy sm:text-2xl">{lead}</p>}
    <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
      {listinfo && <a href={listinfo} data-link-preview target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 text-base font-medium text-brand-text hover:underline">{c.all}<ArrowUpRight aria-hidden className="h-4 w-4" /></a>}
      {help && <p className="text-sm text-muted">{c.help} <a className="font-medium text-brand-text hover:underline" href={`mailto:${help}`}>{help}</a></p>}
    </div>
    <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {cards.map((card, i) => { const tone = TONES[i % TONES.length]; return <li key={card.href} className="flex">
        <a href={card.href} data-link-preview target="_blank" rel="noopener noreferrer" className={`service-feature service-feature-small service-feature-${tone} w-full`}>
          <div className="service-feature-copy"><h3 className="!whitespace-normal">{card.title}</h3><p className="mx-auto mt-3 max-w-xs text-[.9375rem] leading-relaxed opacity-80 md:min-h-[7.5rem]">{card.text}</p><span className="service-feature-link">{c.signup}<ArrowUpRight aria-hidden className="h-4 w-4" /></span></div>
          <Illustration name={artFor(card.title)} tone={tone} />
        </a></li>; })}
    </ul>
  </Container></section>;
}
