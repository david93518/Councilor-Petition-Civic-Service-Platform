import { Controller, Get, Header, Param, Query } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

/** 民眾前台專用 API，全部免登入 */
@Controller('public')
export class PublicController {
  constructor(private prisma: PrismaService) {}

  @Get('posts')
  async getPosts(
    @Query('page') page = '1',
    @Query('limit') limit = '10',
    @Query('postTypeId') postTypeId?: string,
  ) {
    const pageNum = parseInt(page, 10) || 1;
    const limitNum = Math.min(parseInt(limit, 10) || 10, 30);
    const where: Record<string, unknown> = {
      status: 'published',
      deletedAt: null,
      publishedAt: { lte: new Date() },
    };
    if (postTypeId) where.postTypeId = parseInt(postTypeId, 10);

    const [items, total] = await Promise.all([
      this.prisma.post.findMany({
        where,
        include: {
          postType: { select: { id: true, name: true, code: true } },
          coverMedia: { select: { id: true, filePath: true, altText: true } },
        },
        orderBy: { publishedAt: 'desc' },
        skip: (pageNum - 1) * limitNum,
        take: limitNum,
      }),
      this.prisma.post.count({ where }),
    ]);
    return { items, total, page: pageNum, limit: limitNum };
  }

  @Get('posts/by-id/:id')
  async getPost(@Param('id') id: string) {
    const post = await this.prisma.post.findFirst({
      where: {
        id: parseInt(id, 10),
        status: 'published',
        deletedAt: null,
        publishedAt: { lte: new Date() },
      },
      include: {
        postType: true,
        coverMedia: true,
        postMedia: { include: { media: true }, orderBy: { sortOrder: 'asc' } },
        author: { select: { id: true, name: true } },
      },
    });
    if (!post) return null;
    return post;
  }

  @Get('posts/slug/:slug')
  async getPostBySlug(@Param('slug') slug: string) {
    const post = await this.prisma.post.findFirst({
      where: {
        slug,
        status: 'published',
        deletedAt: null,
        publishedAt: { lte: new Date() },
      },
      include: {
        postType: true,
        coverMedia: true,
        postMedia: { include: { media: true }, orderBy: { sortOrder: 'asc' } },
        author: { select: { id: true, name: true } },
      },
    });
    return post;
  }

  @Get('post-types')
  getPostTypes() {
    return this.prisma.postType.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    });
  }

  @Get('pages/:code')
  @Header('Cache-Control', 'no-store, no-cache, must-revalidate')
  async getPage(@Param('code') code: string) {
    const page = await this.prisma.page.findUnique({
      where: { code, isPublished: true },
      include: { sections: { where: { isVisible: true }, orderBy: { sortOrder: 'asc' } } },
    });
    return page;
  }

  @Get('faq')
  @Header('Cache-Control', 'no-store, no-cache, must-revalidate')
  getFaq() {
    return this.prisma.faq.findMany({
      where: { isPublished: true },
      orderBy: { sortOrder: 'asc' },
    });
  }

  @Get('councilor')
  @Header('Cache-Control', 'no-store, no-cache, must-revalidate')
  async getCouncilor() {
    const c = await this.prisma.councilor.findFirst({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    });
    return c;
  }

  @Get('settings')
  @Header('Cache-Control', 'no-store, no-cache, must-revalidate')
  async getSettings() {
    const rows = await this.prisma.siteSetting.findMany();
    const map: Record<string, string | boolean | number> = {};
    for (const r of rows) {
      if (r.type === 'boolean') map[r.key] = r.value === 'true';
      else if (r.type === 'number') map[r.key] = parseFloat(r.value || '0');
      else map[r.key] = r.value || '';
    }
    return map;
  }

  @Get('home-blocks')
  getHomeBlocks() {
    return this.prisma.homeBlock.findMany({
      where: { isVisible: true },
      orderBy: { sortOrder: 'asc' },
    });
  }
}
