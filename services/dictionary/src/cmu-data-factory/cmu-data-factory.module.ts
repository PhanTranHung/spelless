import { Module } from '@nestjs/common';
import { CmuDataFactoryService } from './cmu-data-factory.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [CmuDataFactoryService],
  exports: [CmuDataFactoryService],
})
export class CmuDataFactoryModule { }
