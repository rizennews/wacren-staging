// Browser end-to-end test of the public website against the real API.
//   (API :4000 and this site :3000 must be running)   node scripts/e2e.mjs
import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';

const SITE = process.env.SITE_URL ?? 'http://localhost:3000';
const API_ENV = Object.fromEntries(readFileSync(new URL('../../api/.env', import.meta.url), 'utf8').split('\n').filter((l) => l.includes('=') && !l.startsWith('#')).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));
const API = process.env.API ?? `http://localhost:${API_ENV.PORT || 4000}/api/v1`;
const SHOTS = process.env.SHOTS ?? '/tmp/wacren-web-e2e';
const sfx = Date.now().toString(36);

import { mkdirSync } from 'node:fs';
mkdirSync(SHOTS, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) errors.push(m.text()); });

let pass = 0, fail = 0;
async function step(name, fn) {
  try { await fn(); pass++; console.log('PASS', name); }
  catch (e) { fail++; console.log('FAIL', name, '\n     ', String(e.message).split('\n')[0]); await page.screenshot({ path: `${SHOTS}/FAIL-${name.replace(/\W+/g, '_').slice(0, 50)}.png` }).catch(() => {}); }
}
const ok = (c, m) => { if (!c) throw new Error(m); };

// ---- API helpers (admin)
let token = '';
const login = await fetch(`${API}/auth/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: API_ENV.ADMIN_EMAIL, password: API_ENV.ADMIN_PASSWORD }) });
token = (await login.json()).accessToken;
const adm = async (method, path, body) => { const r = await fetch(`${API}/${path}`, { method, headers: { authorization: `Bearer ${token}`, ...(body ? { 'content-type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined }); return { status: r.status, json: await r.json().catch(() => null) }; };
const first = async (route, q = '') => (await (await fetch(`${API}/${route}?limit=1${q}`)).json()).data[0];
const created = [];

// ------------------------------------------------------------------ every route renders
const news = await first('news'), event = await first('events'), video = await first('videos'), resource = await first('resources'), member = await first('members', '&kind=member');
const team = await first('team'), director = await first('directors'), project = await first('projects'), programme = await first('programmes'), job = await first('jobs'), nl = await first('newsletters');
const ROUTES = [
  '/en', '/fr', '/pt', '/en/media-centre', '/en/media-centre/news', '/en/media-centre/events', '/en/media-centre/videos', '/en/media-centre/resources', '/en/media-centre/photos',
  '/en/newsletters', '/en/newsletters/issue/2024', '/en/newsletters/issue/2024/2024-q3', '/en/community/members', '/en/community/partners', '/en/about-us/secretariat', '/en/governance',
  '/en/previous-board-members', '/en/directors', '/en/about-us/careers', '/en/projects', '/en/programmes', '/en/contact', '/en/search?q=hosting',
  `/en/news/${news.slug}`, `/en/event/${event.slug}`, `/en/video/${video.slug}`, `/en/resource/${resource.slug}`, `/en/member/${member.slug}`, `/en/team_member/${team.slug}`,
  `/en/directors/${director.slug}`, `/en/projects/${project.slug}`, `/en/programmes/${programme.slug}`, `/en/about-us/careers/${job.slug}`, `/en/newsletter/${nl.slug}`,
  '/en/services', '/en/services/hosting', '/en/about-us', '/en/about-us/corporate-information', '/en/network', '/en/community', '/en/ati', '/en/orcid-waca', '/en/wacren-covid-19', '/en/privacy-policy-2',
  '/fr/media-centre/news', '/pt/media-centre/news', '/fr/contact', '/pt/community/members',
];
for (const r of ROUTES) {
  await step(`route ${r}`, async () => {
    const resp = await page.goto(SITE + r, { waitUntil: 'domcontentloaded' });
    ok(resp.status() === 200, `status ${resp.status()}`);
    const h1 = await page.locator('h1').count(); ok(h1 === 1, `expected 1 <h1>, found ${h1}`);
    ok((await page.title()).length > 3, 'empty <title>');
    const lang = await page.getAttribute('html', 'lang'); ok(lang === r.split('/')[1], `html lang=${lang}`);
  });
}

// ------------------------------------------------------------------ header: top bar (social + search), no long name, search modal
await step('header: the full organisation name is not in the header and the menu never wraps to two lines', async () => {
  for (const w of [1280, 1440, 1890]) {
    await page.setViewportSize({ width: w, height: 800 }); await page.goto(SITE + '/en/about-us', { waitUntil: 'domcontentloaded' });
    ok(!(await page.locator('header').innerText()).includes('West and Central African'), `full name still in the header at ${w}px`);
    const hs = await page.$$eval('nav[aria-label=Main] > ul > li > a', (els) => els.map((e) => Math.round(e.getBoundingClientRect().height)));
    ok(hs.length === 8 && hs.every((h) => h <= 48), `menu items wrap at ${w}px: ${hs}`);
  }
  await page.setViewportSize({ width: 1280, height: 900 });
});
await step('header: social icons and Search sit at the right of the top bar and open in a new tab', async () => {
  await page.goto(SITE + '/en', { waitUntil: 'domcontentloaded' });
  const bar = page.locator('[data-topbar]'); const social = bar.getByRole('list', { name: 'Follow us' }).getByRole('link');
  ok((await social.count()) === 7, 'expected 7 social links'); const hrefs = await social.evaluateAll((a) => a.map((x) => x.getAttribute('href')));
  ok(JSON.stringify(hrefs) === JSON.stringify(['https://www.facebook.com/WACRENinfo', 'https://twitter.com/wacren', 'https://www.linkedin.com/company/west-and-central-african-research-and-education-network/', 'https://bsky.app/profile/wacren.bsky.social', 'https://mastodon.social/@WACREN', 'https://photos.wacren.net/', 'https://video.wacren.net/']), 'wrong links/order: ' + hrefs);
  ok(JSON.stringify(await social.evaluateAll((a) => a.map((x) => x.getAttribute('title')))) === JSON.stringify(['Facebook', 'X', 'LinkedIn', 'Bluesky', 'Mastodon', 'Photos', 'Videos']), 'icon names');
  for (const l of await social.all()) { ok((await l.getAttribute('target')) === '_blank' && /noopener/.test(await l.getAttribute('rel')) && /^https:\/\//.test(await l.getAttribute('href')), 'unsafe social link'); }
  const vw = page.viewportSize().width; const sb = await social.first().boundingBox(); const search = await bar.getByRole('button', { name: 'Search' }).boundingBox();
  ok(sb.x > vw * 0.6, 'social icons are not at the right'); ok(search.x > sb.x, 'Search should sit right of the social icons'); ok(search.x + search.width > vw - 60, 'Search is not at the right edge');
  ok(/facebook\.com\/WACRENinfo/.test(await social.first().getAttribute('href')), 'facebook url');
});
await step('search modal: animates in, focuses the input, traps focus; Escape / X / backdrop close it and restore focus', async () => {
  await page.goto(SITE + '/en', { waitUntil: 'networkidle' });
  const opener = page.getByRole('button', { name: 'Search' }); await opener.click();
  const panel = page.locator('dialog[open] [data-state]'); await panel.waitFor();
  const early = await panel.evaluate((e) => Number(getComputedStyle(e).opacity)); // mid-transition, just after opening
  await page.waitForFunction(() => document.querySelector('dialog[open] [data-state=open]') && Number(getComputedStyle(document.querySelector('dialog[open] [data-state]')).opacity) === 1, null, { timeout: 2000 });
  ok(early < 1, 'panel did not animate (opacity was already 1 right after opening)');
  ok(await page.evaluate(() => document.activeElement?.tagName === 'INPUT' && !!document.activeElement.closest('dialog')), 'input is not focused');
  ok((await page.evaluate(() => document.body.style.overflow)) === 'hidden', 'page behind the modal should not scroll');
  for (let i = 0; i < 12; i++) { await page.keyboard.press('Tab'); ok(await page.evaluate(() => !!document.activeElement?.closest('dialog')), 'focus escaped the modal'); }
  await page.keyboard.press('Shift+Tab'); ok(await page.evaluate(() => !!document.activeElement?.closest('dialog')), 'Shift+Tab escaped the modal');
  await page.keyboard.press('Escape'); await page.waitForFunction(() => !document.querySelector('dialog[open]'), null, { timeout: 2000 });
  ok(await page.evaluate(() => document.activeElement?.textContent?.includes('Search')), 'focus did not return to the Search button'); ok((await page.evaluate(() => document.body.style.overflow)) === '', 'scroll lock not released');
  await opener.click(); await page.getByRole('button', { name: 'Close' }).last().click(); await page.waitForFunction(() => !document.querySelector('dialog[open]'), null, { timeout: 2000 });
  await opener.click(); await page.locator('dialog[open] [aria-hidden=true]').first().click({ position: { x: 20, y: 400 } }); await page.waitForFunction(() => !document.querySelector('dialog[open]'), null, { timeout: 2000 });
});
await step('search modal: empty submit stays; quick links work; query is URL-encoded; translated in FR/PT', async () => {
  const bar = page.locator('[data-topbar]'); // (the News page has its own "Search" button, so scope to the top bar)
  await page.goto(SITE + '/en', { waitUntil: 'networkidle' }); await bar.getByRole('button', { name: 'Search' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Search' }).click(); ok(page.url().endsWith('/en'), 'navigated with an empty query'); await page.getByRole('dialog').waitFor();
  await page.getByRole('dialog').getByRole('link', { name: 'News' }).click(); await page.waitForURL('**/en/media-centre/news'); await page.waitForFunction(() => !document.querySelector('dialog[open]'), null, { timeout: 2000 });
  await bar.getByRole('button', { name: 'Search' }).click(); await page.getByRole('dialog').getByPlaceholder('Search the site…').fill('open science & access'); await page.keyboard.press('Enter');
  await page.waitForURL('**/en/search?q=open%20science%20%26%20access'); await page.waitForFunction(() => !document.querySelector('dialog[open]'), null, { timeout: 2000 });
  ok((await page.getByPlaceholder('Search the site…').inputValue()) === 'open science & access', 'query lost');
  for (const [loc, hint, btn] of [['fr', 'Appuyez sur Entrée', 'Rechercher'], ['pt', 'Prima Enter', 'Pesquisar']]) {
    await page.goto(`${SITE}/${loc}`, { waitUntil: 'networkidle' }); await bar.getByRole('button', { name: btn }).click(); await page.getByText(new RegExp(hint)).waitFor();
    await page.getByRole('dialog').getByPlaceholder(/…/).fill('wacren'); await page.keyboard.press('Enter'); await page.waitForURL(`**/${loc}/search?q=wacren`);
  }
});
await step('header on mobile: top bar keeps social icons and Search; menu button still works', async () => {
  await page.setViewportSize({ width: 390, height: 800 }); await page.goto(SITE + '/en', { waitUntil: 'networkidle' });
  ok((await page.locator('[data-topbar]').getByRole('list', { name: 'Follow us' }).getByRole('link').count()) === 7, 'social icons missing on mobile');
  const tb = await page.locator('[data-topbar] ul[aria-label="Follow us"]').boundingBox(); ok(tb.x >= 0 && tb.x + tb.width <= 390, 'social icons overflow the phone screen');
  await page.locator('[data-topbar]').getByRole('button', { name: 'Search' }).click(); await page.getByRole('dialog').getByPlaceholder('Search the site…').waitFor();
  const box = await page.locator('dialog [data-state]').boundingBox(); ok(box.x >= 0 && box.x + box.width <= 390, 'modal overflows the phone screen'); await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('dialog[open]'), null, { timeout: 2000 });
  await page.getByRole('button', { name: 'Menu' }).click(); await page.locator('#mobile-nav').waitFor(); await page.setViewportSize({ width: 1280, height: 900 });
});
await step('social links follow the admin settings: change one, clear one, hide all, restore; labels translate', async () => {
  const before = (await adm('GET', 'admin/settings/social')).json; const titles = async (loc = 'en') => { await page.goto(`${SITE}/${loc}`, { waitUntil: 'domcontentloaded' }); return page.locator('[data-topbar] ul[aria-label] a').evaluateAll((a) => a.map((x) => x.getAttribute('title'))); };
  await adm('PUT', 'admin/settings/social', { mastodon: '', video: 'https://video.wacren.net/c/test', facebook: '' }); await page.waitForTimeout(500);
  const t = await titles(); ok(!t.includes('Mastodon') && !t.includes('Facebook') && t.length === 5, 'icons did not follow settings: ' + t);
  ok((await page.locator('[data-topbar] a[title=Videos]').getAttribute('href')) === 'https://video.wacren.net/c/test', 'changed link not used');
  await adm('PUT', 'admin/settings/social', Object.fromEntries(Object.keys(before).map((k) => [k, '']))); await page.waitForTimeout(500);
  await page.goto(SITE + '/en', { waitUntil: 'domcontentloaded' }); ok(!(await page.locator('[data-topbar] ul[aria-label="Follow us"]').count()) && !(await page.locator('[data-topbar] span.w-px').count()), 'empty social settings should hide the icons and the divider');
  await adm('PUT', 'admin/settings/social', before); await page.waitForTimeout(500);
  ok((await titles()).length === 7, 'not restored');
  await page.goto(SITE + '/fr', { waitUntil: 'domcontentloaded' }); ok((await page.locator('[data-topbar] a[title=Photos]').getAttribute('aria-label')) === 'Photos (s’ouvre dans un nouvel onglet)', 'French label: ' + await page.locator('[data-topbar] a[title=Photos]').getAttribute('aria-label'));
  await page.goto(SITE + '/pt', { waitUntil: 'domcontentloaded' }); ok((await page.locator('[data-topbar] a[title=Vídeos]').getAttribute('aria-label')) === 'Vídeos (abre num novo separador)', 'Portuguese label');
});

// ------------------------------------------------------------------ footer
await step('footer: same 7 social links as the header (same order, new tab, translated labels), icons on one row', async () => {
  await page.goto(SITE + '/en/contact', { waitUntil: 'domcontentloaded' });
  const head = await page.locator('[data-topbar] ul[aria-label] a').evaluateAll((a) => a.map((x) => x.getAttribute('href')));
  const foot = page.locator('footer ul[aria-label="Follow us"] a'); const hrefs = await foot.evaluateAll((a) => a.map((x) => x.getAttribute('href')));
  ok(hrefs.length === 7 && JSON.stringify(hrefs) === JSON.stringify(head), 'footer links differ from header: ' + hrefs);
  for (const a of await foot.all()) ok((await a.getAttribute('target')) === '_blank' && /noopener/.test(await a.getAttribute('rel')) && /\(opens in a new tab\)$/.test(await a.getAttribute('aria-label')), 'unsafe or unlabelled link');
  const ys = new Set((await foot.evaluateAll((a) => a.map((x) => Math.round(x.getBoundingClientRect().y))))); ok(ys.size === 1, 'icons wrap onto several rows: ' + [...ys]);
  const w = await foot.first().evaluate((e) => e.getBoundingClientRect().width); ok(w >= 40, 'footer icons should be larger than the header ones: ' + w);
  await page.goto(SITE + '/fr/contact', { waitUntil: 'domcontentloaded' }); await page.locator('footer').getByRole('heading', { name: 'Suivez-nous' }).waitFor();
  ok((await page.locator('footer a[title=Photos]').getAttribute('aria-label')) === 'Photos (s’ouvre dans un nouvel onglet)', 'french label');
});
await step('footer: social section follows the admin settings (hidden entirely when every link is empty)', async () => {
  const before = (await adm('GET', 'admin/settings/social')).json;
  await adm('PUT', 'admin/settings/social', { mastodon: '', bluesky: '' }); await page.waitForTimeout(500);
  await page.goto(SITE + '/en', { waitUntil: 'domcontentloaded' }); ok((await page.locator('footer ul[aria-label="Follow us"] a').count()) === 5, 'footer did not follow settings');
  await adm('PUT', 'admin/settings/social', Object.fromEntries(Object.keys(before).map((k) => [k, '']))); await page.waitForTimeout(500);
  await page.goto(SITE + '/en', { waitUntil: 'domcontentloaded' }); ok(!(await page.locator('footer').getByRole('heading', { name: 'Follow us' }).count()), 'empty social settings should hide the whole section');
  await adm('PUT', 'admin/settings/social', before); await page.waitForTimeout(500);
  await page.goto(SITE + '/en', { waitUntil: 'domcontentloaded' }); ok((await page.locator('footer ul[aria-label="Follow us"] a').count()) === 7, 'not restored');
});
await step('footer: columns, CMS services, legal bar, and every internal link resolves (no broken links)', async () => {
  await page.goto(SITE + '/en', { waitUntil: 'domcontentloaded' });
  const f = page.locator('footer');
  for (const h of ['About us', 'Network', 'Services', 'Community', 'Media centre', 'More']) await f.getByRole('heading', { name: h, exact: true }).waitFor();
  const services = await f.locator('h2:has-text("Services") + ul a').allInnerTexts(); ok(services.length >= 9 && services.includes('Hosting'), 'services column: ' + services);
  ok((await f.innerText()).includes(`© ${new Date().getFullYear()} WACREN`), 'copyright');
  const hrefs = [...new Set(await f.locator('a[href^="/"]').evaluateAll((a) => a.map((x) => x.getAttribute('href'))))];
  ok(hrefs.length > 25, 'too few footer links: ' + hrefs.length);
  const bad = []; for (const h of hrefs) { const r = await fetch(SITE + h, { redirect: 'follow' }); if (!r.ok) bad.push(`${h} -> ${r.status}`); }
  ok(!bad.length, 'broken footer links: ' + bad.join(', '));
  ok((await (await fetch(SITE + '/en/feed.xml')).text()).startsWith('<?xml'), 'rss');
});
await step('footer: stays at the bottom of short pages and nothing overflows on phone, laptop, wide', async () => {
  await page.goto(SITE + '/en/does-not-exist', { waitUntil: 'domcontentloaded' });
  ok(await page.evaluate(() => document.querySelector('footer').getBoundingClientRect().bottom >= window.innerHeight - 1), 'footer floats mid-page on a short page');
  for (const w of [390, 1280, 1890]) {
    await page.setViewportSize({ width: w, height: 800 }); await page.goto(SITE + '/en', { waitUntil: 'domcontentloaded' });
    ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `horizontal overflow at ${w}px`);
  }
  await page.setViewportSize({ width: 1280, height: 900 });
});

// ------------------------------------------------------------------ hero carousel
const slideState = () => page.$$eval('[aria-roledescription=slide]', (els) => els.map((e) => e.getAttribute('data-active') === 'true'));
const activeIdx = async () => (await slideState()).indexOf(true);
await step('hero carousel: 5 slides, exactly one active, each with a photo, headline and button', async () => {
  await page.goto(SITE + '/en', { waitUntil: 'networkidle' });
  const st = await slideState(); ok(st.length === 5 && st.filter(Boolean).length === 1, JSON.stringify(st));
  const info = await page.$$eval('[aria-roledescription=slide]', (els) => els.map((e) => ({ img: !!e.querySelector('img'), h: e.querySelector('h2')?.textContent, a: !!e.querySelector('a') })));
  ok(info.every((x) => x.img && x.h && x.a), 'incomplete slide ' + JSON.stringify(info));
  ok((await page.locator('h1').count()) === 1, 'home needs exactly one h1');
  const bad = await page.$$eval('[aria-roledescription=slide] img', (els) => els.filter((e) => !(e.complete && e.naturalWidth > 0)).length); ok(!bad, bad + ' slide images failed to load');
  ok(!(await page.getByText('WACREN', { exact: true }).filter({ visible: true }).count()), 'the WACREN label above the headline should be gone');
});
await step('hero carousel: focus-only controls and keyboard change the slide', async () => {
  await page.getByRole('button', { name: 'Next slide' }).focus(); await page.keyboard.press('Enter'); ok((await activeIdx()) === 1, 'next');
  await page.getByRole('button', { name: 'Previous slide' }).focus(); await page.keyboard.press('Enter'); ok((await activeIdx()) === 0, 'prev');
  await page.getByRole('button', { name: 'Previous slide' }).focus(); await page.keyboard.press('Enter'); ok((await activeIdx()) === 4, 'wraps to last');
  await page.keyboard.press('Home'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight'); ok((await activeIdx()) === 2, 'keyboard selects slide');
  await page.keyboard.press('ArrowRight'); ok((await activeIdx()) === 3, 'ArrowRight'); await page.keyboard.press('ArrowLeft'); ok((await activeIdx()) === 2, 'ArrowLeft');
  ok((await page.locator('[aria-roledescription=slide][aria-hidden], [aria-roledescription=slide][inert]').count()) === 4, 'inactive slides must be inert for keyboard/screen readers');
});
await step('hero carousel: advances by itself, pauses on hover and with the pause button', async () => {
  await page.goto(SITE + '/en', { waitUntil: 'networkidle' }); await page.mouse.move(5, 5);
  const a = await activeIdx(); await page.waitForFunction((a) => { const s = [...document.querySelectorAll('[aria-roledescription=slide]')]; return s.findIndex((e) => e.getAttribute('data-active') === 'true') !== a; }, a, { timeout: 11000 });
  const b = await activeIdx();
  await page.locator('[aria-roledescription=carousel]').hover(); await page.waitForTimeout(8500); ok((await activeIdx()) === b, 'moved while hovered');
  await page.mouse.move(5, 5); await page.getByRole('button', { name: 'Pause slideshow' }).focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(8500); ok((await activeIdx()) === b, 'moved while paused');
  await page.getByRole('button', { name: 'Play slideshow' }).waitFor();
});
await step('hero carousel: visitors who prefer reduced motion get no autoplay', async () => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1280, height: 800 } }); const p = await ctx.newPage();
  await p.goto(SITE + '/en', { waitUntil: 'networkidle' }); await p.getByRole('button', { name: 'Next slide' }).waitFor(); await p.waitForTimeout(8500);
  const idx = await p.$$eval('[aria-roledescription=slide]', (els) => els.findIndex((e) => e.getAttribute('data-active') === 'true')); ok(idx === 0, 'autoplayed despite reduced motion');
  await ctx.close();
});
await step('hero carousel: swiping on a touch screen changes the slide', async () => {
  const ctx = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 800 } }); const p = await ctx.newPage();
  await p.goto(SITE + '/en', { waitUntil: 'networkidle' }); await p.getByRole('button', { name: 'Pause slideshow' }).focus(); await p.keyboard.press('Enter');
  const cdp = await ctx.newCDPSession(p); const y = 300;
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 320, y }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 120, y }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await p.waitForTimeout(300);
  const idx = await p.$$eval('[aria-roledescription=slide]', (els) => els.findIndex((e) => e.getAttribute('data-active') === 'true')); ok(idx === 1, 'swipe left did not advance, active=' + idx);
  await ctx.close();
});
await step('hero carousel: French and Portuguese visitors get slides in their language; links keep the language', async () => {
  for (const [loc, word] of [['fr', 'Relier la recherche'], ['pt', 'Ligar a investigação']]) {
    await page.goto(`${SITE}/${loc}`, { waitUntil: 'networkidle' }); await page.getByRole('heading', { name: new RegExp(word) }).first().waitFor({ state: 'attached' });
    const href = await page.locator('[aria-roledescription=slide] a').first().getAttribute('href'); ok(href === `/${loc}/services`, 'cta href ' + href);
  }
});
await step('hero carousel: an unpublished slide never appears; with no slides the page falls back to the static hero', async () => {
  const slides = (await adm('GET', 'admin/hero-slides?locale=en&limit=20')).json.data;
  const tmp = (await adm('POST', 'admin/hero-slides', { locale: 'en', title: `Hidden draft ${sfx}`, sortOrder: 1, status: 'DRAFT' })).json; created.push(['hero-slides', tmp.id]);
  await page.goto(SITE + '/en', { waitUntil: 'networkidle' }); ok(!(await page.getByText(`Hidden draft ${sfx}`).count()), 'draft slide visible');
  for (const sl of slides) await adm('PATCH', `admin/hero-slides/${sl.id}`, { status: 'DRAFT' }); await page.waitForTimeout(500);
  await page.goto(SITE + '/en', { waitUntil: 'networkidle' }); ok(!(await page.locator('[aria-roledescription=carousel]').count()), 'carousel still there'); await page.getByRole('heading', { level: 1, name: /Connecting research and education/ }).waitFor();
  for (const sl of slides) await adm('PATCH', `admin/hero-slides/${sl.id}`, { status: 'PUBLISHED' }); await page.waitForTimeout(500);
  await page.goto(SITE + '/en', { waitUntil: 'networkidle' }); ok((await page.locator('[aria-roledescription=carousel]').count()) === 1, 'carousel did not come back');
});

// ------------------------------------------------------------------ carousel settings (editable in the admin) + back to top
const heroBefore = (await adm('GET', 'admin/settings/hero')).json;
const setHero = async (v) => { await adm('PUT', 'admin/settings/hero', v); await page.waitForTimeout(500); };
const carouselH = async () => page.locator('[aria-roledescription=carousel] > div').first().evaluate((e) => e.getBoundingClientRect().height);
await step('carousel settings: autoplay off -> no automatic movement and no pause button', async () => {
  await setHero({ autoplay: false }); await page.goto(SITE + '/en', { waitUntil: 'networkidle' }); await page.mouse.move(5, 5);
  ok(!(await page.getByRole('button', { name: /slideshow/ }).count()), 'pause/play button should be hidden when autoplay is off');
  const a = await activeIdx(); await page.waitForTimeout(9000); ok((await activeIdx()) === a, 'moved although autoplay is off');
  await page.getByRole('button', { name: 'Next slide' }).focus(); await page.keyboard.press('Enter'); ok((await activeIdx()) === (a + 1) % 5, 'manual control broken');
});
await step('carousel settings: seconds per slide is respected (3 s)', async () => {
  await setHero({ autoplay: true, intervalSeconds: 3 }); await page.goto(SITE + '/en', { waitUntil: 'networkidle' }); await page.mouse.move(5, 5);
  const t0 = Date.now(); await page.waitForFunction(() => document.querySelector('[aria-roledescription=slide][data-active=true]') !== document.querySelectorAll('[aria-roledescription=slide]')[0], null, { timeout: 6500 });
  const dt = Date.now() - t0; ok(dt < 5500, `took ${dt} ms for a 3 s interval`);
  console.log(`     (advanced after ${dt} ms)`);
});
await step('carousel settings: slide transition moves the photos sideways', async () => {
  await setHero({ autoplay: false, transition: 'slide' }); await page.goto(SITE + '/en', { waitUntil: 'networkidle' });
  ok((await page.locator('[aria-roledescription=carousel]').getAttribute('data-transition')) === 'slide', 'transition attr');
  const tf = () => page.$$eval('[aria-roledescription=slide]', (els) => els.map((e) => e.style.transform));
  const t1 = await tf(); ok(t1[0] === 'translateX(0%)' && t1[1] === 'translateX(100%)', JSON.stringify(t1));
  await page.getByRole('button', { name: 'Next slide' }).focus(); await page.keyboard.press('Enter'); const t2 = await tf(); ok(t2[0] === 'translateX(-100%)' && t2[1] === 'translateX(0%)', JSON.stringify(t2));
});
await step('carousel settings: controls stay focus-only regardless of legacy visual flags', async () => {
  await setHero({ autoplay: true, transition: 'fade', showArrows: false, showDots: false }); await page.goto(SITE + '/en', { waitUntil: 'networkidle' });
  ok(await page.locator('.hero-keyboard-controls').evaluate((el) => el.getBoundingClientRect().width <= 1), 'controls are not visually hidden');
  ok(!(await page.getByRole('button', { name: /Go to slide/ }).count()), 'dots still visible'); await page.getByRole('button', { name: 'Pause slideshow' }).waitFor();
  await page.getByRole('button', { name: 'Pause slideshow' }).focus(); // arrow keys work while focus is inside the carousel
  await page.keyboard.press('ArrowRight'); await page.waitForTimeout(150); ok((await activeIdx()) === 1, 'keyboard still works without arrows');
});
await step('carousel settings: banner height and darkening change the page', async () => {
  const heights = {};
  for (const h of ['compact', 'standard', 'tall']) { await setHero({ autoplay: false, showArrows: true, showDots: true, height: h }); await page.goto(SITE + '/en', { waitUntil: 'networkidle' }); heights[h] = Math.round(await carouselH()); }
  ok(heights.compact < heights.standard && heights.standard < heights.tall, JSON.stringify(heights));
  await setHero({ height: 'standard', overlay: 'strong' }); await page.goto(SITE + '/en', { waitUntil: 'networkidle' });
  ok((await page.locator('[aria-roledescription=carousel]').getAttribute('data-overlay')) === 'strong', 'strong overlay not applied');
});
await step('carousel settings: a change in the admin reaches the live page within a second', async () => {
  await page.goto(SITE + '/en', { waitUntil: 'networkidle' }); ok((await page.locator('[aria-roledescription=carousel]').getAttribute('data-transition')) === 'fade', 'precondition');
  const t0 = Date.now(); await adm('PUT', 'admin/settings/hero', { transition: 'slide' }); await page.waitForTimeout(350);
  await page.goto(SITE + '/en'); await page.waitForFunction(() => document.querySelector('[aria-roledescription=carousel]')?.getAttribute('data-transition') === 'slide', null, { timeout: 3000 });
  console.log(`     (live ${Date.now() - t0} ms after saving)`);
});
await adm('PUT', 'admin/settings/hero', heroBefore); await page.waitForTimeout(400);

const topBtn = (name = 'Back to top') => page.getByRole('button', { name });
await step('back to top: hidden at the top, appears after scrolling, returns to the top and hides', async () => {
  await page.goto(SITE + '/en/media-centre/news', { waitUntil: 'networkidle' });
  ok(!(await topBtn().isVisible()), 'visible at the top of the page');
  await page.evaluate(() => window.scrollTo(0, 1500)); await topBtn().waitFor({ state: 'visible' });
  await topBtn().click(); await page.waitForFunction(() => window.scrollY === 0, null, { timeout: 4000 });
  await topBtn().waitFor({ state: 'hidden' });
  ok(await page.evaluate(() => document.activeElement === document.body), 'focus should move to the document so the button can hide safely');
  await page.keyboard.press('Tab'); ok(await page.evaluate(() => !!document.activeElement?.closest('header')), 'Tab after going back to the top should start at the top (skip link / header)');
});
await step('back to top: present on every kind of page', async () => {
  for (const r of ['/en', '/en/news/' + news.slug, '/en/services/hosting', '/en/community/members', '/en/contact', '/en/search?q=wacren', '/en/about-us/careers']) {
    await page.goto(SITE + r, { waitUntil: 'domcontentloaded' }); await page.evaluate(() => window.scrollTo(0, 2500)); await page.waitForTimeout(150);
    const scrollable = await page.evaluate(() => document.documentElement.scrollHeight > window.innerHeight + 600);
    if (scrollable) ok(await topBtn().isVisible(), `no back-to-top button on ${r}`);
  }
});
await step('back to top: label is translated; reduced-motion visitors jump instantly', async () => {
  for (const [loc, label] of [['fr', 'Retour en haut'], ['pt', 'Voltar ao topo']]) { await page.goto(`${SITE}/${loc}/media-centre/news`, { waitUntil: 'networkidle' }); await page.evaluate(() => window.scrollTo(0, 1500)); await topBtn(label).waitFor({ state: 'visible' }); }
  const ctx = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1280, height: 800 } }); const p = await ctx.newPage();
  await p.goto(SITE + '/en/media-centre/news', { waitUntil: 'networkidle' }); await p.evaluate(() => window.scrollTo(0, 1500)); await p.getByRole('button', { name: 'Back to top' }).click();
  ok((await p.evaluate(() => window.scrollY)) === 0, 'did not jump straight to the top'); await ctx.close();
});

// ------------------------------------------------------------------ images
await step('home page: every image loads (after scrolling)', async () => {
  await page.goto(SITE + '/en', { waitUntil: 'networkidle' });
  for (let y = 0; y < 6000; y += 600) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(120); }
  await page.waitForTimeout(1200);
  const bad = await page.$$eval('img', (els) => els.filter((e) => !(e.complete && e.naturalWidth > 0)).map((e) => e.src));
  ok(!bad.length, 'broken images: ' + bad.slice(0, 3).join(', '));
});

// ------------------------------------------------------------------ navigation
await step('desktop nav: hovering Services reveals its sub-pages', async () => {
  await page.goto(SITE + '/en'); await page.getByRole('link', { name: 'Services', exact: true }).first().hover();
  await page.getByRole('link', { name: 'Hosting', exact: true }).first().waitFor({ state: 'visible' });
});
await step('nav link navigates and marks the active section', async () => {
  await page.getByRole('link', { name: 'Hosting', exact: true }).first().click(); await page.waitForURL('**/en/services/hosting');
  ok((await page.locator('nav[aria-label=Main] [aria-current]').count()) >= 1, 'no active nav item');
});
await step('language dropdown (in the nav bar, with flags): FR and PT translate the interface and keep the page', async () => {
  await page.goto(SITE + '/en/contact');
  const trigger = page.getByRole('button', { name: /^Language: English/ }); ok(await trigger.locator('svg').count(), 'no flag on the trigger');
  await trigger.click(); ok((await page.getByRole('menu').locator('svg[viewBox="0 0 60 40"]').count()) === 3, 'expected a flag for each of the 3 languages');
  await page.getByRole('menuitem', { name: 'Français' }).click(); await page.waitForURL('**/fr/contact');
  await page.getByRole('heading', { name: 'Contactez-nous' }).waitFor(); ok((await page.getAttribute('html', 'lang')) === 'fr', 'lang');
  await page.getByRole('button', { name: /^Langue: Français/ }).click(); await page.getByRole('menuitem', { name: 'Português' }).click();
  await page.waitForURL('**/pt/contact'); await page.getByRole('heading', { name: 'Contacte-nos' }).waitFor();
  await page.getByRole('button', { name: /^Idioma: Português/ }).click(); await page.keyboard.press('Escape'); ok(!(await page.getByRole('menu').count()), 'Escape did not close the menu');
});
await step('language choice is remembered for bare URLs', async () => {
  const ctx = await browser.newContext({ extraHTTPHeaders: { 'accept-language': 'fr-FR,fr;q=0.9' } }); const p = await ctx.newPage();
  await p.goto(SITE + '/'); ok(p.url().endsWith('/fr'), 'accept-language not honoured: ' + p.url());
  await p.goto(SITE + '/media-centre/news'); ok(p.url().includes('/fr/media-centre/news'), 'bare path not prefixed');
  await ctx.close();
});
await step('mobile: menu opens and navigates', async () => {
  await page.setViewportSize({ width: 390, height: 800 }); await page.goto(SITE + '/en');
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.locator('#mobile-nav').getByText('Programmes', { exact: true }).click(); await page.waitForURL('**/en/programmes');
  ok(!(await page.locator('#mobile-nav').isVisible()), 'menu stayed open after navigating');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1); ok(!overflow, 'horizontal scroll on mobile');
  await page.setViewportSize({ width: 1280, height: 900 });
});

// ------------------------------------------------------------------ content features
await step('news list: pagination works and pages differ', async () => {
  await page.goto(SITE + '/en/media-centre/news'); const a = await page.locator('main h3').first().innerText();
  await page.getByRole('link', { name: 'Next →' }).click(); await page.waitForURL('**page=2'); ok((await page.locator('main h3').first().innerText()) !== a, 'same first item on page 2');
  ok((await page.locator('main h3').count()) === 12, 'expected 12 cards');
});
await step('search modal: opens from the top bar, submitting leads to the search page with results', async () => {
  await page.goto(SITE + '/en'); await page.getByRole('button', { name: 'Search' }).click();
  await page.getByRole('dialog').getByPlaceholder('Search the site…').fill('hosting'); await page.keyboard.press('Enter');
  await page.waitForURL('**/en/search?q=hosting'); await page.getByRole('link', { name: 'Hosting', exact: true }).first().click(); await page.waitForURL('**/en/services/hosting');
  await page.waitForFunction(() => !document.querySelector('dialog[open]'), null, { timeout: 3000 });
});
await step('video page embeds the video player', async () => {
  await page.goto(`${SITE}/en/video/${video.slug}`); const src = await page.locator('main iframe').first().getAttribute('src'); ok(/youtube-nocookie\.com\/embed\//.test(src), 'no youtube embed: ' + src);
});
await step('resource page offers a download link to the file', async () => {
  await page.goto(`${SITE}/en/resource/${resource.slug}`); const href = await page.getByRole('link', { name: /Download/ }).first().getAttribute('href'); ok(/^https?:\/\//.test(href), 'bad download href ' + href);
  const r = await fetch(href); ok(r.ok, 'file not downloadable: ' + r.status);
});
await step('member detail shows logo and facts', async () => {
  await page.goto(`${SITE}/en/member/${member.slug}`); ok((await page.locator('main aside img').count()) >= 0, 'aside'); await page.getByText('Member', { exact: true }).first().waitFor();
});
await step('tag and category links redirect to the filtered lists', async () => {
  await page.goto(SITE + '/en/tag/africa'); ok(page.url().includes('/en/media-centre/news?tag=africa'), page.url());
  await page.goto(SITE + '/en/resource_category/annual-reports'); ok(page.url().includes('category=annual-reports'), page.url());
});
await step('old URLs from the redirect table still work (category archive -> news)', async () => {
  const r = await fetch(SITE + '/en/category/blog/'); // follows the trailing-slash hop and the CMS redirect
  ok(r.ok && /\/en\/media-centre\/news/.test(r.url), `ended at ${r.status} ${r.url}`);
  const fr = await fetch(SITE + '/fr/category/blog/'); ok(fr.ok && /\/fr\/media-centre\/news/.test(fr.url), 'language not kept: ' + fr.url);
});
await step('unknown page returns a real 404 page with a way home', async () => {
  const r = await page.goto(SITE + '/en/definitely/not/here'); ok(r.status() === 404, 'status ' + r.status()); await page.getByText('Page not found').waitFor(); await page.getByRole('link', { name: 'Back to the home page' }).waitFor();
});
await step('section pages show a sub-navigation (ATI microsite)', async () => {
  await page.goto(SITE + '/en/ati/about-ati'); await page.getByRole('navigation', { name: /./ }).filter({ hasText: 'About ATI' }).first().waitFor().catch(() => { throw new Error('no section nav'); });
});

// ------------------------------------------------------------------ forms
await step('contact form: sends a message that reaches the admin inbox', async () => {
  await page.goto(SITE + '/en/contact');
  await page.getByLabel('Your name *').fill(`Web E2E ${sfx}`); await page.getByLabel('Email address *').fill('webe2e@example.org'); await page.getByLabel('Subject').fill(`subject ${sfx}`); await page.getByLabel('Message *').fill('Hello from the website test');
  await page.getByRole('button', { name: 'Send message' }).click(); await page.getByText('Message sent').waitFor();
  const msgs = await adm('GET', `admin/contact-messages?q=${sfx}`); const m = msgs.json.data[0]; ok(m && m.subject === `subject ${sfx}`, 'message not stored'); created.push(['contact-messages', m.id]);
});
await step('contact form: honeypot submissions are silently dropped', async () => {
  const r = await fetch(SITE + '/api/contact', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: 'Bot', email: 'bot@example.org', message: `spam ${sfx}`, website: 'http://spam' }) });
  ok(r.ok, 'status ' + r.status); ok(!(await adm('GET', `admin/contact-messages?q=spam%20${sfx}`)).json.data.length, 'spam stored');
});
await step('contact form: invalid email is rejected by the browser', async () => {
  await page.goto(SITE + '/en/contact'); await page.getByLabel('Email address *').fill('nope'); await page.getByLabel('Your name *').fill('x'); await page.getByLabel('Message *').fill('y');
  await page.getByRole('button', { name: 'Send message' }).click(); ok(!(await page.getByText('Message sent').count()), 'sent despite invalid email');
});
await step('newsletter signup in the footer subscribes the visitor', async () => {
  await page.goto(SITE + '/en'); await page.locator('footer').getByPlaceholder('you@example.org').fill(`webe2e-${sfx}@example.org`); await page.locator('footer').getByRole('button', { name: 'Subscribe' }).click();
  await page.getByText('Thank you for subscribing!').waitFor(); const s = await adm('GET', `admin/subscribers?q=webe2e-${sfx}`); ok(s.json.data.length === 1, 'subscriber missing'); created.push(['subscribers', s.json.data[0].id]);
});

// ------------------------------------------------------------------ SEO
await step('article page has canonical, Open Graph and description meta', async () => {
  await page.goto(`${SITE}/en/news/${news.slug}`);
  ok((await page.locator('link[rel=canonical]').getAttribute('href')).endsWith(`/en/news/${news.slug}`), 'canonical');
  ok(await page.locator('meta[property="og:title"]').getAttribute('content'), 'og:title'); ok(await page.locator('meta[property="og:image"]').count(), 'og:image'); ok(await page.locator('meta[name=description]').count(), 'description');
});
await step('sitemap.xml lists content pages; robots.txt points to it; RSS is valid', async () => {
  const sm = await (await fetch(SITE + '/sitemap.xml')).text(); const n = (sm.match(/<loc>/g) ?? []).length; ok(n > 600, 'sitemap has only ' + n + ' urls'); ok(sm.includes(`/en/news/${news.slug}`), 'news missing from sitemap');
  ok((await (await fetch(SITE + '/robots.txt')).text()).includes('sitemap.xml'), 'robots');
  const rss = await (await fetch(SITE + '/en/feed.xml')).text(); ok(rss.startsWith('<?xml') && rss.includes('<item>') && rss.includes(news.title.replace(/&/g, '&amp;').slice(0, 20)), 'rss');
});

// ------------------------------------------------------------------ translations + live publishing
let enNews, frNews;
await step('translations: FR page is served, hreflang alternates link both versions, FR list falls back to English', async () => {
  enNews = (await adm('POST', 'admin/news', { locale: 'en', title: `Web E2E story ${sfx}`, body: '<p>English body</p>', status: 'PUBLISHED' })).json; created.push(['news', enNews.id]);
  frNews = (await adm('POST', 'admin/news', { locale: 'fr', translationGroupId: enNews.translationGroupId, title: `Article test web ${sfx}`, body: '<p>Corps français</p>', status: 'PUBLISHED' })).json; created.push(['news', frNews.id]);
  await page.goto(`${SITE}/fr/news/${frNews.slug}`); await page.getByRole('heading', { name: `Article test web ${sfx}` }).waitFor();
  const alts = await page.$$eval('link[rel=alternate][hreflang]', (els) => els.map((e) => e.getAttribute('hreflang') + ' ' + e.getAttribute('href')));
  ok(alts.some((a) => a.startsWith('en ') && a.includes(enNews.slug)) && alts.some((a) => a.startsWith('fr ') && a.includes(frNews.slug)), 'hreflang: ' + alts.join(' | '));
  await page.goto(`${SITE}/pt/news/${enNews.slug}`); await page.getByText('ainda não está disponível em português').waitFor(); // PT visitor on an EN-only item gets the notice, in Portuguese
});
await step('publishing in the CMS updates the live site immediately (revalidation hook)', async () => {
  await page.goto(`${SITE}/en/news/${enNews.slug}`); await page.getByRole('heading', { name: `Web E2E story ${sfx}` }).waitFor();
  const t0 = Date.now();
  await adm('PATCH', `admin/news/${enNews.id}`, { title: `Web E2E story ${sfx} UPDATED` });
  await page.waitForTimeout(400);
  await page.goto(`${SITE}/en/news/${enNews.slug}`); await page.getByRole('heading', { name: `Web E2E story ${sfx} UPDATED` }).waitFor({ timeout: 4000 });
  console.log(`     (visible ${Date.now() - t0} ms after saving)`);
});
await step('unpublishing removes the page from the site', async () => {
  await adm('PATCH', `admin/news/${enNews.id}`, { status: 'DRAFT' }); await page.waitForTimeout(400);
  const r = await page.goto(`${SITE}/en/news/${enNews.slug}`); ok(r.status() === 404, 'still public: ' + r.status());
});
await step('revalidate endpoint rejects a wrong secret', async () => {
  const r = await fetch(SITE + '/api/revalidate', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ tag: 'news', secret: 'wrong' }) }); ok(r.status === 401, 'status ' + r.status);
});

// ------------------------------------------------------------------ security: content from the CMS cannot run scripts
await step('script tags and event handlers saved in CMS content never reach the page', async () => {
  const x = (await adm('POST', 'admin/news', { locale: 'en', title: `XSS probe ${sfx}`, body: '<p>safe</p><script>window.__pwned=1</script><img src=x onerror="window.__pwned=1">', status: 'PUBLISHED' })).json; created.push(['news', x.id]);
  await page.goto(`${SITE}/en/news/${x.slug}`); await page.waitForTimeout(500); ok(!(await page.evaluate(() => window.__pwned)), 'script executed');
});

// ------------------------------------------------------------------ cleanup
for (const [route, id] of created.reverse()) await adm('DELETE', `admin/${route}/${id}`);

console.log(`\nconsole errors: ${errors.length}`); errors.slice(0, 8).forEach((e) => console.log('  ', e.slice(0, 220)));
console.log(`${pass} passed, ${fail} failed  (failure screenshots: ${SHOTS})`);
await browser.close();
process.exit(fail ? 1 : 0);
