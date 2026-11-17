// Browser end-to-end test of the admin UI against the real API.
//   (API on :4000 and `npm run start` / `npm run dev` for this app on :3001 must be running)
//   node scripts/e2e.mjs            env: ADMIN_URL, ADMIN_EMAIL, ADMIN_PASSWORD, SHOTS (screenshot dir)
import { chromium } from 'playwright-core';
import { mkdirSync, readFileSync } from 'node:fs';

const URL_ = process.env.ADMIN_URL ?? 'http://localhost:3001';
const API_ENV = Object.fromEntries(readFileSync(new URL('../../api/.env', import.meta.url), 'utf8').split('\n').filter((l) => l.includes('=') && !l.startsWith('#')).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));
const EMAIL = process.env.ADMIN_EMAIL ?? API_ENV.ADMIN_EMAIL;
const PASSWORD = process.env.ADMIN_PASSWORD ?? API_ENV.ADMIN_PASSWORD;
const SHOTS = process.env.SHOTS ?? '/tmp/wacren-e2e';
mkdirSync(SHOTS, { recursive: true });
const sfx = Date.now().toString(36);

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const consoleErrors = [];
page.on('response', (r) => { if (r.status() >= 400 && r.url().includes('/api/proxy/')) consoleErrors.push(`HTTP ${r.status()} ${r.request().method()} ${r.url().replace(URL_, '')}`); });
page.on('pageerror', (e) => consoleErrors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error' && !/favicon|Failed to load resource.*(401|404)/.test(m.text())) consoleErrors.push(m.text()); });

let pass = 0, fail = 0;
async function step(name, fn) {
  try { await fn(); pass++; console.log('PASS', name); }
  catch (e) {
    fail++; console.log('FAIL', name, '\n     ', String(e.message).split('\n')[0]);
    await page.screenshot({ path: `${SHOTS}/FAIL-${name.replace(/\W+/g, '_').slice(0, 50)}.png`, fullPage: true }).catch(() => {});
  }
}
const ok = (c, m) => { if (!c) throw new Error(m); };
const pick = async (comboName, optionName) => { await page.getByRole('combobox', { name: comboName }).click(); await page.getByRole('option', { name: optionName, exact: true }).click(); };
const pickById = async (id, optionName) => { await page.locator(`#${id}`).click(); await page.getByRole('option', { name: optionName, exact: true }).click(); };
const api = async (method, path, data) => { const r = await page.request.fetch(`${URL_}/api/proxy/${path}`, { method, data, headers: data ? { 'content-type': 'application/json' } : {} }); return { status: r.status(), json: await r.json().catch(() => null) }; };
const created = []; // [route, id] for cleanup

// ------------------------------------------------------------------ login
await step('unauthenticated visit redirects to /login', async () => {
  await page.goto(URL_ + '/news'); await page.waitForURL('**/login');
});
await step('wrong password shows an error and stays on login', async () => {
  await page.getByLabel('Email').fill(EMAIL); await page.getByLabel('Password').fill('wrong-password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByRole('alert').waitFor(); ok(page.url().endsWith('/login'), 'left login');
});
await step('correct password signs in and shows the dashboard', async () => {
  await page.getByLabel('Password').fill(PASSWORD); await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL(URL_ + '/'); await page.getByRole('heading', { name: /Welcome/ }).waitFor();
  await page.getByText('News', { exact: true }).first().waitFor();
});
await step('dashboard shows live counts (news = 294)', async () => {
  await page.getByRole('link', { name: /^News\s*294/ }).waitFor({ timeout: 15000 });
});
await step('auth cookie is httpOnly (not readable from JS)', async () => {
  ok(!(await page.evaluate(() => document.cookie)).includes('wacren_admin_token'), 'token visible to JS');
  const c = (await ctx.cookies()).find((x) => x.name === 'wacren_admin_token'); ok(c?.httpOnly, 'cookie not httpOnly');
});

// ------------------------------------------------------------------ every section loads
const SECTIONS = ['hero-slides', 'settings/hero', 'settings/social', 'news', 'events', 'newsletters', 'newsletter-issues', 'pages', 'jobs', 'videos', 'resources', 'resource-categories', 'tags', 'members', 'team', 'directors', 'projects', 'programmes', 'contact-messages', 'subscribers', 'redirects', 'users', 'media'];
for (const s of SECTIONS) {
  await step(`section /${s} loads without errors`, async () => {
    await page.goto(`${URL_}/${s}`);
    await page.getByRole('heading', { level: 1 }).waitFor();
    await page.waitForFunction(() => !document.querySelector('[aria-label="Loading"], .animate-pulse') || document.querySelector('table, .data-table-empty, ul.grid'), null, { timeout: 15000 });
    ok(!(await page.getByText('Could not load').count()), 'error state shown');
    ok(!(await page.getByText('Unknown section').count()), 'unknown section');
  });
}

// ------------------------------------------------------------------ list features
await step('news list: 20 rows, pagination, search, status filter', async () => {
  await page.goto(URL_ + '/news'); await page.locator('table tbody tr a').first().waitFor();
  ok((await page.locator('table tbody tr').count()) === 20, 'expected 20 rows');
  await page.getByRole('button', { name: /^next/i }).click(); await page.waitForTimeout(600); // ^ so the dev-mode "Open Next.js Dev Tools" button does not match
  ok((await page.locator('table tbody tr').count()) === 20, 'page 2 rows');
  await page.getByLabel(new RegExp('^Search\\*?$')).fill('climate');
  await page.waitForFunction(() => document.querySelectorAll('table tbody tr').length < 20, null, { timeout: 8000 });
  await page.getByLabel(new RegExp('^Search\\*?$')).fill('');
  await pick('Status filter', 'Draft'); await page.waitForTimeout(700);
  ok((await page.locator('table tbody tr').count()) === 0 || (await page.locator('.data-table-empty').count()) === 1, 'no drafts expected after import');
});

// ------------------------------------------------------------------ edit an imported item
let importedId;
await step('edit an imported news item: change, save, persists after reload', async () => {
  await page.goto(URL_ + '/news'); await page.locator('table tbody tr a').first().click();
  await page.waitForURL(/\/news\/[^/]+$/); importedId = page.url().split('/').pop();
  const title = page.getByLabel(new RegExp('^Title\\*?$'));
  const original = await title.inputValue();
  await title.fill(original + ' [e2e]'); await page.getByRole('button', { name: 'Save changes' }).click();
  await page.getByText('Changes saved').waitFor();
  await page.reload(); ok((await page.getByLabel(new RegExp('^Title\\*?$')).inputValue()) === original + ' [e2e]', 'not persisted');
  await page.getByLabel(new RegExp('^Title\\*?$')).fill(original); await page.getByRole('button', { name: 'Save changes' }).click(); await page.getByText('Changes saved').waitFor();
});
await step('required-field validation blocks saving an empty title', async () => {
  await page.goto(URL_ + '/news/new');
  await page.getByRole('button', { name: 'Create' }).click();
  await page.getByText('Please fix the highlighted fields.').waitFor(); await page.getByText('Required').first().waitFor();
});

// ------------------------------------------------------------------ create + visual editor + tags + translation
let newsId;
await step('create news: visual editor, tags, publish', async () => {
  await page.goto(URL_ + '/news/new');
  await page.getByLabel(new RegExp('^Title\\*?$')).fill(`E2E article ${sfx}`);
  await page.locator('.ProseMirror').click(); await page.keyboard.type('Hello from the editor.');
  await page.getByRole('button', { name: 'Bold' }).click(); await page.keyboard.type(' Bold part');
  await page.getByLabel('Add tag').fill('E2E Tag'); await page.keyboard.press('Enter');
  await pickById('status', 'Published');
  await page.getByRole('button', { name: 'Create' }).click();
  await page.waitForURL(/\/news\/(?!new)[^/]+$/); newsId = page.url().split('/').pop(); created.push(['news', newsId]);
  await page.getByText('News article created').waitFor().catch(() => {});
  const r = await api('GET', `admin/news/${newsId}`);
  ok(r.json.title === `E2E article ${sfx}` && r.json.status === 'PUBLISHED', 'wrong data');
  ok(r.json.body.includes('Hello from the editor.') && r.json.body.includes('<strong>'), 'body/bold missing: ' + r.json.body);
  ok(r.json.tags.some((t) => t.name === 'E2E Tag'), 'tag missing');
  ok(r.json.slug === `e2e-article-${sfx}`, 'slug not generated: ' + r.json.slug);
  ok(r.json.publishedAt, 'published item has no publish date');
});
await step('image from the media picker can be set as cover', async () => {
  await page.getByRole('button', { name: 'Choose' }).first().click();
  const dlg = page.getByRole('dialog'); await dlg.locator('ul.grid button').first().waitFor();
  await dlg.locator('ul.grid button').first().click();
  await page.getByRole('button', { name: 'Replace' }).waitFor();
  await page.getByRole('button', { name: 'Save changes' }).click(); await page.getByText('Changes saved').waitFor();
  ok((await api('GET', `admin/news/${newsId}`)).json.coverImageId, 'cover not saved');
});
let frId;
await step('create a French translation from the language bar (content copied, same group)', async () => {
  await page.goto(`${URL_}/news/${newsId}`);
  await page.getByRole('link', { name: '+ FR' }).click();
  await page.getByText(/Translating into Français/).waitFor();
  ok((await page.getByLabel(new RegExp('^Title\\*?$')).inputValue()) === `E2E article ${sfx}`, 'content not copied');
  await page.getByLabel(new RegExp('^Title\\*?$')).fill(`Article E2E ${sfx}`);
  await page.getByRole('button', { name: 'Create' }).click();
  await page.waitForURL(/\/news\/(?!new)[^/?]+$/); frId = page.url().split('/').pop(); created.push(['news', frId]);
  const [en, fr] = [(await api('GET', `admin/news/${newsId}`)).json, (await api('GET', `admin/news/${frId}`)).json];
  ok(fr.locale === 'fr' && fr.translationGroupId === en.translationGroupId, 'not linked');
  ok(fr.status === 'DRAFT', 'translation should start as draft');
  await page.getByRole('link', { name: 'EN', exact: true }).waitFor(); // language bar now links back
});
await step('locale switcher filters lists (FR shows the French item, EN does not)', async () => {
  await page.goto(URL_ + '/news'); await page.getByRole('tab', { name: 'FR' }).click();
  await page.getByRole('link', { name: `Article E2E ${sfx}` }).waitFor({ timeout: 8000 });
  await page.getByRole('tab', { name: 'EN' }).click();
  await page.getByRole('link', { name: `E2E article ${sfx}` }).waitFor({ timeout: 8000 });
  ok(!(await page.getByRole('link', { name: `Article E2E ${sfx}` }).count()), 'fr item visible in EN');
});

// ------------------------------------------------------------------ imported page: HTML mode must not alter layout
await step('imported page opens in HTML mode and saving untouched content keeps it byte-identical', async () => {
  const list = (await api('GET', 'admin/pages?limit=1&q=Corporate')).json.data;
  const pg = list[0]; const before = (await api('GET', `admin/pages/${pg.id}`)).json.body.content;
  await page.goto(`${URL_}/pages/${pg.id}`);
  await page.getByLabel('HTML source').waitFor();
  ok((await page.getByLabel('HTML source').inputValue()).length === before.length, 'html not loaded');
  await page.getByRole('button', { name: 'Save changes' }).click(); await page.getByText('Changes saved').waitFor();
  const after = (await api('GET', `admin/pages/${pg.id}`)).json.body.content;
  ok(after === before, 'content changed by a no-op save');
});

// ------------------------------------------------------------------ media library
let mediaId;
await step('media: upload an image, see it in the grid, edit alt text', async () => {
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
  await page.goto(URL_ + '/media'); await page.locator('ul.grid button').first().waitFor();
  await page.setInputFiles('input[type=file]', { name: `e2e-${sfx}.png`, mimeType: 'image/png', buffer: png });
  await page.getByText('1 file uploaded').waitFor();
  await page.getByLabel('Search files').fill(`e2e-${sfx}`); await page.waitForTimeout(700);
  await page.locator('ul.grid button').first().click();
  await page.getByLabel('Alt text / description').fill('E2E alt'); await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.getByText('Saved', { exact: true }).waitFor();
  const m = (await api('GET', `admin/media?q=${encodeURIComponent('E2E alt')}`)).json.data[0]; mediaId = m?.id; ok(m, 'alt not saved');
});
await step('media: reject a disallowed file type with a message', async () => {
  await page.goto(URL_ + '/media'); await page.locator('ul.grid button').first().waitFor();
  await page.setInputFiles('input[type=file]', { name: 'evil.exe', mimeType: 'application/x-msdownload', buffer: Buffer.from('MZ') });
  await page.getByText(/not allowed/).waitFor();
});
await step('media: delete a file from the detail dialog', async () => {
  await page.goto(URL_ + '/media'); await page.getByLabel('Search files').fill('E2E alt'); await page.waitForTimeout(700);
  await page.locator('ul.grid button').first().click(); await page.getByRole('button', { name: 'Delete' }).click();
  await page.getByRole('dialog').filter({ hasText: 'Delete file?' }).getByRole('button', { name: 'Delete' }).click();
  await page.getByText('File deleted').waitFor();
  ok(!(await api('GET', `admin/media/${mediaId}`)).json?.id, 'still exists');
});

// ------------------------------------------------------------------ other content types: create, relation select, i18n, bool, number
await step('resource category: i18n names; resource: relation select + file via picker', async () => {
  await page.goto(URL_ + '/resource-categories/new');
  await page.getByLabel('Slug').fill(`e2e-cat-${sfx}`);
  await page.getByLabel('Name (English)').fill('E2E Cat'); await page.getByLabel('Name (Français)').fill('Cat E2E'); await page.getByLabel('Name (Português)').fill('Cat PT');
  await page.getByRole('button', { name: 'Create' }).click(); await page.waitForURL(/\/resource-categories\/(?!new)/);
  const cid = page.url().split('/').pop(); created.push(['resource-categories', cid]);
  ok((await api('GET', `admin/resource-categories/${cid}`)).json.names.fr === 'Cat E2E', 'fr name');
  await page.goto(URL_ + '/resources/new');
  await page.getByLabel(new RegExp('^Title\\*?$')).fill(`E2E resource ${sfx}`);
  await pickById('categoryId', 'E2E Cat');
  await page.getByLabel('External URL').fill('https://example.org/e2e.pdf');
  await pickById('status', 'Published');
  await page.getByRole('button', { name: 'Create' }).click(); await page.waitForURL(/\/resources\/(?!new)/);
  const rid = page.url().split('/').pop(); created.push(['resources', rid]);
  const r = (await api('GET', `admin/resources/${rid}`)).json; ok(r.categoryId === cid && r.externalUrl === 'https://example.org/e2e.pdf', 'resource fields');
});
await step('director: boolean switch + number sort order', async () => {
  await page.goto(URL_ + '/directors/new');
  await page.getByLabel(new RegExp('^Name\\*?$')).fill(`E2E Director ${sfx}`);
  await page.getByRole('switch', { name: 'Current board member' }).click(); // default true -> false
  await page.getByLabel('Sort order').fill('42');
  await page.getByRole('button', { name: 'Create' }).click(); await page.waitForURL(/\/directors\/(?!new)/);
  const id = page.url().split('/').pop(); created.push(['directors', id]);
  const d = (await api('GET', `admin/directors/${id}`)).json; ok(d.current === false && d.sortOrder === 42, JSON.stringify({ c: d.current, s: d.sortOrder }));
});
await step('hero slide: create with image from the picker, publish, appears on the public API with its image', async () => {
  await page.goto(URL_ + '/hero-slides/new');
  await page.getByLabel(new RegExp('^Headline\\*?$')).fill(`E2E slide ${sfx}`); await page.getByLabel(new RegExp('^Text$')).fill('E2E slide text');
  await page.getByLabel('Button label').fill('Go'); await page.getByLabel('Button link').fill('/services');
  await page.getByRole('button', { name: 'Choose' }).first().click(); const dlg = page.getByRole('dialog'); await dlg.locator('ul.grid button').first().waitFor(); await dlg.locator('ul.grid button').first().click();
  await pickById('status', 'Published'); await page.getByLabel('Sort order').fill('999');
  await page.getByRole('button', { name: 'Create' }).click(); await page.waitForURL(/\/hero-slides\/(?!new)/);
  const id = page.url().split('/').pop(); created.push(['hero-slides', id]);
  const pub = await (await fetch(`http://localhost:4000/api/v1/hero-slides?locale=en`)).json(); const mine = pub.data.find((x) => x.id === id);
  ok(mine && mine.image?.url && mine.ctaUrl === '/services' && mine.sortOrder === 999, 'slide not public / no image: ' + JSON.stringify(mine));
  await page.getByRole('link', { name: '+ FR' }).click(); await page.getByText(/Translating into Français/).waitFor();
});
await step('carousel settings: edit, save, validate, reset (and the public site receives them)', async () => {
  const before = await (await fetch('http://localhost:4000/api/v1/settings')).json();
  await page.goto(URL_ + '/hero-slides'); await page.getByRole('link', { name: 'Carousel settings' }).first().click(); await page.waitForURL('**/settings/hero');
  await page.getByRole('heading', { name: 'Carousel settings' }).waitFor();
  await page.locator('#interval').fill('2'); await page.getByRole('button', { name: 'Save settings' }).click(); await page.getByRole('alert').filter({ hasText: 'between 3 and 30' }).waitFor();
  await page.locator('#interval').fill('12'); await pickById('transition', 'Slide (photos move sideways)'); await pickById('height', 'Tall (almost full screen)');
  await page.getByRole('switch', { name: 'Show slide indicator dots' }).click(); // flips whatever the stored value is
  await page.getByRole('button', { name: 'Save settings' }).click(); await page.getByText('Carousel settings saved').waitFor();
  const after = (await (await fetch('http://localhost:4000/api/v1/settings')).json()).hero;
  ok(after.intervalSeconds === 12 && after.transition === 'slide' && after.height === 'tall' && after.showDots === !before.hero.showDots, 'not saved: ' + JSON.stringify(after));
  await page.reload(); ok((await page.locator('#interval').inputValue()) === '12', 'did not persist across reload');
  await page.getByRole('button', { name: 'Reset to defaults' }).click(); await page.getByRole('button', { name: 'Save settings' }).click(); await page.getByText('Carousel settings saved').waitFor();
  const reset = (await (await fetch('http://localhost:4000/api/v1/settings')).json()).hero; ok(JSON.stringify(reset) === JSON.stringify(before.hero), 'reset did not restore defaults');
});
await step('social links: edit, validate (rejects unsafe links), save, public site receives them', async () => {
  const before = (await (await fetch('http://localhost:4000/api/v1/settings')).json()).social;
  await page.goto(URL_ + '/settings/social'); await page.getByRole('heading', { name: 'Social links' }).waitFor();
  ok((await page.locator('input[id^=soc-]').count()) === 7, 'expected 7 social fields');
  ok((await page.locator('#soc-bluesky').inputValue()) === 'https://bsky.app/profile/wacren.bsky.social' && (await page.locator('#soc-photos').inputValue()) === 'https://photos.wacren.net/', 'defaults not shown');
  await page.locator('#soc-mastodon').fill('javascript:alert(1)'); await page.getByRole('button', { name: 'Save links' }).click(); await page.getByRole('alert').filter({ hasText: 'https://' }).waitFor();
  ok((await (await fetch('http://localhost:4000/api/v1/settings')).json()).social.mastodon === before.mastodon, 'unsafe link was saved');
  await page.locator('#soc-mastodon').fill('https://mastodon.social/@e2e'); await page.locator('#soc-bluesky').fill('https://bsky.app/profile/e2e.test'); await page.locator('#soc-video').fill('');
  await page.getByRole('button', { name: 'Save links' }).click(); await page.getByText('Social links saved').waitFor();
  const after = (await (await fetch('http://localhost:4000/api/v1/settings')).json()).social;
  ok(after.mastodon === 'https://mastodon.social/@e2e' && after.bluesky === 'https://bsky.app/profile/e2e.test' && after.video === '', 'not saved: ' + JSON.stringify(after));
  await page.reload(); ok((await page.locator('#soc-mastodon').inputValue()) === 'https://mastodon.social/@e2e', 'not persisted');
  for (const k of Object.keys(before)) await page.locator(`#soc-${k}`).fill(before[k]); await page.getByRole('button', { name: 'Save links' }).click(); await page.getByText('Social links saved').waitFor();
  ok(JSON.stringify((await (await fetch('http://localhost:4000/api/v1/settings')).json()).social) === JSON.stringify(before), 'not restored');
});
await step('back to top button appears on long admin pages and returns to the top', async () => {
  await page.goto(URL_ + '/news'); await page.locator('table tbody tr a').first().waitFor();
  ok(!(await page.getByRole('button', { name: 'Back to top' }).isVisible()), 'visible at top');
  await page.evaluate(() => window.scrollTo(0, 1800)); await page.getByRole('button', { name: 'Back to top' }).waitFor({ state: 'visible' });
  await page.getByRole('button', { name: 'Back to top' }).click(); await page.waitForFunction(() => window.scrollY === 0, null, { timeout: 4000 });
});
await step('event: datetime field round-trips', async () => {
  await page.goto(URL_ + '/events/new');
  await page.getByLabel(new RegExp('^Title\\*?$')).fill(`E2E event ${sfx}`);
  await page.locator('.ProseMirror').click(); await page.keyboard.type('x');
  await page.getByLabel('Starts').fill('2031-05-04T09:30');
  await page.getByRole('button', { name: 'Create' }).click(); await page.waitForURL(/\/events\/(?!new)/);
  const id = page.url().split('/').pop(); created.push(['events', id]);
  await page.reload(); ok((await page.getByLabel('Starts').inputValue()) === '2031-05-04T09:30', 'datetime changed on reload');
});

// ------------------------------------------------------------------ inbox, redirects, subscribers, users
await step('contact message: appears unhandled, mark handled in the UI', async () => {
  const r = await page.request.post(URL_.replace('3001', '4000') + '/api/v1/contact', { data: { name: `E2E Sender ${sfx}`, email: 'e2e@example.org', subject: `E2E subject ${sfx}`, message: 'hello from e2e' } });
  ok(r.ok(), 'contact post failed ' + r.status());
  await page.goto(URL_ + '/contact-messages'); await page.getByRole('link', { name: `E2E Sender ${sfx}` }).click();
  await page.getByLabel('Message').waitFor(); ok(await page.getByLabel('Message').inputValue() === 'hello from e2e', 'message text');
  await page.getByRole('switch', { name: 'Handled' }).click(); await page.getByRole('button', { name: 'Save changes' }).click(); await page.getByText('Changes saved').waitFor();
  const id = page.url().split('/').pop(); created.push(['contact-messages', id]);
  ok((await api('GET', `admin/contact-messages/${id}`)).json.handled === true, 'handled not saved');
});
await step('redirects: create then edit', async () => {
  await page.goto(URL_ + '/redirects/new');
  await page.getByLabel('From path').fill(`/en/e2e-${sfx}/`); await page.getByLabel('To path').fill('/en/');
  await page.getByRole('button', { name: 'Create' }).click(); await page.waitForURL(/\/redirects\/(?!new)/);
  const id = page.url().split('/').pop(); created.push(['redirects', id]);
  await page.getByLabel('To path').fill('/en/about-us/'); await page.getByRole('button', { name: 'Save changes' }).click(); await page.getByText('Changes saved').waitFor();
  ok((await api('GET', `admin/redirects/${id}`)).json.to === '/en/about-us/', 'redirect not updated');
});
await step('subscribers: create, CSV export link works', async () => {
  await page.goto(URL_ + '/subscribers/new'); await page.getByLabel('Email').fill(`e2e-${sfx}@example.org`);
  await page.getByRole('button', { name: 'Create' }).click(); await page.waitForURL(/\/subscribers\/(?!new)/); created.push(['subscribers', page.url().split('/').pop()]);
  const csv = await page.request.get(`${URL_}/api/proxy/admin/export/subscribers.csv`); ok((await csv.text()).includes(`e2e-${sfx}@example.org`), 'csv missing subscriber');
});
await step('users: create an Author, password rules enforced', async () => {
  await page.goto(URL_ + '/users/new');
  await page.getByLabel(new RegExp('^Name\\*?$')).fill('E2E Author'); await page.getByLabel('Email').fill(`e2e-author-${sfx}@example.org`);
  await page.getByLabel('Password').fill('short'); await pickById('role', 'Author – can only save drafts');
  await page.getByRole('button', { name: 'Create' }).click(); await page.getByText('At least 8 characters').waitFor();
  await page.getByLabel('Password').fill('E2E-pass-12345'); await page.getByRole('button', { name: 'Create' }).click();
  await page.waitForURL(/\/users\/(?!new)/); created.push(['users', page.url().split('/').pop()]);
});
await step('Author account: can sign in, cannot see Users, cannot delete, status forced to draft', async () => {
  const ctx2 = await browser.newContext(); const p2 = await ctx2.newPage();
  await p2.goto(URL_ + '/login'); await p2.getByLabel('Email').fill(`e2e-author-${sfx}@example.org`); await p2.getByLabel('Password').fill('E2E-pass-12345');
  await p2.getByRole('button', { name: 'Sign in' }).click(); await p2.waitForURL(URL_ + '/'); await p2.getByRole('heading', { name: /Welcome/ }).waitFor();
  ok(!(await p2.getByRole('link', { name: 'Users' }).count()), 'Users link visible to author');
  await p2.goto(URL_ + '/users'); await p2.getByText('Admins only').waitFor();
  await p2.goto(URL_ + '/news'); await p2.locator('table tbody tr').first().waitFor();
  ok(!(await p2.getByRole('button', { name: 'Delete' }).count()), 'delete visible to author');
  await p2.goto(URL_ + '/news/new'); await p2.getByText(/As an Author you can save drafts/).waitFor();
  await p2.goto(URL_ + '/settings/social'); await p2.getByText('Only Editors and Admins can change these links.').waitFor(); ok(!(await p2.getByRole('button', { name: 'Save links' }).count()), 'save visible to author');
  await p2.goto(URL_ + '/settings/hero'); await p2.getByText('Only Editors and Admins can change these settings.').waitFor(); ok(!(await p2.getByRole('button', { name: 'Save settings' }).count()), 'save button visible to author');
  await ctx2.close();
});
await step('change password screen validates mismatches', async () => {
  await page.goto(URL_ + '/account');
  await page.getByLabel('Current password').fill(PASSWORD); await page.getByLabel(new RegExp('^New password\\*?$')).fill('another-pass-1'); await page.getByLabel('Repeat new password').fill('different-pass-2');
  await page.getByRole('button', { name: 'Change password' }).click(); await page.getByText('do not match').waitFor();
});

// ------------------------------------------------------------------ responsive + logout
await step('mobile layout: menu button opens navigation drawer', async () => {
  await page.setViewportSize({ width: 390, height: 800 }); await page.goto(URL_ + '/');
  await page.getByRole('button', { name: 'Open menu' }).click(); await page.getByRole('dialog', { name: 'Navigation' }).getByRole('link', { name: 'News', exact: true }).click();
  await page.waitForURL(/\/news$/); await page.setViewportSize({ width: 1440, height: 900 });
});
await step('sign out returns to login and protects pages again', async () => {
  await page.getByRole('button', { name: 'Account menu' }).click(); await page.getByRole('menuitem', { name: 'Sign out' }).click();
  await page.waitForURL('**/login'); await page.goto(URL_ + '/news'); await page.waitForURL('**/login');
});

// ------------------------------------------------------------------ cleanup (re-login by API)
const login = await page.request.post(`${URL_}/api/auth/login`, { data: { email: EMAIL, password: PASSWORD } });
if (login.ok()) for (const [route, id] of created.reverse()) await api('DELETE', `admin/${route}/${id}`);
const tags = await api('GET', 'admin/tags?q=e2e&limit=50'); for (const t of tags.json?.data ?? []) if (t.slug === 'e2e-tag') await api('DELETE', `admin/tags/${t.id}`);

console.log(`\nbrowser console errors: ${consoleErrors.length}`); consoleErrors.slice(0, 8).forEach((e) => console.log('  ', e.slice(0, 200)));
console.log(`${pass} passed, ${fail} failed  (screenshots of failures: ${SHOTS})`);
await browser.close();
process.exit(fail ? 1 : 0);
