import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { CouncilorService } from './councilor.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('councilor')
export class CouncilorController {
  constructor(private councilorService: CouncilorService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  findAll() {
    return this.councilorService.findAll();
  }

  @Get('active')
  getActive() {
    return this.councilorService.getActive();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  findOne(@Param('id') id: string) {
    return this.councilorService.findOne(parseInt(id, 10));
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Body() body: Record<string, unknown>) {
    return this.councilorService.create(body as Parameters<CouncilorService['create']>[0]);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  update(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    return this.councilorService.update(parseInt(id, 10), body as Record<string, unknown>);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id') id: string) {
    return this.councilorService.remove(parseInt(id, 10));
  }
}
