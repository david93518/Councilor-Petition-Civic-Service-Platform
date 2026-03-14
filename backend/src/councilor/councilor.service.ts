import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CouncilorService {
  constructor(private prisma: PrismaService) {}

  async getActive() {
    const c = await this.prisma.councilor.findFirst({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    });
    return c;
  }

  async findAll() {
    return this.prisma.councilor.findMany({ orderBy: { sortOrder: 'asc' } });
  }

  async findOne(id: number) {
    const c = await this.prisma.councilor.findUnique({ where: { id } });
    if (!c) throw new NotFoundException('議員資料不存在');
    return c;
  }

  async create(data: {
    name: string;
    district?: string;
    party?: string;
    tagline?: string;
    photoUrl?: string;
    aboutContent?: string;
    serviceOfficeName?: string;
    serviceAddress?: string;
    servicePhone?: string;
    serviceEmail?: string;
    contactContent?: string;
    sortOrder?: number;
    isActive?: boolean;
  }) {
    return this.prisma.councilor.create({
      data: {
        ...data,
        isActive: data.isActive ?? true,
      },
    });
  }

  async update(id: number, data: Partial<Parameters<CouncilorService['create']>[0]>) {
    await this.findOne(id);
    return this.prisma.councilor.update({ where: { id }, data });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.councilor.delete({ where: { id } });
  }
}
