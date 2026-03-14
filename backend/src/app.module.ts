import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { PostsModule } from './posts/posts.module';
import { PagesModule } from './pages/pages.module';
import { MediaModule } from './media/media.module';
import { PetitionsModule } from './petitions/petitions.module';
import { FaqModule } from './faq/faq.module';
import { NotificationsModule } from './notifications/notifications.module';
import { SettingsModule } from './settings/settings.module';
import { AuditModule } from './audit/audit.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { PublicModule } from './public/public.module';
import { CouncilorModule } from './councilor/councilor.module';
import { PrismaModule } from './prisma/prisma.module';
import { UploadsModule } from './uploads/uploads.module';
import { CaptchaModule } from './captcha/captcha.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([
      { name: 'default', ttl: 60000, limit: 100 },
    ]),
    PrismaModule,
    AuthModule,
    UsersModule,
    PostsModule,
    PagesModule,
    MediaModule,
    PetitionsModule,
    FaqModule,
    NotificationsModule,
    SettingsModule,
    AuditModule,
    DashboardModule,
    PublicModule,
    CouncilorModule,
    UploadsModule,
    CaptchaModule,
  ],
})
export class AppModule {}
