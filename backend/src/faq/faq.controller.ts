import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { FaqService } from './faq.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('faq')
export class FaqController {
  constructor(private faqService: FaqService) {}

  @Get()
  findAll(@Query('published') published?: string) {
    return this.faqService.findAll(published === 'true');
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  findOne(@Param('id') id: string) {
    return this.faqService.findOne(parseInt(id, 10));
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Body() body: { question: string; answer: string; sortOrder?: number; isPublished?: boolean }) {
    return this.faqService.create(body);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  update(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    return this.faqService.update(parseInt(id, 10), body as Parameters<FaqService['update']>[1]);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id') id: string) {
    return this.faqService.remove(parseInt(id, 10));
  }
}
