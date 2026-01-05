import { Module } from '@nestjs/common';
import { DictionaryService } from './dictionary.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [DictionaryService],
  exports: [DictionaryService],
})
export class DictionaryModule { }
