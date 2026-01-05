import { Test, TestingModule } from '@nestjs/testing';
import { LookupService } from './lookup.service';
import { PrismaService } from '../prisma/prisma.service';
import { DictionaryService } from '../dictionary/dictionary.service';
import { GoogleGenerativeAI } from '@google/generative-ai';

jest.mock('@google/generative-ai');

describe('LookupService', () => {
  let service: LookupService;
  let prisma: PrismaService;

  const mockPrisma = {
    contextualMeaning: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
    },
    $queryRaw: jest.fn(),
  };

  const mockDictionary = {
    getStaticDefinition: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LookupService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: DictionaryService, useValue: mockDictionary },
      ],
    }).compile();

    service = module.get<LookupService>(LookupService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('lookup', () => {
    it('should return exact match if found', async () => {
      const word = 'test';
      const sentence = 'This is a test.';
      mockPrisma.contextualMeaning.findUnique.mockResolvedValue({ meaning: 'exact' });

      const result = await service.lookup(word, sentence);

      expect(result.meaning).toBe('exact');
      expect(mockPrisma.contextualMeaning.findUnique).toHaveBeenCalled();
    });

    it('should fallback to Oxford if no match found', async () => {
      const word = 'test';
      const sentence = 'Unknown context.';
      mockPrisma.contextualMeaning.findUnique.mockResolvedValue(null);
      mockPrisma.$queryRaw.mockResolvedValue([]);
      mockDictionary.getStaticDefinition.mockResolvedValue({
        word: 'test',
        staticDefinition: { meaning: 'oxford' }
      });

      const result = await service.lookup(word, sentence);

      expect((result.oxford.staticDefinition as any).meaning).toBe('oxford');
    });
  });
});
