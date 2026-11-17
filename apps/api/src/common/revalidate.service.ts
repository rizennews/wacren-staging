import { Global, Injectable, Logger, Module } from '@nestjs/common';

/** Tells the Next.js site to revalidate a cache tag after content changes (fire-and-forget). */
@Injectable()
export class RevalidateService {
  private log = new Logger('Revalidate');
  /** `hint` (language / slug / page path of the changed item) lets the website rebuild exactly the pages that changed. */
  trigger(tag: string, hint: { locale?: string; slug?: string; path?: string } = {}) {
    const url = process.env.REVALIDATE_URL;
    if (!url) return;
    fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ tag, ...hint, secret: process.env.REVALIDATE_SECRET }) })
      .then((r) => { if (!r.ok) this.log.warn(`revalidate ${tag} rejected by the website (HTTP ${r.status}) – check REVALIDATE_SECRET matches on both sides`); })
      .catch((e) => this.log.warn(`revalidate ${tag} failed: ${e.message}`));
  }
}
@Global()
@Module({ providers: [RevalidateService], exports: [RevalidateService] })
export class RevalidateModule {}
