import { Controller, Post, Get, Body, UseGuards, Req, Query } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { IsEmail, IsString, MinLength, IsOptional } from 'class-validator';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { CurrentUser } from './current-user.decorator';
import { LoginLogService } from './login-log.service';
import { RequirePermissions } from './permissions.guard';
import { PermissionsGuard } from './permissions.guard';

class LoginDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsString()
  captchaToken: string;

  @IsString()
  captchaAnswer: string;
}

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private loginLogService: LoginLogService,
  ) {}

  @Post('login')
  @Throttle({ default: { limit: 10, ttl: 900000 } }) // 15 分鐘內 10 次
  async login(@Body() dto: LoginDto, @Req() req: { ip?: string; headers?: Record<string, string | string[] | undefined> }) {
    const ff = req.headers?.['x-forwarded-for'];
    const ip = req.ip || (typeof ff === 'string' ? ff.split(',')[0]?.trim() : Array.isArray(ff) ? ff[0] : undefined);
    const ua = req.headers?.['user-agent'];
    const uaStr = typeof ua === 'string' ? ua : Array.isArray(ua) ? ua[0] : undefined;
    return this.authService.login(dto.email, dto.password, dto.captchaToken, dto.captchaAnswer, {
      ipAddress: ip,
      userAgent: uaStr,
    });
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  async profile(@CurrentUser() user: { id: string }) {
    return this.authService.getProfile(user.id);
  }

  @Post('change-password')
  @UseGuards(JwtAuthGuard)
  async changePassword(
    @CurrentUser() user: { id: string },
    @Body() body: { currentPassword: string; newPassword: string },
  ) {
    return this.authService.changePassword(user.id, body.currentPassword, body.newPassword);
  }

  @Get('login-logs')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('login_logs.read')
  async loginLogs(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('email') email?: string,
  ) {
    return this.loginLogService.findAll({
      page: page ? parseInt(page, 10) : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
      email,
    });
  }
}
