import 'reflect-metadata';
import { config } from 'dotenv';
config();
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { mkdirSync } from 'node:fs';
import { AppModule } from './app.module';
import { PrismaExceptionFilter } from './common/prisma-exception.filter';
import { uploadDir } from './media/media.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.setGlobalPrefix('api/v1', { exclude: [] });
  app.enableCors({ origin: (process.env.CORS_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean), credentials: true });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.useGlobalFilters(new PrismaExceptionFilter());
  mkdirSync(uploadDir(), { recursive: true });
  app.useStaticAssets(uploadDir(), { prefix: '/uploads/' });
  await app.listen(process.env.PORT || 4000);
  console.log(`WACREN API listening on :${process.env.PORT || 4000}/api/v1`);
}
bootstrap();
