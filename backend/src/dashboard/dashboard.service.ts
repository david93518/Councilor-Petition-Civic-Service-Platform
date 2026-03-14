import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PostStatus } from '@prisma/client';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getStats(userId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const threeDaysAgo = new Date(today);
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

    // 今日新案件
    const newToday = await this.prisma.petition.count({
      where: { createdAt: { gte: today } },
    });

    // 待回覆（處理中、待補件等非終態）
    const pendingReply = await this.prisma.petition.count({
      where: {
        status: { in: ['received', 'pending_contact', 'in_progress', 'pending_supplement', 'forwarded'] },
      },
    });

    // 處理中
    const inProgress = await this.prisma.petition.count({
      where: { status: 'in_progress' },
    });

    // 今日已結案
    const closedToday = await this.prisma.petition.count({
      where: { closedAt: { gte: today }, status: 'closed' },
    });

    // 超過 3 天未處理
    const overdue = await this.prisma.petition.findMany({
      where: {
        status: { in: ['received', 'pending_contact'] },
        createdAt: { lt: threeDaysAgo },
      },
      take: 10,
      include: { category: true },
    });

    // 待審核文章
    const pendingPosts = await this.prisma.post.count({
      where: { status: 'pending', deletedAt: null },
    });

    return {
      today: { newPetitions: newToday, closedPetitions: closedToday },
      pendingReply,
      inProgress,
      overdue,
      pendingPosts,
    };
  }
}
