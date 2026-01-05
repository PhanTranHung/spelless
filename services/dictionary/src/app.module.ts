import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { CmuDataFactoryModule } from './cmu-data-factory/cmu-data-factory.module';
import { DictionaryModule } from './dictionary/dictionary.module';
import { LookupModule } from './lookup/lookup.module';

@Module({
  imports: [PrismaModule, CmuDataFactoryModule, DictionaryModule, LookupModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
