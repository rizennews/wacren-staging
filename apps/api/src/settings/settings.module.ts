import { BadRequestException, Body, Controller, Get, Module, NotFoundException, Param, Put, UseGuards } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RevalidateService } from '../common/revalidate.service';
import { JwtAuthGuard, Roles, RolesGuard } from '../auth/auth';

export const HERO_DEFAULTS = {
  autoplay: true,
  intervalSeconds: 7,
  transition: 'fade' as 'fade' | 'slide',
  height: 'standard' as 'compact' | 'standard' | 'tall',
  overlay: 'medium' as 'soft' | 'medium' | 'strong',
  showArrows: true,
  showDots: true,
};
type Hero = typeof HERO_DEFAULTS;

function validateHero(v: any): Hero {
  if (!v || typeof v !== 'object' || Array.isArray(v)) throw new BadRequestException('Settings must be a JSON object');
  const out: Hero = { ...HERO_DEFAULTS };
  for (const k of ['autoplay', 'showArrows', 'showDots'] as const) {
    if (k in v) { if (typeof v[k] !== 'boolean') throw new BadRequestException(`${k} must be true or false`); out[k] = v[k]; }
  }
  if ('intervalSeconds' in v) {
    const n = Number(v.intervalSeconds);
    if (!Number.isFinite(n) || n < 3 || n > 30) throw new BadRequestException('intervalSeconds must be a number between 3 and 30');
    out.intervalSeconds = Math.round(n);
  }
  const oneOf = <K extends 'transition' | 'height' | 'overlay'>(k: K, allowed: readonly Hero[K][]) => {
    if (k in v) { if (!allowed.includes(v[k])) throw new BadRequestException(`${k} must be one of: ${allowed.join(', ')}`); out[k] = v[k]; }
  };
  oneOf('transition', ['fade', 'slide']);
  oneOf('height', ['compact', 'standard', 'tall']);
  oneOf('overlay', ['soft', 'medium', 'strong']);
  return out;
}

export const SOCIAL_NETWORKS = ['facebook', 'x', 'linkedin', 'bluesky', 'mastodon', 'photos', 'video'] as const;
// WACREN's own channels; an empty value hides that icon on the website
export const SOCIAL_DEFAULTS: Record<(typeof SOCIAL_NETWORKS)[number], string> = {
  facebook: 'https://www.facebook.com/WACRENinfo',
  x: 'https://twitter.com/wacren',
  linkedin: 'https://www.linkedin.com/company/west-and-central-african-research-and-education-network/',
  bluesky: 'https://bsky.app/profile/wacren.bsky.social',
  mastodon: 'https://mastodon.social/@WACREN',
  photos: 'https://photos.wacren.net/',
  video: 'https://video.wacren.net/',
};

function validateSocial(v: any) {
  if (!v || typeof v !== 'object' || Array.isArray(v)) throw new BadRequestException('Settings must be a JSON object');
  const out = { ...SOCIAL_DEFAULTS };
  for (const k of SOCIAL_NETWORKS) {
    if (!(k in v)) continue;
    const val = typeof v[k] === 'string' ? v[k].trim() : v[k];
    if (typeof val !== 'string') throw new BadRequestException(`${k} must be a web address or empty`);
    if (val !== '' && (val.length > 300 || !/^https?:\/\/[^\s<>"']+$/i.test(val))) throw new BadRequestException(`${k} must be empty or a full link starting with https://`);
    out[k] = val;
  }
  return out;
}

/** defaults overlaid with stored values, restricted to the keys the group defines */
const known = (defaults: object, stored: object) => {
  const merged: Record<string, unknown> = { ...defaults, ...stored };
  return Object.fromEntries(Object.keys(defaults).map((k) => [k, merged[k]]));
};

/** Add a group here (defaults + validator) to introduce a new settings page. */
const GROUPS: Record<string, { defaults: object; validate: (v: any) => object }> = {
  hero: { defaults: HERO_DEFAULTS, validate: validateHero },
  social: { defaults: SOCIAL_DEFAULTS, validate: validateSocial },
};

@Controller()
class SettingsController {
  constructor(private prisma: PrismaService, private reval: RevalidateService) {}

  private async read(key: string) {
    const row = await this.prisma.setting.findUnique({ where: { key } });
    return known(GROUPS[key].defaults, (row?.value as object) ?? {});
  }

  /** Public: every group with defaults filled in. Nothing secret lives in settings. */
  @Get('settings')
  async all() {
    const rows = await this.prisma.setting.findMany();
    const stored = new Map(rows.map((r) => [r.key, r.value as object]));
    return Object.fromEntries(Object.entries(GROUPS).map(([k, g]) => [k, known(g.defaults, stored.get(k) ?? {})]));
  }

  @Get('admin/settings/:key') @UseGuards(JwtAuthGuard)
  get(@Param('key') key: string) {
    if (!GROUPS[key]) throw new NotFoundException();
    return this.read(key);
  }

  @Put('admin/settings/:key') @UseGuards(JwtAuthGuard, RolesGuard) @Roles('ADMIN', 'EDITOR')
  async put(@Param('key') key: string, @Body() body: any) {
    if (!GROUPS[key]) throw new NotFoundException();
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new BadRequestException('Settings must be a JSON object');
    const value = GROUPS[key].validate({ ...(await this.read(key)), ...body }); // partial updates keep the other values
    await this.prisma.setting.upsert({ where: { key }, update: { value }, create: { key, value } });
    this.reval.trigger('settings');
    return value;
  }
}

@Module({ controllers: [SettingsController] })
export class SettingsModule {}
