import Link from 'next/link';
import type { ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import type { Media } from '@/lib/api';
import { lp, type Dict, type Locale } from '@/lib/i18n';

const SITE_HOST = (() => { try { return new URL(process.env.SITE_URL ?? 'http://localhost:3000').host.replace(/^www\./, ''); } catch { return ''; } })();
/** A link to another website (http/https, not this site): these always open in a new tab. */
export function isExternal(href?: string | null): boolean {
  if (!href || !/^https?:\/\//i.test(href)) return false;
  try { return new URL(href).host.replace(/^www\./, '') !== SITE_HOST; } catch { return false; }
}
export const extProps = (href?: string | null) => (isExternal(href) ? { target: '_blank', rel: 'noopener noreferrer' } as const : {});

/** Adds target="_blank" to external links inside CMS HTML (links to this site are left alone). */
export function openExternalInNewTab(html: string): string {
  return html.replace(/<a\s[^>]*>/gi, (tag) => {
    const href = tag.match(/\shref\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    if (!isExternal(href?.[1] ?? href?.[2])) return tag;
    let t = tag.replace(/\s(?:target|rel)\s*=\s*(?:"[^"]*"|'[^']*')/gi, '');
    return t.replace(/>$/, ' target="_blank" rel="noopener noreferrer">');
  });
}

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

export function Container({ children, className, narrow }: { children: ReactNode; className?: string; narrow?: boolean }) {
  return <div className={cx('mx-auto w-full px-4 sm:px-6 lg:px-8', narrow ? 'max-w-3xl' : 'max-w-7xl', className)}>{children}</div>;
}

/**
 * Strips legacy builder wrappers (Beaver Builder fl- modules, Foundation grid and cell layouts,
 * Elementor e-con and elementor containers, page-body and content-main shells) from imported CMS
 * HTML so the content renders inside our design containers with design typography. Semantic tags
 * and their classes (for prose-wacren styling) survive; scripts, styles and comments are dropped.
 */
export function cleanHtml(html: string): string {
  let out = html
    .replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');
  // Unwrap builder/layout divs (keep children). Track each open div on a stack so close tags
  // follow their opener even when kept and dropped divs nest inside each other.
  const WRAPPER = /(?:fl-module|fl-row|fl-col|fl-node-|grid-container|grid-x|grid-padding|grid-margin|cell|content--main|page-body|elementor-widget-container|e-con(?:-inner)?|elementor-section|elementor-container|intro-section|section-header|main-wrap|main-content|widget_|searchform|breadcrumbs-container)/;
  const stack: boolean[] = [];
  out = out.replace(/<div\b[^>]*>|<\/div>/gi, (tag) => {
    if (tag.startsWith('</')) {
      const keep = stack.pop();
      return keep === false ? '' : tag;
    }
    const cls = tag.match(/class\s*=\s*"([^"]*)"/i)?.[1] ?? '';
    const drop = WRAPPER.test(cls);
    stack.push(!drop);
    return drop ? '' : tag;
  });
  return out;
}

/** Renders CMS body HTML inside the page's design containers (design typography via .prose-wacren). */
export function CmsHtml({ html, locale, className }: { html: string; locale: Locale; className?: string }) {
  const cleaned = cleanHtml(html);
  const demoted = cleaned.replace(/<h1(\s|>)/gi, '<h2$1').replace(/<\/h1>/gi, '</h2>');
  const out = openExternalInNewTab(locale === 'en' ? demoted : demoted.replace(/href="\/en(\/|")/g, `href="/${locale}$1`));
  return <div className={cx('prose-wacren', className)} dangerouslySetInnerHTML={{ __html: out }} />;
}

export function Prose({ html, locale, className }: { html: string; locale: Locale; className?: string }) {
  return <CmsHtml html={html} locale={locale} className={className} />;
}

export function Cover({ media, className, contain }: { media?: Media | null; className?: string; contain?: boolean }) {
  if (!media) return <div aria-hidden className={cx('bg-gradient-to-br from-navy to-brand', className)} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={media.url} alt="" loading="lazy" decoding="async" className={cx(contain ? 'object-contain p-4' : 'object-cover', 'h-full w-full', className)} />;
}

export function PageHero({ title, intro, crumbs, locale, d, image }: { title: string; intro?: ReactNode; crumbs?: { label: string; href?: string }[]; locale: Locale; d: Dict; image?: Media | null }) {
  return (
    <div className="relative overflow-hidden bg-navy text-white">
      {image && <div aria-hidden className="absolute inset-0 opacity-25"><Cover media={image} /></div>}
      <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-navy via-navy/90 to-brand/70" />
      <Container className="relative py-12 sm:py-16">
        {crumbs && crumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-4 text-sm text-white/80">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li><Link href={lp(locale)} className="hover:underline">{d.common.home}</Link></li>
              {crumbs.map((c, i) => (
                <li key={i} className="flex items-center gap-1.5"><span aria-hidden>/</span>{c.href ? <Link href={c.href} className="hover:underline">{c.label}</Link> : <span aria-current="page" className="text-white">{c.label}</span>}</li>
              ))}
            </ol>
          </nav>
        )}
        <h1 className="max-w-4xl text-3xl font-bold leading-tight tracking-tight sm:text-4xl">{title}</h1>
        {intro && <p className="mt-3 max-w-3xl text-lg text-white/90">{intro}</p>}
      </Container>
    </div>
  );
}

/** Section header shared with the services showcase: large headline, quiet "Explore all" link. */
export function SectionHead({ title, href, linkLabel, id }: { title: string; href?: string; linkLabel?: string; id?: string }) {
  return (
    <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
      <div><h2 id={id} className="max-w-3xl text-3xl font-semibold leading-[1.12] tracking-tight text-navy sm:text-4xl lg:text-5xl">{title}</h2></div>
      {href && linkLabel && <Link href={href} className="inline-flex min-h-11 shrink-0 items-center gap-2 self-start text-base font-medium text-brand-text hover:underline lg:self-end">{linkLabel}<ChevronRight aria-hidden className="h-4 w-4" /></Link>}
    </div>
  );
}

export function Section({ title, action, children, tone, id, intro, head }: { intro?: string; title?: ReactNode; action?: ReactNode; children: ReactNode; tone?: 'muted'; id?: string; head?: { title: string; href: string; linkLabel: string } }) {
  return (
    <section id={id} className={cx(head ? 'py-16 sm:py-24' : 'py-14 sm:py-20', tone === 'muted' && 'bg-[var(--steadymeet-workspace-secondary)]')}>
      <Container>
        {head && <SectionHead {...head} />}
        {!head && (title || action) && (
          <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
            {title && <div><span aria-hidden className="mb-4 block h-1 w-10 rounded-full bg-brand" /><h2 className="text-2xl font-semibold tracking-tight text-navy sm:text-3xl">{title}</h2>{intro && <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted">{intro}</p>}</div>}
            {action}
          </div>
        )}
        {children}
      </Container>
    </section>
  );
}

export function ButtonLink({ href, children, variant = 'primary', className }: { href: string; children: ReactNode; variant?: 'primary' | 'light' | 'outline'; className?: string }) {
  const v = variant === 'primary' ? 'bg-brand text-white hover:bg-brand-dark' : variant === 'light' ? 'bg-white text-navy hover:bg-sky' : 'border border-line bg-white text-ink hover:border-brand hover:text-brand-text';
  return <Link href={href} {...extProps(href)} className={cx('inline-flex items-center justify-center min-h-11 gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition', v, className)}>{children}</Link>;
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-xl border border-dashed border-line bg-white px-6 py-12 text-center text-muted">{children}</p>;
}

export function Chips({ items, active, hrefOf, allLabel, allHref }: { items: { key: string; label: string }[]; active?: string; hrefOf: (key: string) => string; allLabel: string; allHref: string }) {
  const base = 'inline-flex min-h-10 items-center rounded-full px-4 text-sm font-semibold transition';
  const on = 'bg-navy text-white', off = 'bg-sky text-navy hover:bg-brand hover:text-white';
  return (
    <ul className="mb-5 flex flex-wrap gap-2">
      <li><Link href={allHref} className={cx(base, !active ? on : off)}>{allLabel}</Link></li>
      {items.map((i) => <li key={i.key}><Link href={hrefOf(i.key)} className={cx(base, active === i.key ? on : off)}>{i.label}</Link></li>)}
    </ul>
  );
}

/** Year switcher for archive-style lists: "All" plus one pill per year that has content. */
export function YearTabs({ years, active, hrefOf, allLabel, label }: { years: number[]; active?: number; hrefOf: (year: number | 'all') => string; allLabel: string; label: string }) {
  if (years.length < 2) return null;
  const base = 'inline-flex min-h-10 items-center rounded-full px-4 text-sm font-semibold tabular-nums transition';
  const on = 'bg-navy text-white', off = 'bg-sky text-navy hover:bg-brand hover:text-white';
  return (
    <nav aria-label={label} className="mb-10">
      <ul className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <li className="shrink-0"><Link href={hrefOf('all')} aria-current={active === undefined ? 'true' : undefined} className={cx(base, active === undefined ? on : off)}>{allLabel}</Link></li>
        {years.map((y) => <li key={y} className="shrink-0"><Link href={hrefOf(y)} aria-current={active === y ? 'true' : undefined} className={cx(base, active === y ? on : off)}>{y}</Link></li>)}
      </ul>
    </nav>
  );
}

export function Pager({ page, totalPages, hrefOf, d }: { page: number; totalPages: number; hrefOf: (p: number) => string; d: Dict }) {
  if (totalPages <= 1) return null;
  const pages: (number | '…')[] = [];
  for (let p = 1; p <= totalPages; p++) if (p === 1 || p === totalPages || Math.abs(p - page) <= 1) pages.push(p); else if (pages[pages.length - 1] !== '…') pages.push('…');
  const cell = 'inline-flex h-10 min-w-10 items-center justify-center rounded-lg px-3 text-sm font-semibold';
  return (
    <nav aria-label="Pagination" className="mt-10 flex flex-wrap items-center justify-center gap-1.5">
      {page > 1 && <Link href={hrefOf(page - 1)} rel="prev" className={cx(cell, 'border border-line bg-white hover:border-brand')}>← {d.common.previous}</Link>}
      {pages.map((p, i) => p === '…' ? <span key={`e${i}`} className={cx(cell, 'text-muted')}>…</span> :
        <Link key={p} href={hrefOf(p)} aria-current={p === page ? 'page' : undefined} className={cx(cell, p === page ? 'bg-accent text-white' : 'border border-line bg-white hover:border-brand')}>{p}</Link>)}
      {page < totalPages && <Link href={hrefOf(page + 1)} rel="next" className={cx(cell, 'border border-line bg-white hover:border-brand')}>{d.common.next} →</Link>}
    </nav>
  );
}

export function FallbackNotice({ show, d }: { show: boolean; d: Dict }) {
  if (!show) return null;
  return <p role="note" className="mb-6 rounded-lg bg-sky px-4 py-3 text-sm text-navy">{d.common.englishOnly}</p>;
}
