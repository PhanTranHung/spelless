import { Module } from '@nestjs/common';
import { CmuDataFactoryService } from './cmu-data-factory.service';
import { PrismaModule } from '../prisma/prisma.module';
import { CmuDataFactoryController } from './cmu-data-factory.controller';

@Module({
  imports: [PrismaModule],
  controllers: [CmuDataFactoryController],
  providers: [CmuDataFactoryService],
  exports: [CmuDataFactoryService],
})
export class CmuDataFactoryModule { }
