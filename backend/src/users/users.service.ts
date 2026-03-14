import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
      include: {
        userRoles: { include: { role: true } },
        userPermissions: { include: { permission: true } },
      },
    });
  }

  async findById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        userRoles: { include: { role: true } },
        userPermissions: { include: { permission: true } },
      },
    });
    if (!user) throw new NotFoundException('使用者不存在');
    const { passwordHash: _, ...result } = user;
    return result;
  }

  async findAll() {
    const users = await this.prisma.user.findMany({
      include: {
        userRoles: { include: { role: true } },
        userPermissions: { include: { permission: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return users.map(({ passwordHash: _, ...u }) => u);
  }

  async create(data: {
    email: string;
    password: string;
    name: string;
    phone?: string;
    roleIds?: number[];
    permissionIds?: number[];
  }) {
    const hash = await bcrypt.hash(data.password, 10);
    const user = await this.prisma.user.create({
      data: {
        email: data.email,
        passwordHash: hash,
        name: data.name,
        phone: data.phone,
        userRoles: data.roleIds?.length
          ? { create: data.roleIds.map((roleId) => ({ roleId })) }
          : undefined,
        userPermissions: data.permissionIds?.length
          ? { create: data.permissionIds.map((permissionId) => ({ permissionId })) }
          : undefined,
      },
      include: {
        userRoles: { include: { role: true } },
        userPermissions: { include: { permission: true } },
      },
    });
    const { passwordHash: _, ...result } = user;
    return result;
  }

  async update(id: string, data: { name?: string; phone?: string; permissionIds?: number[] }) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('使用者不存在');

    if (data.permissionIds !== undefined) {
      await this.prisma.userPermission.deleteMany({ where: { userId: id } });
      if (data.permissionIds.length > 0) {
        await this.prisma.userPermission.createMany({
          data: data.permissionIds.map((permissionId) => ({ userId: id, permissionId })),
        });
      }
    }

    const updated = await this.prisma.user.update({
      where: { id },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.phone !== undefined && { phone: data.phone }),
      },
      include: {
        userRoles: { include: { role: true } },
        userPermissions: { include: { permission: true } },
      },
    });
    const { passwordHash: _, ...result } = updated;
    return result;
  }

  async resetPassword(id: string, newPassword: string) {
    if (!newPassword || newPassword.length < 6)
      throw new BadRequestException('新密碼至少 6 碼');
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('使用者不存在');
    const hash = await bcrypt.hash(newPassword, 10);
    await this.prisma.user.update({
      where: { id },
      data: { passwordHash: hash },
    });
    return { success: true };
  }

  async remove(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('使用者不存在');
    await this.prisma.user.delete({ where: { id } });
    return { success: true };
  }
}
