import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class LoginLogService {
  constructor(private prisma: PrismaService) {}

  async log(data: {
    email: string;
    userId?: string;
    success: boolean;
    ipAddress?: string;
    userAgent?: string;
  }): Promise<void> {
    await this.prisma.loginLog.create({
      data: {
        email: data.email.toLowerCase().trim(),
        userId: data.userId,
        success: data.success,
        ipAddress: data.ipAddress?.slice(0, 45),
        userAgent: data.userAgent?.slice(0, 500),
      },
    });
  }

  async findAll(params: { page?: number; limit?: number; email?: string }) {
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(100, Math.max(1, params.limit ?? 50));
    const skip = (page - 1) * limit;
    const where = params.email
      ? { email: { contains: params.email, mode: 'insensitive' as const } }
      : {};
    const [items, total] = await Promise.all([
      this.prisma.loginLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.loginLog.count({ where }),
    ]);
    return { items, total, page, limit };
  }
}
