import { Module } from '@nestjs/common';
import { CouncilorService } from './councilor.service';
import { CouncilorController } from './councilor.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [CouncilorController],
  providers: [CouncilorService],
  exports: [CouncilorService],
})
export class CouncilorModule {}
