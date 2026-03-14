import { Controller, Get, UseGuards } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermissionsGuard } from '../auth/permissions.guard';
import { RequirePermissions } from '../auth/permissions.guard';

@Controller('permissions')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@RequirePermissions('users.read', 'users.create', 'users.update')
export class PermissionsController {
  constructor(private prisma: PrismaService) {}

  @Get()
  async findAll() {
    const list = await this.prisma.permission.findMany({
      orderBy: [{ module: 'asc' }, { id: 'asc' }],
    });
    if (list.length === 0) {
      const defaults = [
        { code: 'users.read', name: '查看帳號', module: 'users' },
        { code: 'users.create', name: '新增帳號', module: 'users' },
        { code: 'users.update', name: '編輯帳號', module: 'users' },
        { code: 'users.delete', name: '刪除帳號', module: 'users' },
        { code: 'posts.manage', name: '文章管理', module: 'posts' },
        { code: 'petitions.manage', name: '陳情案件管理', module: 'petitions' },
        { code: 'petitions.assign', name: '指派案件', module: 'petitions' },
        { code: 'councilor.manage', name: '議員主資料', module: 'councilor' },
        { code: 'faq.manage', name: '常見問題', module: 'faq' },
        { code: 'settings.manage', name: '網站設定', module: 'settings' },
        { code: 'pages.manage', name: '頁面管理', module: 'pages' },
        { code: 'login_logs.read', name: '查看登入紀錄', module: 'auth' },
      ];
      for (const p of defaults) {
        await this.prisma.permission.upsert({ where: { code: p.code }, update: {}, create: p });
      }
      return this.prisma.permission.findMany({
        orderBy: [{ module: 'asc' }, { id: 'asc' }],
      });
    }
    return list;
  }
}
