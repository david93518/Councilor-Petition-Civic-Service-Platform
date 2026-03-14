import { Controller, Get, Put, Body, Param, UseGuards } from '@nestjs/common';
import { PagesService } from './pages.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';

@Controller('pages')
@UseGuards(JwtAuthGuard)
export class PagesController {
  constructor(private pagesService: PagesService) {}

  @Get()
  findAll() {
    return this.pagesService.findAll();
  }

  @Get(':code')
  findByCode(@Param('code') code: string) {
    return this.pagesService.findByCode(code);
  }

  @Put(':code')
  update(
    @Param('code') code: string,
    @Body() body: { name?: string; content?: string; metaTitle?: string; metaDescription?: string; isPublished?: boolean },
    @CurrentUser() user: { id: string },
  ) {
    return this.pagesService.update(code, { ...body, updatedById: user.id });
  }
}
