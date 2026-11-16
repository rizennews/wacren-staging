// Downloads the paginated /media-centre/resources listing, which holds the file download buttons the single
// resource pages lack. Stops when a page adds no new items.
import { writeFile, mkdir } from 'node:fs/promises';
import * as cheerio from 'cheerio';
const UA = { 'user-agent': 'Mozilla/5.0 (WACREN-migration)' };
await mkdir('data/listings', { recursive: true });
for (const [name, sel] of [['resources', 'a.resource-button']]) {
  const seen = new Set();
  for (let n = 1; n <= 30; n++) {
    const url = `https://wacren.net/en/media-centre/${name}/${n > 1 ? `page/${n}/` : ''}`;
    const r = await fetch(url, { headers: UA });
    if (!r.ok) break;
    const html = await r.text();
    const $ = cheerio.load(html);
    const keys = $(sel).map((_, a) => ($(a).attr('href') || '').trim()).get();
    const fresh = keys.filter((k) => !seen.has(k));
    if (!fresh.length) break;
    fresh.forEach((k) => seen.add(k));
    await writeFile(`data/listings/${name}-${n}.html`, html);
    console.log(name, 'page', n, 'new items', new Set(fresh).size);
    await new Promise((x) => setTimeout(x, 300));
  }
}
