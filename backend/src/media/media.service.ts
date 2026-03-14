import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as path from 'path';
import * as fs from 'fs';

@Injectable()
export class MediaService {
  private uploadDir: string;

  constructor(private prisma: PrismaService) {
    this.uploadDir = process.env.STORAGE_PATH || './uploads';
    if (!fs.existsSync(this.uploadDir)) fs.mkdirSync(this.uploadDir, { recursive: true });
  }

  async findAll(params: { albumId?: number; search?: string; page?: number; limit?: number }) {
    const { albumId, search, page = 1, limit = 24 } = params;
    const where: Record<string, unknown> = {};
    if (albumId) where.albumId = albumId;
    if (search) where.OR = [{ fileName: { contains: search, mode: 'insensitive' } }, { altText: { contains: search, mode: 'insensitive' } }];

    const [items, total] = await Promise.all([
      this.prisma.media.findMany({
        where,
        include: { album: true },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.media.count({ where }),
    ]);
    return { items, total, page, limit };
  }

  async findOne(id: number) {
    const media = await this.prisma.media.findUnique({ where: { id } });
    if (!media) throw new NotFoundException('媒體不存在');
    return media;
  }

  async create(data: {
    fileName: string;
    filePath: string;
    fileType: string;
    fileSize: bigint;
    mimeType: string;
    altText?: string;
    albumId?: number;
    uploadedById?: string;
  }) {
    return this.prisma.media.create({ data });
  }

  async saveFile(file: Express.Multer.File, userId?: string): Promise<{ id: number; path: string }> {
    const ext = path.extname(file.originalname) || path.extname(file.mimetype.split('/')[1] || '');
    const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
    const relPath = path.join('media', name).replace(/\\/g, '/');
    const fullPath = path.join(this.uploadDir, relPath);
    const dir = path.dirname(fullPath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(fullPath, file.buffer);

    const media = await this.create({
      fileName: file.originalname,
      filePath: relPath,
      fileType: file.mimetype.split('/')[0] || 'application',
      fileSize: BigInt(file.size),
      mimeType: file.mimetype,
      uploadedById: userId,
    });
    return { id: media.id, path: `/uploads/${relPath}` };
  }

  async delete(id: number) {
    const media = await this.findOne(id);
    const fullPath = path.join(this.uploadDir, media.filePath);
    if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
    return this.prisma.media.delete({ where: { id } });
  }
}
