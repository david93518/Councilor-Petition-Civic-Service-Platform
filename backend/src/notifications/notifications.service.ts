import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class NotificationsService {
  constructor(private prisma: PrismaService) {}

  async findAll(userId: string, params: { isRead?: boolean; page?: number; limit?: number }) {
    const { isRead, page = 1, limit = 20 } = params;
    const where: Record<string, unknown> = { userId };
    if (isRead !== undefined) where.isRead = isRead;

    const [items, total, unreadCount] = await Promise.all([
      this.prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.notification.count({ where }),
      this.prisma.notification.count({ where: { userId, isRead: false } }),
    ]);

    return { items, total, page, limit, unreadCount };
  }

  async markAsRead(userId: string, id?: number) {
    const where: { userId: string; id?: number } = { userId };
    if (id) where.id = id;
    await this.prisma.notification.updateMany({
      where,
      data: { isRead: true, readAt: new Date() },
    });
    return { ok: true };
  }
}
