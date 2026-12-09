import { Body, Controller, Get, Header, HttpCode, Module, Post, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { IsEmail, IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/auth';

class ContactDto {
  @IsString() @MaxLength(200) name: string;
  @IsEmail() email: string;
  @IsOptional() @IsString() @MaxLength(300) subject?: string;
  @IsString() @MaxLength(10000) message: string;
  @IsOptional() @IsIn(['en', 'fr', 'pt']) locale?: 'en' | 'fr' | 'pt';
  @IsOptional() @IsString() website?: string; // honeypot – must stay empty
}
class SubscribeDto {
  @IsEmail() email: string;
  @IsOptional() @IsIn(['en', 'fr', 'pt']) locale?: 'en' | 'fr' | 'pt';
}

@Controller()
class FormsController {
  constructor(private prisma: PrismaService) {}

  @Post('contact') @Throttle({ default: { limit: Number(process.env.FORM_LIMIT || 5), ttl: 60000 } })
  async contact(@Body() d: ContactDto) {
    if (d.website) return { ok: true }; // bot: pretend success
    await this.prisma.contactMessage.create({ data: { name: d.name, email: d.email, subject: d.subject, message: d.message, locale: d.locale ?? 'en' } });
    return { ok: true };
  }

  @Post('subscribe') @HttpCode(200) @Throttle({ default: { limit: Number(process.env.FORM_LIMIT || 5), ttl: 60000 } })
  async subscribe(@Body() d: SubscribeDto) {
    await this.prisma.subscriber.upsert({ where: { email: d.email.toLowerCase() }, update: {}, create: { email: d.email.toLowerCase(), locale: d.locale } });
    return { ok: true };
  }

  @Get('admin/export/subscribers.csv') @UseGuards(JwtAuthGuard) @Header('content-type', 'text/csv')
  async exportSubscribers() {
    const rows = await this.prisma.subscriber.findMany({ orderBy: { createdAt: 'asc' } });
    return 'email,locale,createdAt\n' + rows.map((r) => `${r.email},${r.locale},${r.createdAt.toISOString()}`).join('\n');
  }

  @Get('health')
  async health() { await this.prisma.$queryRaw`SELECT 1`; return { status: 'ok', time: new Date().toISOString() }; }
}
@Module({ controllers: [FormsController] })
export class FormsModule {}
