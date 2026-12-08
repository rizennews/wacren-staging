import fs from 'node:fs';
import path from 'node:path';
import { list } from '@/lib/api';
import { getDict, type Locale } from '@/lib/i18n';
import { GovernanceTabs } from './GovernanceTabs';
import type { SecretariatMember } from './SecretariatGrid';
import { Container } from './ui';

function readScrapedDir(
  folder: 'directors' | 'team_member',
  requiredTerm?: string,
): SecretariatMember[] {
  const candidates = [
    path.resolve(process.cwd(), `../../migration/data/raw/${folder}`),
    path.resolve(process.cwd(), `migration/data/raw/${folder}`),
  ];
  const dir = candidates.find((d) => fs.existsSync(d));
  if (!dir) return [];

  try {
    const files = fs
      .readdirSync(dir)
      .filter((f) => f.endsWith('.json'))
      .sort();
    const out: SecretariatMember[] = [];
    for (const file of files) {
      const raw = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
      if (requiredTerm) {
        const terms: string[] = Array.isArray(raw.terms) ? raw.terms : [];
        if (!terms.includes(requiredTerm)) continue;
      }
      const html = String(raw.html ?? '');
      const paras = Array.from(html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi))
        .map((m) => m[1].replace(/<[^>]+>/g, '').trim())
        .filter((t) => t.length > 40);
      out.push({
        id: String(raw.slug ?? file),
        name: String(raw.title ?? raw.slug ?? ''),
        position: folder === 'directors' ? 'Board of Directors' : 'Past Board Member',
        photo: raw.featuredImage ?? raw.ogImage ?? null,
        bioHtml:
          paras.length > 0
            ? paras.map((p) => `<p>${p}</p>`).join('')
            : undefined,
      });
    }
    return out;
  } catch {
    return [];
  }
}

export async function Governance({
  locale,
  current = true,
}: {
  locale: Locale;
  current?: boolean;
}) {
  const d = getDict(locale);
  const emptyList = { data: [], meta: { page: 1, limit: 50, total: 0, totalPages: 1 } };

  const [boardRes, pastRes] = await Promise.all([
    list('directors', locale, { current: 'true', limit: 50 }).catch(() => emptyList),
    list('team', locale, { group: 'governance', limit: 100 }).catch(() => emptyList),
  ]);

  const currentBoard: SecretariatMember[] =
    boardRes.data.length > 0
      ? boardRes.data.map((p) => ({
          id: String(p.id),
          name: p.name ?? p.title ?? '',
          position: p.position ?? 'Board of Directors',
          photo: p.photo?.url ?? p.coverImage?.url ?? null,
          bioHtml: typeof p.body === 'string' ? p.body : undefined,
        }))
      : readScrapedDir('directors');

  const pastBoard: SecretariatMember[] =
    pastRes.data.length > 0
      ? pastRes.data.map((p) => ({
          id: String(p.id),
          name: p.name ?? p.title ?? '',
          position: p.position ?? 'Past Board Member',
          photo: p.photo?.url ?? p.coverImage?.url ?? null,
          bioHtml: typeof p.body === 'string' ? p.body : undefined,
        }))
      : readScrapedDir('team_member', 'team_member_category-governance');

  return (
    <>
      <section className="relative overflow-x-clip bg-gradient-to-br from-[#002642] via-[#00395e] to-[#0072bc] pb-20 pt-28 text-white sm:pb-28 sm:pt-36">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(45rem_24rem_at_80%_10%,rgba(124,196,242,0.22),transparent)]"
        />
        <Container className="relative text-center">
          <h1 className="mx-auto max-w-3xl text-balance text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            {current ? d.nav.governance : d.people.pastBoard}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-relaxed text-white/85 sm:text-lg">
            Meet the current and past members of the WACREN Board of Directors guiding regional research and education networking.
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
        <GovernanceTabs
          currentBoard={currentBoard}
          pastBoard={pastBoard}
          currentLabel={d.people.board}
          pastLabel={d.people.pastBoard}
          initialTab={current ? 'current' : 'past'}
        />
      </Container>
    </>
  );
}
