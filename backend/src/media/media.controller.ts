import { Controller, Get, Post, Delete, Param, Query, UseGuards, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Multer } from 'multer';
import { MediaService } from './media.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';

@Controller('media')
@UseGuards(JwtAuthGuard)
export class MediaController {
  constructor(private mediaService: MediaService) {}

  @Get()
  findAll(
    @Query('albumId') albumId?: string,
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.mediaService.findAll({
      albumId: albumId ? parseInt(albumId, 10) : undefined,
      search,
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 24,
    });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.mediaService.findOne(parseInt(id, 10));
  }

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  upload(@UploadedFile() file: Express.Multer.File, @CurrentUser() user: { id: string }) {
    if (!file) throw new BadRequestException('請選擇要上傳的檔案');
    return this.mediaService.saveFile(file, user.id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.mediaService.delete(parseInt(id, 10));
  }
}
