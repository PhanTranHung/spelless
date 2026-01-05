import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { WordStatus } from '@prisma/client';

@Injectable()
export class EventsService {
    private readonly logger = new Logger(EventsService.name);

    constructor(private prisma: PrismaService) { }

    async handleEvent(userId: string, eventType: string, payload: any) {
        this.logger.log(`Handling event ${eventType} for user ${userId}`);

        // 1. Log the event
        await this.prisma.eventLog.create({
            data: {
                userId,
                eventType,
                payload,
            },
        });

        // 2. Logic based on event type
        switch (eventType) {
            case 'WORD_TAP':
                await this.handleWordTap(userId, payload.word, payload.sentence);
                break;
            case 'WORD_SAVE':
                await this.updateWordStatus(userId, payload.word, 'LEARNING');
                break;
            case 'WORD_KNOWN':
                await this.updateWordStatus(userId, payload.word, 'KNOWN');
                break;
            case 'WORD_IGNORE':
                await this.updateWordStatus(userId, payload.word, 'IGNORED');
                break;
        }
    }

    private async handleWordTap(userId: string, word: string, sentence: string) {
        // Upsert Encounter
        await this.prisma.encounter.upsert({
            where: { userId_word: { userId, word } },
            create: {
                userId,
                word,
                totalCount: 1,
                firstContextSentence: sentence,
            },
            update: {
                totalCount: { increment: 1 },
            },
        });

        // If tapped > 2 times and still NEW, move to LEARNING
        const encounter = await this.prisma.encounter.findUnique({
            where: { userId_word: { userId, word } }
        });

        if (encounter && encounter.totalCount >= 2) {
            await this.updateWordStatus(userId, word, 'LEARNING');
        }
    }

    private async updateWordStatus(userId: string, word: string, status: string) {
        await this.prisma.wordState.upsert({
            where: { userId_word: { userId, word } },
            create: { userId, word, status: status as WordStatus },
            update: { status: status as WordStatus },
        });
    }
}
