import { Controller, Get, Put, Body, Param, UseGuards } from '@nestjs/common';
import { SettingsService } from './settings.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('settings')
export class SettingsController {
  constructor(private settingsService: SettingsService) {}

  @Get()
  getAll() {
    return this.settingsService.getAll();
  }

  @Put()
  @UseGuards(JwtAuthGuard)
  setMany(@Body() body: Record<string, string | boolean | number>) {
    return this.settingsService.setMany(body);
  }

  @Get('home-blocks')
  getHomeBlocks() {
    return this.settingsService.getHomeBlocks();
  }

  @Put('home-blocks/:blockKey')
  @UseGuards(JwtAuthGuard)
  updateHomeBlock(@Param('blockKey') blockKey: string, @Body() body: { isVisible?: boolean; sortOrder?: number; config?: object }) {
    return this.settingsService.updateHomeBlock(blockKey, body);
  }
}
