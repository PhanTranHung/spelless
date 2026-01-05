import { Test, TestingModule } from '@nestjs/testing';
import { EventsService } from './events.service';
import { PrismaService } from '../prisma/prisma.service';
import { WordStatus } from '@prisma/client';

describe('EventsService', () => {
  let service: EventsService;
  let prisma: PrismaService;

  const mockPrisma = {
    eventLog: { create: jest.fn() },
    encounter: {
      upsert: jest.fn(),
      findUnique: jest.fn(),
    },
    wordState: { upsert: jest.fn() },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EventsService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<EventsService>(EventsService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('handleEvent', () => {
    it('should log all events and process WORD_TAP', async () => {
      const userId = 'user-1';
      const word = 'test';
      const sentence = 'This is a test sentence.';

      mockPrisma.encounter.findUnique.mockResolvedValue({ totalCount: 2 });

      await service.handleEvent(userId, 'WORD_TAP', { word, sentence });

      expect(prisma.eventLog.create).toHaveBeenCalledWith({
        data: { userId, eventType: 'WORD_TAP', payload: { word, sentence } },
      });
      expect(prisma.encounter.upsert).toHaveBeenCalled();
      expect(prisma.wordState.upsert).toHaveBeenCalledWith(expect.objectContaining({
        where: { userId_word: { userId, word } },
        create: { userId, word, status: WordStatus.LEARNING },
      }));
    });

    it('should process WORD_SAVE', async () => {
      const userId = 'user-1';
      await service.handleEvent(userId, 'WORD_SAVE', { word: 'test' });
      expect(prisma.wordState.upsert).toHaveBeenCalledWith(expect.objectContaining({
        update: { status: WordStatus.LEARNING },
      }));
    });

    it('should process WORD_KNOWN', async () => {
      const userId = 'user-1';
      await service.handleEvent(userId, 'WORD_KNOWN', { word: 'test' });
      expect(prisma.wordState.upsert).toHaveBeenCalledWith(expect.objectContaining({
        update: { status: WordStatus.KNOWN },
      }));
    });
  });
});
