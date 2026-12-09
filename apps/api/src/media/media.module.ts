import { BadRequestException, Controller, Delete, Module, Param, Post, Body, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { unlink } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard, RolesGuard, Roles } from '../auth/auth';

export const uploadDir = () => resolve(process.env.UPLOAD_DIR || './uploads');
const ALLOWED = /^(image\/(png|jpe?g|gif|webp|svg\+xml|avif)|application\/(pdf|zip|msword|vnd\.openxmlformats-officedocument\.[\w.]+|vnd\.ms-(excel|powerpoint))|video\/mp4|text\/csv)$/;

@Controller('admin/media')
@UseGuards(JwtAuthGuard, RolesGuard)
class MediaController {
  constructor(private prisma: PrismaService) {}

  @Post()
  @UseInterceptors(FileInterceptor('file', {
    storage: diskStorage({
      destination: (_req, _f, cb) => {
        const d = new Date();
        const dir = join(uploadDir(), String(d.getFullYear()), String(d.getMonth() + 1).padStart(2, '0'));
        mkdirSync(dir, { recursive: true });
        cb(null, dir);
      },
      filename: (_req, f, cb) => cb(null, `${randomUUID()}${extname(f.originalname).toLowerCase()}`),
    }),
    limits: { fileSize: 50 * 1024 * 1024 },
    fileFilter: (_req, f, cb) => (ALLOWED.test(f.mimetype) ? cb(null, true) : cb(new BadRequestException(`File type ${f.mimetype} not allowed`), false)),
  }))
  async upload(@UploadedFile() file: Express.Multer.File, @Body('alt') alt?: string) {
    if (!file) throw new BadRequestException('Send a multipart field named "file"');
    // NOTE: file.path uses OS separators — normalize to forward slashes so the key (and public URL)
    // is identical on Windows and Linux; slicing by uploadDir length avoids separator mismatch.
    const key = file.path.slice(uploadDir().length).replace(/^[\\/]+/, '').split(/[\\/]/).join('/');
    const base = (process.env.PUBLIC_API_URL || '').replace(/\/$/, '');
    return this.prisma.media.create({ data: { key, url: `${base}/uploads/${key}`, mime: file.mimetype, size: file.size, alt: alt ?? file.originalname } });
  }

  @Delete(':id') @Roles('ADMIN', 'EDITOR')
  async remove(@Param('id') id: string) {
    const m = await this.prisma.media.delete({ where: { id } });
    await unlink(join(uploadDir(), m.key)).catch(() => {});
    return { ok: true };
  }
}
@Module({ controllers: [MediaController] })
export class MediaModule {}
