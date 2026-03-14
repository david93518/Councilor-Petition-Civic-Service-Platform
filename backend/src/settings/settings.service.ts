import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SettingsService {
  constructor(private prisma: PrismaService) {}

  async getAll() {
    const rows = await this.prisma.siteSetting.findMany();
    const map: Record<string, string | boolean | number> = {};
    for (const r of rows) {
      if (r.type === 'boolean') map[r.key] = r.value === 'true';
      else if (r.type === 'number') map[r.key] = parseFloat(r.value || '0');
      else map[r.key] = r.value || '';
    }
    return map;
  }

  async set(key: string, value: string | boolean | number) {
    const valStr = typeof value === 'string' ? value : String(value);
    const type = typeof value === 'boolean' ? 'boolean' : typeof value === 'number' ? 'number' : 'string';
    return this.prisma.siteSetting.upsert({
      where: { key },
      update: { value: valStr, type },
      create: { key, value: valStr, type, description: '' },
    });
  }

  async setMany(data: Record<string, string | boolean | number>) {
    const results = [];
    for (const [key, value] of Object.entries(data)) {
      results.push(await this.set(key, value));
    }
    return results;
  }

  async getHomeBlocks() {
    return this.prisma.homeBlock.findMany({ orderBy: { sortOrder: 'asc' } });
  }

  async updateHomeBlock(blockKey: string, data: { isVisible?: boolean; sortOrder?: number; config?: object }) {
    return this.prisma.homeBlock.update({
      where: { blockKey },
      data,
    });
  }
}
