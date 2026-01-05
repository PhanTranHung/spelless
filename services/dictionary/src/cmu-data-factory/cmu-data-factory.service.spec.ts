import { Test, TestingModule } from '@nestjs/testing';
import { CmuDataFactoryService } from './cmu-data-factory.service';
import { PrismaService } from '../prisma/prisma.service';

jest.mock('@google/generative-ai');
jest.mock('youtube-caption-extractor', () => ({
  getSubtitles: jest.fn(),
}));

describe('CmuDataFactoryService', () => {
  let service: CmuDataFactoryService;
  let prisma: PrismaService;

  const mockPrisma = {
    contextual_meanings: {
      findUnique: jest.fn(),
    },
    $executeRaw: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CmuDataFactoryService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<CmuDataFactoryService>(CmuDataFactoryService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
