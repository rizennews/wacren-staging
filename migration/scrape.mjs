// Crawls wacren.net (EN) via the WP sitemaps and saves every page/entry as JSON.
// Usage: node scrape.mjs [--limit N] [--type news]
import * as cheerio from 'cheerio';
import { mkdir, writeFile, readFile, access } from 'node:fs/promises';
import path from 'node:path';

const BASE = 'https://wacren.net';
const OUT = path.resolve('data/raw');
const UA = 'Mozilla/5.0 (WACREN-migration)';
const args = process.argv.slice(2);
const limit = Number(args[args.indexOf('--limit') + 1]) || Infinity;
const onlyType = args.includes('--type') ? args[args.indexOf('--type') + 1] : null;
const CONCURRENCY = 4;
const force = args.includes('--force');

const get = async (url, tries = 3) => {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { 'user-agent': UA }, redirect: 'follow' });
      if (r.ok) return await r.text();
      if (r.status === 404) return null;
    } catch {}
    await new Promise((r) => setTimeout(r, 1000 * (i + 1)));
  }
  return null;
};

const exists = (p) => access(p).then(() => true, () => false);

async function listUrls() {
  const idx = await get(`${BASE}/wp-sitemap.xml`);
  const maps = [...idx.matchAll(/<loc>([^<]+)/g)].map((m) => m[1]);
  const items = [];
  for (const m of maps) {
    const type = m.match(/\/([^/]+)-sitemap\.xml/)[1];
    if (onlyType && type !== onlyType) continue;
    const xml = await get(m);
    if (!xml) { console.warn('skip sitemap', m); continue; }
    const urls = [...new Set([...xml.matchAll(/<loc>([^<]+)/g)].map((x) => x[1].replace(/&amp;/g, '&')))];
    urls.filter((u) => u.includes('/en/')).forEach((url) => items.push({ type, url }));
  }
  return items;
}

function extract(html, { type, url }) {
  const $ = cheerio.load(html);
  const ld = [];
  $('script.yoast-schema-graph').each((_, el) => {
    try { ld.push(...(JSON.parse($(el).text())['@graph'] || [])); } catch {}
  });
  const pageNode = ld.find((n) => ['WebPage', 'Article', 'NewsArticle', 'CollectionPage'].includes([n['@type']].flat()[0])) || {};
  const article = $('article.main-content').first();
  const body =
    $('.blog-post__content').first().html() ??
    ($('.elementor').length ? $('.elementor').first().html() : null) ??
    $('main#main-content').html();
  const tags = $('a[rel="tag"]').map((_, a) => ({ name: $(a).text().trim(), url: $(a).attr('href') })).get();
  const media = new Set();
  const scope = $('.blog-post__content').length ? $('.blog-post__content') : $('.elementor').length ? $('.elementor') : $('main#main-content');
  scope.find('img[src], a[href], source[src]').each((_, el) => {
    const v = $(el).attr('src') || $(el).attr('href') || '';
    if (/\/wp-content\/uploads\//.test(v)) media.add(v.split('?')[0]);
  });
  const og = $('meta[property="og:image"]').attr('content');
  if (og) media.add(og.split('?')[0]);
  const heroImage = ($('.sub-hero__image').first().attr('style') || '').match(/url\(['"]?([^'")]+)/)?.[1] || null;
  const featuredImage = $('.blog-post__image img').first().attr('src') || null;
  for (const u of [heroImage, featuredImage]) if (u && /\/wp-content\/uploads\//.test(u)) media.add(u.split('?')[0]);
  const articleClass = article.attr('class') || '';
  // taxonomy terms are encoded as CSS classes, e.g. "member_category-partners", "resource_category-brand-guide"
  const terms = [...articleClass.matchAll(/(?:^|\s)((?:member_category|team_member_category|resource_category|newsletter_issue|category|tag)-[\w-]+)/g)].map((m) => m[1]);
  const slug = url.replace(/\/$/, '').split('/').pop();
  return {
    type,
    url,
    path: new URL(url).pathname,
    slug,
    wpId: Number((article.attr('id') || '').replace('post-', '')) || null,
    title: $('h1.page-header').first().text().trim() || $('meta[property="og:title"]').attr('content') || '',
    description: $('meta[name="description"]').attr('content') || null,
    ogImage: $('meta[property="og:image"]').attr('content') || null,
    publishedAt: pageNode.datePublished || $('meta[property="article:published_time"]').attr('content') || null,
    modifiedAt: pageNode.dateModified || $('meta[property="article:modified_time"]').attr('content') || null,
    template: ($('body').attr('class') || '').match(/page-template-[\w-]+/)?.[0] || null,
    tags,
    terms,
    heroImage,
    featuredImage,
    html: body,
    media: [...media],
    alternates: $('link[rel="alternate"][hreflang]').map((_, l) => ({ lang: $(l).attr('hreflang'), url: $(l).attr('href') })).get(),
  };
}

const items = (await listUrls()).slice(0, limit);
console.log(`${items.length} URLs`);
let done = 0, failed = [];
const queue = [...items];
await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
  while (queue.length) {
    const it = queue.shift();
    const slug = new URL(it.url).pathname.replace(/^\/en\/?|\/$/g, '').replace(/\//g, '__') || 'home';
    const file = path.join(OUT, it.type, `${slug}.json`);
    if (!force && (await exists(file))) { done++; continue; }
    const html = await get(it.url);
    if (!html) { failed.push(it.url); continue; }
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, JSON.stringify(extract(html, it), null, 1));
    if (++done % 25 === 0) console.log(`${done}/${items.length}`);
    await new Promise((r) => setTimeout(r, 150));
  }
}));
await mkdir(OUT, { recursive: true });
await writeFile(path.join(OUT, '_failed.json'), JSON.stringify(failed, null, 1));
console.log(`done ${done}, failed ${failed.length}`);
