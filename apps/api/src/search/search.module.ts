import { Controller, Get, Module, Query } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { parseLocale } from '../common/util';

const TARGETS = [
  { type: 'news', model: 'news', field: 'title', key: 'slug' },
  { type: 'events', model: 'event', field: 'title', key: 'slug' },
  { type: 'projects', model: 'project', field: 'title', key: 'slug' },
  { type: 'programmes', model: 'programme', field: 'title', key: 'slug' },
  { type: 'resources', model: 'resource', field: 'title', key: 'slug' },
  { type: 'jobs', model: 'job', field: 'title', key: 'slug' },
  { type: 'videos', model: 'video', field: 'title', key: 'slug' },
  { type: 'newsletters', model: 'newsletter', field: 'title', key: 'slug' },
  { type: 'pages', model: 'page', field: 'title', key: 'path' },
];

@Controller('search')
class SearchController {
  constructor(private prisma: PrismaService) {}
  @Get()
  async search(@Query('q') q?: string, @Query('locale') loc?: string, @Query('limit') limit?: string) {
    const term = (q ?? '').trim();
    if (term.length < 2) return { query: term, results: [] };
    const locale = parseLocale(loc);
    const take = Math.min(parseInt(limit ?? '', 10) || 8, 25);
    const groups = await Promise.all(TARGETS.map(async (t) => {
      const rows = await (this.prisma as any)[t.model].findMany({
        where: { locale, status: 'PUBLISHED', [t.field]: { contains: term, mode: 'insensitive' } },
        select: { [t.field]: true, [t.key]: true, locale: true }, take,
      });
      return rows.map((r: any) => ({ type: t.type, title: r[t.field], [t.key]: r[t.key], locale: r.locale }));
    }));
    return { query: term, results: groups.flat() };
  }
}
@Module({ controllers: [SearchController] })
export class SearchModule {}
