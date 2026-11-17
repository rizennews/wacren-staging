import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { PrismaModule } from './prisma/prisma.service';
import { RevalidateModule } from './common/revalidate.service';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { MediaModule } from './media/media.module';
import { FormsModule } from './forms/forms.module';
import { SearchModule } from './search/search.module';
import { SettingsModule } from './settings/settings.module';
import { ContentModule } from './content/content.module';

@Module({
  imports: [
    ThrottlerModule.forRoot([{ ttl: 60000, limit: Number(process.env.THROTTLE_LIMIT || 120) }]),
    PrismaModule, RevalidateModule, AuthModule, UsersModule,
    MediaModule, FormsModule, SearchModule, SettingsModule,
    ContentModule, // last: generic routes must not shadow the dedicated ones above
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
