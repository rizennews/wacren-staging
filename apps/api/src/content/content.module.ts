import { Body, Controller, Delete, Get, Inject, Module, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard, RolesGuard, Roles } from '../auth/auth';
import { CONFIGS, ResourceConfig } from './content.config';
import { ContentService } from './content.service';

/** Builds the public (GET) and admin (CRUD) controllers for one resource. */
function makeControllers(cfg: ResourceConfig): any[] {
  const out: any[] = [];
  const mode = cfg.detail ?? 'slug';

  if (cfg.public !== false) {
    if (mode === 'path') {
      @Controller(cfg.route)
      class PublicPaths {
        constructor(@Inject(ContentService) private s: ContentService) {}
        @Get() list(@Query() q: any) { return this.s.listPublic(cfg, q); }
        @Get('by-path') byPath(@Query() q: any) { return this.s.detailPublic(cfg, q.path ?? '', q); }
      }
      out.push(PublicPaths);
    } else if (mode === 'slug') {
      @Controller(cfg.route)
      class PublicSlugs {
        constructor(@Inject(ContentService) private s: ContentService) {}
        @Get() list(@Query() q: any) { return this.s.listPublic(cfg, q); }
        @Get(':slug') one(@Param('slug') slug: string, @Query() q: any) { return this.s.detailPublic(cfg, slug, q); }
      }
      out.push(PublicSlugs);
    } else {
      @Controller(cfg.route)
      class PublicList {
        constructor(@Inject(ContentService) private s: ContentService) {}
        @Get() list(@Query() q: any) { return this.s.listPublic(cfg, q); }
      }
      out.push(PublicList);
    }
  }

  @Controller('admin/' + cfg.route)
  @UseGuards(JwtAuthGuard, RolesGuard)
  class Admin {
    constructor(@Inject(ContentService) private s: ContentService) {}
    @Get() list(@Query() q: any) { return this.s.listAdmin(cfg, q); }
    @Get(':id') one(@Param('id') id: string) { return this.s.getAdmin(cfg, id); }
    @Post() create(@Body() b: any, @Req() r: any) {
      if (cfg.noCreate) throw new (require('@nestjs/common').MethodNotAllowedException)('Use the dedicated endpoint');
      return this.s.create(cfg, b, r.user.role);
    }
    @Patch(':id') update(@Param('id') id: string, @Body() b: any, @Req() r: any) { return this.s.update(cfg, id, b, r.user.role); }
    @Delete(':id') @Roles('ADMIN', 'EDITOR') remove(@Param('id') id: string) {
      if (cfg.noDelete) throw new (require('@nestjs/common').MethodNotAllowedException)('Use the dedicated endpoint');
      return this.s.remove(cfg, id);
    }
  }
  out.push(Admin);
  return out;
}

@Module({ controllers: CONFIGS.flatMap(makeControllers), providers: [ContentService], exports: [ContentService] })
export class ContentModule {}
