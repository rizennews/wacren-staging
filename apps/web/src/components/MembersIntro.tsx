import { Mail } from 'lucide-react';
import type { Locale } from '@/lib/i18n';
import { Container, Prose } from './ui';

const COPY: Record<Locale, { nren: string; premium: string; eligible: string; cta: string }> = {
  en: { nren: 'NREN members', premium: 'Premium associate members', eligible: 'We offer membership to organisations in education and research. Not sure if yours is eligible?', cta: 'Email the secretariat' },
  fr: { nren: 'Membres NREN', premium: 'Membres associés premium', eligible: 'Nous proposons l’adhésion aux organisations d’éducation et de recherche. Vous ne savez pas si la vôtre est éligible ?', cta: 'Écrire au secrétariat' },
  pt: { nren: 'Membros NREN', premium: 'Membros associados premium', eligible: 'Oferecemos adesão a organizações de educação e investigação. Não tem a certeza de que a sua é elegível?', cta: 'Escrever ao secretariado' },
};

const text = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#8217;|&rsquo;/g, '’').replace(/&#039;|&#39;/g, "'").replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const items = (block: string) => [...block.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map((m) => text(m[1])).filter(Boolean);

/** Reads the editable intro of the CMS "community/members" page (everything before its legacy logo grid). */
export function parseMembersIntro(html: string) {
  const intro = html.split(/<div id="team-members"/)[0];
  const lead = intro.match(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/);
  const ol = intro.match(/<ol[^>]*>([\s\S]*?)<\/ol>/);
  const ul = intro.match(/<ul[^>]*>([\s\S]*?)<\/ul>/);
  const email = intro.match(/mailto:([^"']+)/)?.[1];
  const nren = ol ? items(ol[1]) : [];
  const premium = ul ? items(ul[1]) : [];
  return { intro, lead: lead ? text(lead[1]) : '', nren, premium, email };
}

function ListCard({ title, list, tone, numbered }: { title: string; list: string[]; tone: 'nren' | 'premium'; numbered?: boolean }) {
  return <div className={`member-panel member-panel-${tone}`}>
    <div className="mb-5 flex items-baseline justify-between gap-4"><h3 className="text-2xl font-semibold tracking-tight">{title}</h3><span className="text-sm font-semibold opacity-70">{list.length}</span></div>
    <ul className={`grid gap-x-8 gap-y-2.5 text-[.9375rem] leading-snug ${list.length > 8 ? 'sm:grid-cols-2' : ''}`}>
      {list.map((n, i) => <li key={n} className="flex gap-3 border-b border-current/10 pb-2.5">{numbered && <span aria-hidden className="w-5 shrink-0 text-right text-xs font-semibold tabular-nums opacity-55">{i + 1}</span>}<span>{n}</span></li>)}
    </ul>
  </div>;
}

export function MembersIntro({ html, locale }: { html: string; locale: Locale }) {
  const c = COPY[locale];
  const p = parseMembersIntro(html);
  // Unrecognised content: show it as the CMS stored it rather than hiding it.
  if (!p.lead && !p.nren.length) return <Container className="pt-10"><Prose html={p.intro} locale={locale} /></Container>;
  return <section className="services-showcase py-14 sm:py-20">
    <Container>
      {p.lead && <p className="max-w-4xl text-xl font-medium leading-snug tracking-tight text-navy sm:text-2xl">{p.lead}</p>}
      <div className="mt-10 grid items-start gap-5 lg:grid-cols-2">
        {p.nren.length > 0 && <ListCard title={c.nren} list={p.nren} tone="nren" numbered />}
        {p.premium.length > 0 && <ListCard title={c.premium} list={p.premium} tone="premium" />}
      </div>
      {p.email && <div className="mt-5 flex flex-col items-start justify-between gap-5 rounded-[1.75rem] bg-navy p-7 text-white sm:flex-row sm:items-center sm:p-9">
        <p className="max-w-2xl text-lg leading-snug">{c.eligible}</p>
        <a href={`mailto:${p.email}`} className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-navy hover:bg-sky"><Mail aria-hidden className="h-4 w-4" />{c.cta}</a>
      </div>}
    </Container>
  </section>;
}
