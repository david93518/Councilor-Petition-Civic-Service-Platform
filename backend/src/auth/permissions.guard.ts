import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { SetMetadata } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export const PERMISSIONS_KEY = 'permissions';

/** 標記此路徑需要哪些權限（具備任一即可） */
export const RequirePermissions = (...codes: string[]) => SetMetadata(PERMISSIONS_KEY, codes);

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const codes = this.reflector.get<string[]>(PERMISSIONS_KEY, context.getHandler());
    if (!codes?.length) return true;

    const req = context.switchToHttp().getRequest();
    const user = req.user;
    if (!user?.id) return false;

    // 系統管理員（admin 角色）擁有全部權限
    const roles = (user.userRoles as Array<{ role?: { code?: string } }>) ?? [];
    if (roles.some((ur) => ur.role?.code === 'admin')) return true;

    const permIds = await this.prisma.userPermission.findMany({
      where: { userId: user.id },
      select: { permissionId: true },
    });
    const userPermIds = new Set(permIds.map((p) => p.permissionId));

    const perms = await this.prisma.permission.findMany({
      where: { code: { in: codes } },
      select: { id: true },
    });
    for (const p of perms) {
      if (userPermIds.has(p.id)) return true;
    }
    return false;
  }
}
