import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PetitionStatus, PetitionSource } from '@prisma/client';

function generateCaseNumber(): string {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, '0');
  return `C${date}${random}`;
}

function generateQueryPassword(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

@Injectable()
export class PetitionsService {
  constructor(private prisma: PrismaService) {}

  async findAll(params: {
    status?: PetitionStatus;
    categoryId?: number;
    assigneeId?: string;
    page?: number;
    limit?: number;
  }) {
    const { status, categoryId, assigneeId, page = 1, limit = 20 } = params;
    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    if (categoryId) where.categoryId = categoryId;
    if (assigneeId) where.assigneeId = assigneeId;

    const [items, total] = await Promise.all([
      this.prisma.petition.findMany({
        where,
        include: {
          category: true,
          assignee: { select: { id: true, name: true, email: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.petition.count({ where }),
    ]);

    return { items, total, page, limit };
  }

  async findByCaseNumber(caseNumber: string) {
    return this.prisma.petition.findUnique({
      where: { caseNumber },
      include: { category: true, assignee: true, comments: true },
    });
  }

  async findByCaseNumberForPublic(caseNumber: string, queryPassword: string) {
    const petition = await this.prisma.petition.findFirst({
      where: { caseNumber, queryPassword },
      include: {
        category: true,
        comments: { where: { isVisibleToPetitioner: true }, orderBy: { createdAt: 'desc' } },
      },
    });
    if (!petition) return null;
    return petition;
  }

  async findOne(id: number) {
    const petition = await this.prisma.petition.findUnique({
      where: { id },
      include: {
        category: true,
        assignee: true,
        comments: { include: { author: { select: { id: true, name: true } } } },
        attachments: { include: { media: true } },
      },
    });
    if (!petition) throw new NotFoundException('案件不存在');
    return petition;
  }

  async createPublic(data: {
    categoryId: number;
    district?: string;
    petitionerName: string;
    petitionerPhone: string;
    petitionerEmail: string;
    petitionerAddress?: string;
    description: string;
    source?: PetitionSource;
    lineUserId?: string;
  }) {
    let caseNumber: string;
    do {
      caseNumber = generateCaseNumber();
    } while (await this.prisma.petition.findUnique({ where: { caseNumber } }));

    const queryPassword = generateQueryPassword();

    return this.prisma.petition.create({
      data: {
        ...data,
        caseNumber,
        queryPassword,
        source: data.source ?? 'web',
        status: 'received',
        consentAccepted: true,
        consentAt: new Date(),
        receivedAt: new Date(),
      },
      include: { category: true },
    });
  }

  async create(data: Parameters<PetitionsService['createPublic']>[0], createdBy?: string) {
    return this.createPublic(data);
  }

  async assign(id: number, assigneeId: string | null, actorId: string) {
    const petition = await this.findOne(id);
    const old = petition.assigneeId;
    const newId = assigneeId || null;
    await this.prisma.petitionLog.create({
      data: { petitionId: id, action: 'assign', oldValue: { assigneeId: old }, newValue: { assigneeId: newId }, actorId },
    });
    return this.prisma.petition.update({
      where: { id },
      data: { assigneeId: newId },
      include: { assignee: true, category: true },
    });
  }

  async updateStatus(id: number, status: PetitionStatus, actorId: string, remark?: string) {
    const petition = await this.findOne(id);
    const updates: Record<string, unknown> = { status };
    if (status === 'closed' || status === 'rejected') updates.closedAt = new Date();

    await this.prisma.petitionLog.create({
      data: {
        petitionId: id,
        action: 'status_change',
        oldValue: { status: petition.status },
        newValue: { status },
        actorId,
        remark,
      },
    });

    return this.prisma.petition.update({
      where: { id },
      data: updates,
      include: { assignee: true, category: true },
    });
  }

  async addComment(
    petitionId: number,
    data: { type: 'internal' | 'reply'; content: string; authorId: string },
  ) {
    return this.prisma.petitionComment.create({
      data: {
        petitionId,
        ...data,
        isVisibleToPetitioner: data.type === 'reply',
      },
      include: { author: { select: { id: true, name: true } } },
    });
  }
}
