import fs from 'node:fs';
import path from 'node:path';

export interface ScrapedJob {
  slug: string;
  title: string;
  team: string;
  location: string;
  body: string;
  closesAt: string | null;
  publishedAt: string | null;
  open: boolean;
}

function inferTeam(title: string): string {
  if (/accountant|finance/i.test(title)) return 'Finance & Administration';
  if (/communications|marketing/i.test(title)) return 'Communications & Marketing';
  if (/noc|sysops|network|engineer/i.test(title)) return 'Network & Systems Operations';
  if (/consultant|board|governance/i.test(title)) return 'Governance & Consulting';
  return 'Secretariat';
}

export function readScrapedJobs(): ScrapedJob[] {
  const candidates = [
    path.resolve(process.cwd(), '../../migration/data/import-preview/jobs.json'),
    path.resolve(process.cwd(), 'migration/data/import-preview/jobs.json'),
  ];
  const file = candidates.find((f) => fs.existsSync(f));
  if (!file) return [];

  try {
    const rows = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (!Array.isArray(rows)) return [];
    const now = Date.now();
    return rows.map((r) => {
      const closesAt = r.closesAt ? String(r.closesAt) : null;
      const open = !closesAt || new Date(closesAt).getTime() >= now;
      return {
        slug: String(r.slug ?? ''),
        title: String(r.title ?? ''),
        team: inferTeam(String(r.title ?? '')),
        location: 'Accra, Ghana',
        body: String(r.body ?? ''),
        closesAt,
        publishedAt: r.publishedAt ? String(r.publishedAt) : null,
        open,
      };
    });
  } catch {
    return [];
  }
}

export function getScrapedJobBySlug(slug: string): ScrapedJob | undefined {
  return readScrapedJobs().find((j) => j.slug === slug.toLowerCase());
}
