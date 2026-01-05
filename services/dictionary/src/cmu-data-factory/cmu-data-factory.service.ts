import { Injectable, Logger } from '@nestjs/common';
import { YoutubeTranscript } from 'youtube-transcript';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { PrismaService } from '../prisma/prisma.service';
import axios from 'axios';
import * as crypto from 'crypto';

@Injectable()
export class CmuDataFactoryService {
    private readonly logger = new Logger(CmuDataFactoryService.name);
    private genAI: GoogleGenerativeAI;

    constructor(private prisma: PrismaService) {
        // API Key should be in .env
        const apiKey = process.env.GEMINI_API_KEY || '';
        this.genAI = new GoogleGenerativeAI(apiKey);
    }

    async processVideo(youtubeId: String) {
        this.logger.log(`Processing video: ${youtubeId}`);

        try {
            // 1. Fetch Transcripts
            const transcript = await YoutubeTranscript.fetchTranscript(youtubeId.toString());

            // 2. Segment into sentences with timing
            const segments = this.segmentTranscript(transcript);

            for (const segment of segments) {
                // 3. Analyze each segment
                await this.analyzeSentence(segment, youtubeId.toString());
            }
        } catch (error) {
            this.logger.error(`Error processing video ${youtubeId}: ${error.message}`);
        }
    }

    private segmentTranscript(transcript: any[]): any[] {
        let segments: any[] = [];
        let currentText = '';
        let startTime = 0;

        for (const chunk of transcript) {
            if (currentText === '') startTime = chunk.offset / 1000;
            currentText += chunk.text + ' ';

            if (chunk.text.match(/[.!?]$/) || currentText.split(' ').length > 15) {
                const endTime = (chunk.offset + chunk.duration) / 1000;
                segments.push({
                    sentence: currentText.trim(),
                    startTime: startTime,
                    endTime: endTime
                });
                currentText = '';
            }
        }
        // Add any remaining text as a segment
        if (currentText) {
            // If the last chunk didn't end with punctuation or hit the length limit,
            // we need to estimate its end time. For simplicity, we'll use the last chunk's end time.
            const lastChunk = transcript[transcript.length - 1];
            const endTime = (lastChunk.offset + lastChunk.duration) / 1000;
            segments.push({
                sentence: currentText.trim(),
                startTime: startTime,
                endTime: endTime
            });
        }

        return segments;
    }

    private async analyzeSentence(details: any, videoId: string) {
        const model = this.genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

        const prompt = `
      Analyze the following sentence from a YouTube video transcript:
      "${details.sentence}"
      
      Tasks:
      1. Identify the most important/tricky words or phrasal verbs for an English learner.
      2. For each word, provide:
         - Its lemma (root form or phrasal verb form)
         - Part of speech (pos)
         - A concise 1-line meaning specific to this context.
      
      Return the result as a JSON array of objects with keys: "word", "lemma", "pos", "meaning", "confidence".
    `;

        try {
            const result = await model.generateContent(prompt);
            const response = await result.response;
            const text = response.text();

            // Clean up JSON response if AI includes markdown
            const jsonStr = text.replace(/```json|```/g, '').trim();
            const analyses = JSON.parse(jsonStr);

            for (const analysis of analyses) {
                await this.storeCmu(analysis, details.sentence, details.videoId, details.startTime, details.endTime);
            }
        } catch (error) {
            this.logger.error(`Error analyzing sentence: ${error.message}`);
        }
    }

    private async storeCmu(analysis: any, sentence: string, videoId: string, startTime: number, endTime: number) {
        const sentenceHash = crypto.createHash('md5').update(sentence).digest('hex');

        // Check if sentence hash already exists to avoid duplicates
        const existing = await this.prisma.contextualMeaning.findUnique({
            where: { sentenceHash }
        });

        if (existing) return;

        // Generate Embedding (Optional but planned)
        const embedding = await this.generateEmbedding(sentence);

        await this.prisma.$executeRaw`
      INSERT INTO contextual_meanings (id, word, lemma, pos, meaning, sentence, "sentenceHash", "startTime", "endTime", embedding, "sourceVideoId", confidence, verified, "createdAt", "updatedAt")
      VALUES (${crypto.randomUUID()}, ${analysis.word}, ${analysis.lemma}, ${analysis.pos}, ${analysis.meaning}, ${sentence}, ${sentenceHash}, ${startTime}, ${endTime}, ${embedding}, ${videoId}, ${analysis.confidence}, false, NOW(), NOW())
    `;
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
