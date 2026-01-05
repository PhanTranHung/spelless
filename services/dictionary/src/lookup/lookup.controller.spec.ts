import { Test, TestingModule } from '@nestjs/testing';
import { LookupController } from './lookup.controller';
import { LookupService } from './lookup.service';
import { CmuDataFactoryService } from '../cmu-data-factory/cmu-data-factory.service';
import { PrismaService } from '../prisma/prisma.service';
import { DictionaryService } from '../dictionary/dictionary.service';

describe('LookupController', () => {
  let controller: LookupController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [LookupController],
      providers: [
        LookupService,
        { provide: CmuDataFactoryService, useValue: {} },
        { provide: PrismaService, useValue: {} },
        { provide: DictionaryService, useValue: {} },
      ],
    }).compile();

    controller = module.get<LookupController>(LookupController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
