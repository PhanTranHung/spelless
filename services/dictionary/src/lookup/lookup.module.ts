import { Module } from '@nestjs/common';
import { LookupService } from './lookup.service';
import { LookupController } from './lookup.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { CmuDataFactoryModule } from '../cmu-data-factory/cmu-data-factory.module';

@Module({
  imports: [PrismaModule, CmuDataFactoryModule],
  providers: [LookupService],
  controllers: [LookupController],
})
export class LookupModule { }
