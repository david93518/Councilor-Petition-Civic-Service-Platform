import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PetitionsService } from './petitions.service';
import { CaptchaService } from '../captcha/captcha.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';
import { Throttle } from '@nestjs/throttler';
import { PetitionStatus } from '@prisma/client';

@Controller('petitions')
export class PetitionsController {
  constructor(
    private petitionsService: PetitionsService,
    private prisma: PrismaService,
    private captchaService: CaptchaService,
  ) {}

  @Throttle({ default: { limit: 20, ttl: 300000 } }) // 5 分鐘內最多 20 次查詢
  @Get('public/query')
  async queryPublic(
    @Query('caseNumber') caseNumber: string,
    @Query('queryPassword') queryPassword: string,
    @Query('captchaToken') captchaToken: string,
    @Query('captchaAnswer') captchaAnswer: string,
  ) {
    if (!captchaToken || !captchaAnswer || !this.captchaService.verify(captchaToken, captchaAnswer)) {
      throw new BadRequestException('驗證碼錯誤或已過期，請重新取得驗證碼');
    }
    return this.petitionsService.findByCaseNumberForPublic(caseNumber, queryPassword);
  }

  @Throttle({ default: { limit: 5, ttl: 3600000 } }) // 1 小時內最多 5 次陳情
  @Post('public')
  createPublic(@Body() body: Record<string, unknown>) {
    const { captchaToken, captchaAnswer, ...rest } = body;
    if (!captchaToken || !captchaAnswer || !this.captchaService.verify(String(captchaToken), String(captchaAnswer))) {
      throw new BadRequestException('驗證碼錯誤或已過期，請重新取得驗證碼');
    }
    return this.petitionsService.createPublic(rest as Parameters<PetitionsService['createPublic']>[0]);
  }

  @Get('categories')
  getCategories() {
    return this.prisma.petitionCategory.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    });
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  findAll(
    @Query('status') status?: PetitionStatus,
    @Query('categoryId') categoryId?: string,
    @Query('assigneeId') assigneeId?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.petitionsService.findAll({
      status,
      categoryId: categoryId ? parseInt(categoryId, 10) : undefined,
      assigneeId,
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 20,
    });
  }

  @Get('by-case/:caseNumber')
  @UseGuards(JwtAuthGuard)
  async findByCaseNumber(@Param('caseNumber') caseNumber: string) {
    const p = await this.petitionsService.findByCaseNumber(caseNumber);
    if (!p) throw new NotFoundException('查無此案件');
    return p;
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  findOne(@Param('id') id: string) {
    return this.petitionsService.findOne(parseInt(id, 10));
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Body() body: { categoryId: number; petitionerName: string; petitionerPhone: string; petitionerEmail: string; description: string; district?: string; petitionerAddress?: string; source?: 'web' | 'line'; lineUserId?: string }, @CurrentUser() user: { id: string }) {
    return this.petitionsService.createPublic(body);
  }

  @Put(':id/assign')
  @UseGuards(JwtAuthGuard)
  assign(@Param('id') id: string, @Body() body: { assigneeId?: string | null }, @CurrentUser() user: { id: string }) {
    return this.petitionsService.assign(parseInt(id, 10), body.assigneeId || null, user.id);
  }

  @Put(':id/status')
  @UseGuards(JwtAuthGuard)
  updateStatus(
    @Param('id') id: string,
    @Body() body: { status: PetitionStatus; remark?: string },
    @CurrentUser() user: { id: string },
  ) {
    return this.petitionsService.updateStatus(parseInt(id, 10), body.status, user.id, body.remark);
  }

  @Post(':id/comments')
  @UseGuards(JwtAuthGuard)
  addComment(
    @Param('id') id: string,
    @Body() body: { type: 'internal' | 'reply'; content: string },
    @CurrentUser() user: { id: string },
  ) {
    return this.petitionsService.addComment(parseInt(id, 10), {
      ...body,
      authorId: user.id,
    });
  }
}
