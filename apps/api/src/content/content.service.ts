import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service';
import { RevalidateService } from '../common/revalidate.service';
import { parseLocale, sanitizeData, slugify } from '../common/util';
import { Q, ResourceConfig } from './content.config';

const SYSTEM = ['id', 'createdAt', 'updatedAt'];
// media id column -> name of the embedded object added to public responses
const MEDIA_FIELDS: Record<string, string> = { coverImageId: 'coverImage', photoId: 'photo', logoId: 'logo', fileId: 'file', thumbnailId: 'thumbnail', heroImageId: 'heroImage', imageId: 'image' };

@Injectable()
export class ContentService {
  constructor(private prisma: PrismaService, private reval: RevalidateService) {}
  private d(cfg: ResourceConfig): any { return (this.prisma as any)[cfg.model]; }

  private visible(cfg: ResourceConfig) {
    if (!cfg.status) return {};
    return cfg.published
      ? { OR: [{ status: 'PUBLISHED' }, { status: 'SCHEDULED', publishedAt: { lte: new Date() } }] }
      : { status: 'PUBLISHED' };
  }

  private paging(cfg: ResourceConfig, q: Q) {
    const max = cfg.maxLimit ?? 100;
    const limit = Math.min(Math.max(parseInt(q.limit ?? '', 10) || 20, 1), max);
    const page = Math.max(parseInt(q.page ?? '', 10) || 1, 1);
    return { limit, page, skip: (page - 1) * limit };
  }

  private searchWhere(cfg: ResourceConfig, q: Q) {
    if (!q.q || !cfg.search?.length) return {};
    return { OR: cfg.search.map((f) => ({ [f]: { contains: q.q, mode: 'insensitive' } })) };
  }

  private async run(cfg: ResourceConfig, q: Q, where: any) {
    const { limit, page, skip } = this.paging(cfg, q);
    const [data, total] = await this.prisma.$transaction([
      this.d(cfg).findMany({ where, orderBy: cfg.order?.(q), include: cfg.include, skip, take: limit }),
      this.d(cfg).count({ where }),
    ]);
    return { data, meta: { page, limit, total, totalPages: Math.max(Math.ceil(total / limit), 1) } };
  }

  /** Public clients cannot look media up by id, so embed the resolved file ({ url, alt, mime, … }) next to each id column. */
  private async attachMedia<T extends Record<string, any>>(rows: T[]): Promise<T[]> {
    const ids = new Set<string>();
    for (const r of rows) for (const f of Object.keys(MEDIA_FIELDS)) if (r[f]) ids.add(r[f]);
    if (!ids.size) return rows;
    const found = await this.prisma.media.findMany({ where: { id: { in: [...ids] } }, select: { id: true, url: true, alt: true, mime: true, size: true, width: true, height: true } });
    const byId = new Map(found.map((m) => [m.id, m]));
    for (const r of rows as any[]) for (const [f, k] of Object.entries(MEDIA_FIELDS)) if (r[f]) r[k] = byId.get(r[f]) ?? null;
    return rows;
  }

  // ---------- public ----------
  async listPublic(cfg: ResourceConfig, q: Q) {
    const and: any[] = [this.visible(cfg), this.searchWhere(cfg, q), cfg.filters?.(q) ?? {}];
    if (cfg.localized) {
      const locale = parseLocale(q.locale)!;
      if (cfg.translated && locale !== 'en' && q.fallback !== 'false') {
        // locale rows + English rows that have no translation in this locale yet
        const have = await this.d(cfg).findMany({ where: { locale, ...this.visible(cfg) }, select: { translationGroupId: true } });
        and.push({ OR: [{ locale }, { locale: 'en', translationGroupId: { notIn: have.map((h: any) => h.translationGroupId) } }] });
      } else and.push({ locale });
    }
    // Years that have content (ignores the year filter itself, so a year switcher can always show every year).
    const yearsWhere = cfg.yearField ? { AND: [...and] } : null;
    if (cfg.yearField && /^\d{4}$/.test(q.year ?? '')) {
      const y = Number(q.year);
      and.push({ [cfg.yearField]: { gte: new Date(Date.UTC(y, 0, 1)), lt: new Date(Date.UTC(y + 1, 0, 1)) } });
    }
    const out: any = await this.run(cfg, q, { AND: and });
    if (cfg.yearField && yearsWhere) {
      const rows = await this.d(cfg).findMany({ where: yearsWhere, select: { [cfg.yearField]: true } });
      out.meta.years = [...new Set<number>(rows.map((r: any) => (r[cfg.yearField!] ? new Date(r[cfg.yearField!]).getUTCFullYear() : 0)).filter(Boolean))].sort((a, b) => b - a);
    }
    await this.attachMedia(out.data);
    return out;
  }

  async detailPublic(cfg: ResourceConfig, key: string, q: Q) {
    const field = cfg.detail === 'path' ? 'path' : 'slug';
    if (field === 'path') key = key.replace(/^\/+|\/+$/g, '');
    const locale = parseLocale(q.locale)!;
    const rows = await this.d(cfg).findMany({ where: { AND: [{ [field]: key }, this.visible(cfg)] }, include: cfg.include });
    let row = rows.find((r: any) => r.locale === locale) ?? rows[0];
    if (!row) throw new NotFoundException();
    if (cfg.translated) {
      const siblings = await this.d(cfg).findMany({
        where: { AND: [{ translationGroupId: row.translationGroupId }, this.visible(cfg)] },
        select: { locale: true, [field]: true },
      });
      if (row.locale !== locale) {
        const sib = siblings.find((s: any) => s.locale === locale);
        if (sib) row = await this.d(cfg).findFirst({ where: { translationGroupId: row.translationGroupId, locale }, include: cfg.include });
      }
      await this.attachMedia([row]);
      return { ...row, translations: siblings };
    }
    await this.attachMedia([row]);
    return row;
  }

  // ---------- admin ----------
  async listAdmin(cfg: ResourceConfig, q: Q) {
    const and: any[] = [this.searchWhere(cfg, q), cfg.filters?.(q) ?? {}];
    if (cfg.status && q.status) and.push({ status: q.status.toUpperCase() });
    if (cfg.localized && q.locale) and.push({ locale: parseLocale(q.locale) });
    return this.run(cfg, q, { AND: and });
  }

  async getAdmin(cfg: ResourceConfig, id: string) {
    const row = await this.d(cfg).findUnique({ where: { id }, include: cfg.include });
    if (!row) throw new NotFoundException();
    if (cfg.translated) {
      row.translations = await this.d(cfg).findMany({ where: { translationGroupId: row.translationGroupId }, select: { id: true, locale: true, status: true } });
    }
    return row;
  }

  private prepare(cfg: ResourceConfig, body: Record<string, any>, role: string, creating: boolean) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new BadRequestException('Body must be a JSON object');
    const data = sanitizeData({ ...body });
    for (const k of SYSTEM) delete data[k];
    if (cfg.localized && data.locale !== undefined) parseLocale(data.locale);
    if (creating) {
      if (cfg.translated && !data.translationGroupId) data.translationGroupId = randomUUID();
      if (cfg.slugFrom && !data.slug && typeof data[cfg.slugFrom] === 'string') data.slug = slugify(data[cfg.slugFrom]);
    }
    if (cfg.status && role === 'AUTHOR' && ['PUBLISHED', 'SCHEDULED'].includes(data.status)) data.status = 'DRAFT'; // authors cannot publish
    if (cfg.published && data.status === 'PUBLISHED' && creating && data.publishedAt == null) data.publishedAt = new Date(); // null (blank form field) or absent
    for (const k of ['publishedAt', 'startsAt', 'endsAt', 'closesAt']) if (typeof data[k] === 'string') data[k] = new Date(data[k]);
    if (cfg.tags && Array.isArray(data.tags)) {
      const locale = data.locale ?? 'en';
      // tags may be plain names ("Open Science") or { name, slug } to pin an exact slug (used by the importer)
      const items = data.tags
        .map((t: string | { name: string; slug?: string }) => (typeof t === 'string'
          ? { name: t.trim(), slug: slugify(t) }
          : { name: String(t.name).trim(), slug: t.slug || slugify(String(t.name)) }))
        .filter((t: any) => t.slug);
      data.tags = { ...(creating ? {} : { set: [] }), connectOrCreate: items.map((t: any) => ({ where: { slug_locale: { slug: t.slug, locale } }, create: { slug: t.slug, name: t.name, locale } })) };
    } else delete data.tags;
    return data;
  }

  async create(cfg: ResourceConfig, body: any, role: string) {
    const row = await this.d(cfg).create({ data: this.prepare(cfg, body, role, true), include: cfg.include });
    this.reval.trigger(cfg.route, { locale: row.locale, slug: row.slug, path: row.path });
    return row;
  }
  async update(cfg: ResourceConfig, id: string, body: any, role: string) {
    const data = this.prepare(cfg, body, role, false);
    // a published item always has a publish date: keep the existing one, else stamp now
    if (cfg.published && data.status === 'PUBLISHED' && !data.publishedAt) {
      const cur = await this.d(cfg).findUnique({ where: { id }, select: { publishedAt: true } });
      data.publishedAt = cur?.publishedAt ?? new Date();
    }
    const row = await this.d(cfg).update({ where: { id }, data, include: cfg.include });
    this.reval.trigger(cfg.route, { locale: row.locale, slug: row.slug, path: row.path });
    return row;
  }
  async remove(cfg: ResourceConfig, id: string) {
    const row = await this.d(cfg).delete({ where: { id } });
    this.reval.trigger(cfg.route, { locale: row.locale, slug: row.slug, path: row.path });
    return { ok: true };
  }
}
