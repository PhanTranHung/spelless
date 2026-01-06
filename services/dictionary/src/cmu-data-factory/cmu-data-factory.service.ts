import { Injectable, Logger } from '@nestjs/common';
const { getSubtitles } = require('youtube-caption-extractor');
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

    async processVideo(youtubeId: string) {
        this.logger.log(`Processing video: ${youtubeId}`);

        try {
            // 1. Fetch Transcripts
            this.logger.log(`Fetching transcript for: ${youtubeId}`);
            const transcript = await getSubtitles({
                videoID: youtubeId,
                lang: 'en'
            });
            this.logger.log(`Fetched ${transcript.length} transcript chunks for: ${youtubeId}`);

            // 2. Segment into sentences with timing
            this.logger.log(`Segmenting transcript...`);
            const segments = this.segmentTranscript(transcript);
            this.logger.log(`Created ${segments.length} segments for: ${youtubeId}`);

            for (let i = 0; i < segments.length; i++) {
                this.logger.log(`Analyzing segment ${i + 1}/${segments.length}...`);
                await this.analyzeSentence(segments[i], youtubeId);
                // Respect rate limits for free tier (5 RPM for gemini-2.5-flash)
                if (i < segments.length - 1) {
                    this.logger.log(`Sleeping for 20s to respect rate limits (after segment ${i + 1})...`);
                    await new Promise(resolve => setTimeout(resolve, 20000));
                }
            }
            this.logger.log(`Finished processing video: ${youtubeId}`);
        } catch (error) {
            this.logger.error(`Error processing video ${youtubeId}: ${error.stack}`);
        }
    }

    private segmentTranscript(transcript: any[]): any[] {
        let segments: any[] = [];
        let currentText = '';
        let startTime = 0;

        for (const chunk of transcript) {
            const start = parseFloat(chunk.start);
            const duration = parseFloat(chunk.dur);

            if (currentText === '') startTime = start;
            currentText += chunk.text + ' ';

            if (chunk.text.match(/[.!?]$/) || currentText.split(' ').length > 15) {
                const endTime = start + duration;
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
            const endTime = parseFloat(lastChunk.start) + parseFloat(lastChunk.dur);
            segments.push({
                sentence: currentText.trim(),
                startTime: startTime,
                endTime: endTime
            });
        }

        return segments;
    }

    private async analyzeSentence(details: any, videoId: string) {
        const model = this.genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

        const prompt = `
      Analyze the following sentence from a YouTube video transcript:
      "${details.sentence}"
      
      Tasks:
      1. Provide a natural Vietnamese translation for the whole sentence.
      2. Identify the most important/tricky words or phrasal verbs for an English learner.
      3. For each word, provide:
         - Its lemma (root form or phrasal verb form)
         - Part of speech (pos)
         - A concise 1-line meaning in English specific to this context.
         - A concise 1-line meaning in Vietnamese (meaningVi) specific to this context.
      
      Return the result as a JSON object with keys: "sentenceVi", "analyses" (array of objects with keys: "word", "lemma", "pos", "meaning", "meaningVi", "confidence").
    `;

        try {
            const result = await model.generateContent(prompt);
            const response = await result.response;
            const text = response.text();

            // Clean up JSON response if AI includes markdown
            const jsonStr = text.replace(/```json|```/g, '').trim();
            const data = JSON.parse(jsonStr);

            const sentenceVi = data.sentenceVi || '';
            const analyses = data.analyses || [];

            for (const analysis of analyses) {
                await this.storeCmu(analysis, details.sentence, sentenceVi, videoId, details.startTime, details.endTime);
            }
        } catch (error) {
            this.logger.error(`Error analyzing sentence: ${error.message}`);
        }
    }

    private async storeCmu(analysis: any, sentence: string, sentenceVi: string, videoId: string, startTime: number, endTime: number) {
        const sentenceHash = crypto.createHash('md5').update(sentence).digest('hex');
        const lemma = analysis.lemma || analysis.word;

        // Check for specific word in this sentence to avoid duplicates
        const existing = await this.prisma.contextualMeaning.findFirst({
            where: { sentenceHash, lemma }
        });

        if (existing) return;

        const embedding = await this.generateEmbedding(sentence);
        const conf = parseFloat(analysis.confidence || '0');
        const start = parseFloat(startTime.toString());
        const end = parseFloat(endTime.toString());

        await this.prisma.$executeRaw`
      INSERT INTO contextual_meanings (id, word, lemma, pos, meaning, "meaningVi", sentence, "sentenceVi", "sentenceHash", "startTime", "endTime", embedding, "sourceVideoId", confidence, verified, "createdAt", "updatedAt")
      VALUES (${crypto.randomUUID()}, ${analysis.word}, ${lemma}, ${analysis.pos}, ${analysis.meaning}, ${analysis.meaningVi}, ${sentence}, ${sentenceVi}, ${sentenceHash}, ${start}, ${end}, ${embedding}::public.vector, ${videoId}, ${conf}, false, NOW(), NOW())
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
