// Downloads every wp-content/uploads file referenced by the scraped JSON.
import { readdir, readFile, writeFile, mkdir, access } from 'node:fs/promises';
import path from 'node:path';

const RAW = path.resolve('data/raw');
const OUT = path.resolve('data/media');
const urls = new Set();
for (const dir of await readdir(RAW, { withFileTypes: true })) {
  if (!dir.isDirectory()) continue;
  for (const f of await readdir(path.join(RAW, dir.name))) {
    const j = JSON.parse(await readFile(path.join(RAW, dir.name, f), 'utf8'));
    j.media?.forEach((u) => urls.add(u));
  }
}
console.log(`${urls.size} media files`);
const queue = [...urls];
const failed = [];
let n = 0;
await Promise.all(Array.from({ length: 6 }, async () => {
  while (queue.length) {
    const u = queue.shift();
    const dest = path.join(OUT, new URL(u).pathname.replace('/wp-content/uploads/', ''));
    if (await access(dest).then(() => true, () => false)) continue;
    try {
      const r = await fetch(u, { headers: { 'user-agent': 'Mozilla/5.0 (WACREN-migration)' } });
      if (!r.ok) throw new Error(r.status);
      await mkdir(path.dirname(dest), { recursive: true });
      await writeFile(dest, Buffer.from(await r.arrayBuffer()));
    } catch (e) { failed.push(u); }
    if (++n % 50 === 0) console.log(`${n}/${urls.size}`);
  }
}));
await writeFile(path.join(OUT, '_failed.json'), JSON.stringify(failed, null, 1)).catch(() => {});
console.log(`done, failed ${failed.length}`);
