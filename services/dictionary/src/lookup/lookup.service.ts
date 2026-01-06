import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { DictionaryService } from '../dictionary/dictionary.service';
import { GoogleGenerativeAI } from '@google/generative-ai';
import * as crypto from 'crypto';

@Injectable()
export class LookupService {
    private readonly logger = new Logger(LookupService.name);
    private genAI: GoogleGenerativeAI;

    constructor(
        private prisma: PrismaService,
        private dictionaryService: DictionaryService,
    ) {
        const apiKey = process.env.GEMINI_API_KEY || '';
        this.genAI = new GoogleGenerativeAI(apiKey);
    }

    async lookup(word: string, sentence: string) {
        const sentenceHash = crypto.createHash('md5').update(sentence).digest('hex');
        const lemma = word.toLowerCase(); // Simple normalization

        // 1. EXACT HASH + WORD MATCH
        // We look for a record that matches this specific sentence AND the word/lemma
        const exactMatch = await this.prisma.contextual_meanings.findFirst({
            where: {
                sentenceHash,
                OR: [
                    { word: { equals: word, mode: 'insensitive' } },
                    { lemma: { equals: lemma, mode: 'insensitive' } }
                ]
            }
        });

        if (exactMatch) {
            this.logger.log(`Exact match found for: ${word} in ${sentenceHash}`);
            return {
                type: 'CONTEXT_EXACT',
                meaning: exactMatch.meaning,
                meaningVi: exactMatch.meaningVi,
                sentenceVi: exactMatch.sentenceVi,
                lemma: exactMatch.lemma,
                pos: exactMatch.pos,
                confidence: exactMatch.confidence,
                oxford: await this.dictionaryService.getStaticDefinition(word)
            };
        }

        // 2. VECTOR SEMANTIC MATCH
        const embedding = await this.generateEmbedding(sentence);
        if (embedding) {
            // Find similar context for the same lemma
            const similarMatch: any[] = await this.prisma.$queryRaw`
                SELECT *, 1 - (embedding <=> ${embedding}::vector) as similarity
                FROM contextual_meanings
                WHERE (LOWER(word) = LOWER(${word}) OR LOWER(lemma) = LOWER(${lemma}))
                ORDER BY embedding <=> ${embedding}::vector
                LIMIT 1
            `;

            if (similarMatch.length > 0 && similarMatch[0].similarity > 0.8) {
                this.logger.log(`Semantic match found with similarity: ${similarMatch[0].similarity}`);
                return {
                    type: 'CONTEXT_SEMANTIC',
                    meaning: similarMatch[0].meaning,
                    meaningVi: similarMatch[0].meaningVi,
                    sentenceVi: similarMatch[0].sentenceVi,
                    lemma: similarMatch[0].lemma,
                    pos: similarMatch[0].pos,
                    confidence: similarMatch[0].confidence,
                    similarity: similarMatch[0].similarity,
                    oxford: await this.dictionaryService.getStaticDefinition(word)
                };
            }
        }

        // 3. FALLBACK TO STATIC DICTIONARY
        this.logger.log(`No context found. Falling back to Oxford for: ${word}`);
        const staticDef = await this.dictionaryService.getStaticDefinition(word);
        return {
            type: 'STATIC_FALLBACK',
            oxford: staticDef
        };
    }

    async getTranscriptForVideo(videoId: string) {
        return this.prisma.contextual_meanings.findMany({
            where: { sourceVideoId: videoId },
            distinct: ['sentenceHash'],
            orderBy: { startTime: 'asc' }
        });
    }

    private async generateEmbedding(text: string): Promise<number[] | null> {
        try {
            const model = this.genAI.getGenerativeModel({ model: 'text-embedding-004' });
            const result = await model.embedContent(text);
            return result.embedding.values;
        } catch (error) {
            this.logger.error(`Error generating embedding: ${error.message}`);
            return null;
        }
    }
}
