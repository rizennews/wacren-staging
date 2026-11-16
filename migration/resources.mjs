// (run listings.mjs first) Finds the downloadable file for each `resource` entry.
// The single resource pages have no file link, so we (1) read the "Download" buttons on /media-centre/resources
// and (2) fall back to the WordPress media library search by title. Output: data/resource-files.json
import { readdir, readFile, writeFile, mkdir, access } from 'node:fs/promises';
import path from 'node:path';

const RAW = path.resolve('data/raw');
const OUT = path.resolve('data');
const UA = { 'user-agent': 'Mozilla/5.0 (WACREN-migration)' };
const norm = (s) => s.toLowerCase().replace(/&amp;|&#8211;|&#038;/g, '').replace(/[^a-z0-9]+/g, '');

const cheerio = await import('cheerio');
const buttons = new Map();
for (const f of (await readdir(path.join(OUT, 'listings'))).filter((x) => x.startsWith('resources-'))) {
  const $ = cheerio.load(await readFile(path.join(OUT, 'listings', f), 'utf8'));
  $('a.resource-button').each((_, a) => {
    const title = $(a).find('.panel--title').text().trim();
    const url = ($(a).attr('href') || '').trim();
    if (title && url) buttons.set(norm(title), { url, method: 'listing-button' });
  });
}

const resources = [];
for (const f of await readdir(path.join(RAW, 'resource'))) resources.push(JSON.parse(await readFile(path.join(RAW, 'resource', f), 'utf8')));

const result = {};
for (const r of resources) {
  const hit = buttons.get(norm(r.title));
  if (hit) { result[r.slug] = hit; continue; }
  // media library search
  const words = r.title.replace(/[^\p{L}\p{N} ]/gu, ' ').split(/\s+/).filter((w) => w.length > 2).slice(0, 6).join(' ');
  const res = await fetch(`https://wacren.net/wp-json/wp/v2/media?search=${encodeURIComponent(words)}&per_page=20&_fields=source_url,mime_type,title,slug`, { headers: UA });
  const items = res.ok ? await res.json() : [];
  const docs = items.filter((m) => !m.mime_type.startsWith('image/'));
  const t = norm(r.title);
  const best = docs.find((m) => norm(m.title.rendered) === t) ?? docs.find((m) => norm(m.title.rendered).includes(t) || t.includes(norm(m.title.rendered)));
  if (best) result[r.slug] = { url: best.source_url, method: 'media-search', mediaTitle: best.title.rendered };
  else result[r.slug] = { url: null, method: 'not-found', candidates: docs.map((m) => m.source_url).slice(0, 3) };
  await new Promise((x) => setTimeout(x, 200));
}

// download found files into data/media so the importer can upload them
let downloaded = 0;
for (const v of Object.values(result)) {
  if (!v.url) continue;
  const m = v.url.match(/\/wp-content\/uploads\/(.+)$/);
  if (!m) { v.external = true; continue; }
  const dest = path.join(OUT, 'media', decodeURIComponent(m[1]));
  if (await access(dest).then(() => true, () => false)) continue;
  const r = await fetch(v.url, { headers: UA });
  if (!r.ok) { v.downloadFailed = r.status; continue; }
  await mkdir(path.dirname(dest), { recursive: true });
  await writeFile(dest, Buffer.from(await r.arrayBuffer()));
  downloaded++;
}
await writeFile(path.join(OUT, 'resource-files.json'), JSON.stringify(result, null, 1));
const by = {};
for (const v of Object.values(result)) by[v.method] = (by[v.method] || 0) + 1;
console.log(`resources: ${resources.length}`, by, `downloaded ${downloaded}`);
for (const [slug, v] of Object.entries(result)) if (!v.url) console.log('  NO FILE:', slug);
