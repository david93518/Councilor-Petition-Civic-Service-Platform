import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PostStatus } from '@prisma/client';

@Injectable()
export class PostsService {
  constructor(private prisma: PrismaService) {}

  async findAll(params: { status?: PostStatus; postTypeId?: number; page?: number; limit?: number }) {
    const { status, postTypeId, page = 1, limit = 20 } = params;
    const where: Record<string, unknown> = { deletedAt: null };
    if (status) where.status = status;
    if (postTypeId) where.postTypeId = postTypeId;

    const [items, total] = await Promise.all([
      this.prisma.post.findMany({
        where,
        include: { postType: true, author: { select: { id: true, name: true, email: true } }, coverMedia: true },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.post.count({ where }),
    ]);

    return { items, total, page, limit };
  }

  async findOne(id: number) {
    const post = await this.prisma.post.findFirst({
      where: { id, deletedAt: null },
      include: { postType: true, author: true, coverMedia: true, postMedia: { include: { media: true }, orderBy: { sortOrder: 'asc' } } },
    });
    if (!post) throw new NotFoundException('文章不存在');
    return post;
  }

  async create(data: {
    postTypeId: number;
    title: string;
    slug?: string;
    content: string;
    excerpt?: string;
    coverMediaId?: number;
    authorId: string;
    status?: PostStatus;
    publishedAt?: Date;
  }) {
    const slug = data.slug || `${Date.now()}-${data.title.slice(0, 30).replace(/\s/g, '-')}`;
    const status = data.status ?? 'draft';
    const publishedAt = status === 'published' && !data.publishedAt ? new Date() : data.publishedAt;
    return this.prisma.post.create({
      data: {
        ...data,
        slug,
        status,
        publishedAt,
      },
      include: { postType: true, author: { select: { id: true, name: true } } },
    });
  }

  async update(id: number, data: Partial<Parameters<PostsService['create']>[0]>) {
    const existing = await this.prisma.post.findFirst({
      where: { id, deletedAt: null },
      select: { publishedAt: true },
    });
    if (!existing) throw new NotFoundException('文章不存在');
    const updateData = { ...data };
    if (data.status === 'published' && !existing.publishedAt && data.publishedAt === undefined) {
      (updateData as { publishedAt: Date }).publishedAt = new Date();
    }
    return this.prisma.post.update({
      where: { id },
      data: updateData,
      include: { postType: true, author: { select: { id: true, name: true } } },
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.post.update({ where: { id }, data: { deletedAt: new Date() } });
  }
}
