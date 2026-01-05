import { Test, TestingModule } from '@nestjs/testing';
import { CmuDataFactoryService } from './cmu-data-factory.service';
import { PrismaService } from '../prisma/prisma.service';

describe('CmuDataFactoryService', () => {
  let service: CmuDataFactoryService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CmuDataFactoryService,
        { provide: PrismaService, useValue: {} },
      ],
    }).compile();

    service = module.get<CmuDataFactoryService>(CmuDataFactoryService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
