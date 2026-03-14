import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './jwt.strategy';
import { UsersModule } from '../users/users.module';
import { CaptchaModule } from '../captcha/captcha.module';
import { LoginLockService } from './login-lock.service';
import { LoginLogService } from './login-log.service';
import { PermissionsGuard } from './permissions.guard';

@Module({
  imports: [
    UsersModule,
    CaptchaModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'dev-secret-change-in-prod',
      signOptions: { expiresIn: process.env.JWT_EXPIRES_IN || '7d' },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, LoginLockService, LoginLogService, PermissionsGuard],
  exports: [AuthService, JwtModule, LoginLogService],
})
export class AuthModule {}
