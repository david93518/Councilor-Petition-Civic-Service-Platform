import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class FaqService {
  constructor(private prisma: PrismaService) {}

  async findAll(published?: boolean) {
    const where = published ? { isPublished: true } : {};
    return this.prisma.faq.findMany({
      where,
      orderBy: { sortOrder: 'asc' },
    });
  }

  async findOne(id: number) {
    const faq = await this.prisma.faq.findUnique({ where: { id } });
    if (!faq) throw new NotFoundException('FAQ 不存在');
    return faq;
  }

  async create(data: { question: string; answer: string; sortOrder?: number; isPublished?: boolean }) {
    return this.prisma.faq.create({
      data: { ...data, isPublished: data.isPublished ?? true },
    });
  }

  async update(id: number, data: { question?: string; answer?: string; sortOrder?: number; isPublished?: boolean }) {
    await this.findOne(id);
    return this.prisma.faq.update({ where: { id }, data });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.faq.delete({ where: { id } });
  }
}
