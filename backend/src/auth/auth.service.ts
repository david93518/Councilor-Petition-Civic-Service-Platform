import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { PrismaService } from '../prisma/prisma.service';
import { CaptchaService } from '../captcha/captcha.service';
import { LoginLockService } from './login-lock.service';
import { LoginLogService } from './login-log.service';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private prisma: PrismaService,
    private captchaService: CaptchaService,
    private loginLockService: LoginLockService,
    private loginLogService: LoginLogService,
  ) {}

  async validateUser(email: string, password: string) {
    const user = await this.usersService.findByEmail(email);
    if (!user || !user.isActive) return null;
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return null;
    const { passwordHash: _, ...result } = user;
    return result;
  }

  async login(
    email: string,
    password: string,
    captchaToken: string,
    captchaAnswer: string,
    meta?: { ipAddress?: string; userAgent?: string },
  ) {
    const ip = meta?.ipAddress;
    const ua = meta?.userAgent;

    if (!captchaToken || !captchaAnswer || !this.captchaService.verify(captchaToken, captchaAnswer)) {
      await this.loginLogService.log({ email, success: false, ipAddress: ip, userAgent: ua });
      throw new UnauthorizedException('驗證碼錯誤或已過期');
    }

    const locked = await this.loginLockService.isLocked(email);
    if (locked) {
      const mins = await this.loginLockService.getRemainingMinutes(email);
      await this.loginLogService.log({ email, success: false, ipAddress: ip, userAgent: ua });
      throw new UnauthorizedException(`登入失敗次數過多，請 ${mins} 分鐘後再試`);
    }

    const user = await this.validateUser(email, password);
    if (!user) {
      await this.loginLockService.recordFail(email);
      await this.loginLogService.log({ email, success: false, ipAddress: ip, userAgent: ua });
      throw new UnauthorizedException('帳號或密碼錯誤');
    }

    await this.loginLockService.clearLock(email);
    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });
    await this.loginLogService.log({
      email,
      userId: user.id,
      success: true,
      ipAddress: ip,
      userAgent: ua,
    });

    const safeUser = this.toSafeUser(user);
    return {
      access_token: this.jwtService.sign({ sub: user.id, email: user.email }),
      user: safeUser,
    };
  }

  async getProfile(userId: string) {
    const user = await this.usersService.findById(userId);
    return this.toSafeUser(user);
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    if (!newPassword || newPassword.length < 6)
      throw new BadRequestException('新密碼至少 6 碼');
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException('使用者不存在');
    const ok = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!ok) throw new UnauthorizedException('目前密碼錯誤');
    const hash = await bcrypt.hash(newPassword, 10);
    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash: hash },
    });
    return { success: true };
  }

  private toSafeUser(user: Record<string, unknown>) {
    const userRoles = (user.userRoles as Array<{ role?: { name?: string; code?: string } }>) ?? [];
    const roles = userRoles.map((ur) => ur.role?.name).filter(Boolean);
    const isAdmin = userRoles.some((ur) => ur.role?.code === 'admin');

    // 系統管理員擁有全部權限；其餘從 UserPermission 取得
    const permissions = isAdmin
      ? ['users.read', 'users.create', 'users.update', 'users.delete', 'posts.manage', 'petitions.manage', 'petitions.assign', 'councilor.manage', 'faq.manage', 'settings.manage', 'pages.manage', 'login_logs.read']
      : (user.userPermissions as Array<{ permission?: { code?: string } }>)?.map((up) => up.permission?.code).filter(Boolean) ?? [];

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      roles,
      permissions,
    };
  }
}
