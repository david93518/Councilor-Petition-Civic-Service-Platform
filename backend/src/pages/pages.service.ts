import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PagesService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.page.findMany({ orderBy: { code: 'asc' } });
  }

  async findByCode(code: string) {
    const page = await this.prisma.page.findUnique({
      where: { code },
      include: { sections: { orderBy: { sortOrder: 'asc' } } },
    });
    if (!page) throw new NotFoundException('頁面不存在');
    return page;
  }

  async update(code: string, data: { name?: string; content?: string; metaTitle?: string; metaDescription?: string; isPublished?: boolean; updatedById?: string }) {
    await this.findByCode(code);
    return this.prisma.page.update({
      where: { code },
      data,
    });
  }
}
