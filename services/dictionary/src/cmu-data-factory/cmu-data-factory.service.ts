import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
const { getSubtitles } = require('youtube-caption-extractor');
import { GoogleGenerativeAI } from '@google/generative-ai';
import { PrismaService } from '../prisma/prisma.service';
import * as crypto from 'crypto';
import { Subject, from, timer } from 'rxjs';
import { concatMap, mergeMap, delayWhen } from 'rxjs/operators';

interface AnalysisTask {
    details: any;
    videoId: string;
    resolve: (value: void | PromiseLike<void>) => void;
    reject: (reason?: any) => void;
}

@Injectable()
export class CmuDataFactoryService implements OnModuleInit {
    private readonly logger = new Logger(CmuDataFactoryService.name);
    private genAI: GoogleGenerativeAI;
    private analysisQueue = new Subject<AnalysisTask>();

    constructor(private prisma: PrismaService) {
        // API Key should be in .env
        const apiKey = process.env.GEMINI_API_KEY || '';
        this.genAI = new GoogleGenerativeAI(apiKey);
    }

    onModuleInit() {
        this.logger.log('Initializing Gemini API Queue...');
        this.analysisQueue.pipe(
            concatMap(task =>
                from(this.performAnalysis(task.details, task.videoId)).pipe(
                    // Respect rate limits for free tier (approx 5 RPM or 1 request every 12-20s)
                    // We use 20s to be safe and avoid 429s from concurrent users/requests
                    delayWhen(() => timer(20000)),
                    mergeMap(() => {
                        task.resolve();
                        return from(Promise.resolve());
                    })
                )
            )
        ).subscribe({
            error: (err) => this.logger.error(`Queue encounter error: ${err.message}`)
        });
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

            // 3. Queue each segment for analysis
            const tasks = segments.map(segment => this.analyzeSentence(segment, youtubeId));

            this.logger.log(`Queued ${segments.length} segments for analysis. Waiting for completion...`);
            await Promise.all(tasks);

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

    private analyzeSentence(details: any, videoId: string): Promise<void> {
        return new Promise((resolve, reject) => {
            this.analysisQueue.next({ details, videoId, resolve, reject });
        });
    }

    private async sleep(ms: number) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    private async performAnalysis(details: any, videoId: string) {
        this.logger.log(`Performing analysis for segment: "${details.sentence.substring(0, 50)}..."`);
        const model = this.genAI.getGenerativeModel({ model: 'gemini-3-flash-preview' });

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

        let retryCount = 0;
        const maxRetries = 3;
        const baseDelay = 5000;

        while (retryCount <= maxRetries) {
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
                return; // Success
            } catch (error) {
                if (error.message?.includes('429') || error.status === 429) {
                    retryCount++;
                    if (retryCount <= maxRetries) {
                        const delay = baseDelay * Math.pow(2, retryCount - 1);
                        this.logger.warn(`Gemini 429 (Too Many Requests). Retrying in ${delay}ms... (Attempt ${retryCount}/${maxRetries})`);
                        await this.sleep(delay);
                        continue;
                    }
                }
                this.logger.error(`Error analyzing sentence: ${error.message}`);
                break;
            }
        }
    }

    private async storeCmu(analysis: any, sentence: string, sentenceVi: string, videoId: string, startTime: number, endTime: number) {
        const sentenceHash = crypto.createHash('md5').update(sentence).digest('hex');
        const lemma = analysis.lemma || analysis.word;

        // Check for specific word in this sentence to avoid duplicates
        const existing = await this.prisma.contextual_meanings.findFirst({
            where: { sentenceHash, lemma }
        });

        if (existing) return;

        const embedding = await this.generateEmbedding(sentence);
        const conf = parseFloat(analysis.confidence || '0');
        const start = parseFloat(startTime.toString());
        const end = parseFloat(endTime.toString());

        await this.prisma.$executeRaw`
      INSERT INTO contextual_meanings (id, word, lemma, pos, meaning, "meaningVi", sentence, "sentenceVi", "sentenceHash", "startTime", "endTime", embedding, "sourceVideoId", confidence, verified, "createdAt", "updatedAt")
      VALUES (${crypto.randomUUID()}, ${analysis.word}, ${lemma}, ${analysis.pos}, ${analysis.meaning}, ${analysis.meaningVi}, ${sentence}, ${sentenceVi}, ${sentenceHash}, ${start}, ${end}, ${embedding}::vector, ${videoId}, ${conf}, false, NOW(), NOW())
    `;
    }

    private async generateEmbedding(text: string): Promise<number[] | null> {
        let retryCount = 0;
        const maxRetries = 3;
        const baseDelay = 5000;

        while (retryCount <= maxRetries) {
            try {
                const model = this.genAI.getGenerativeModel({ model: 'text-embedding-004' });
                const result = await model.embedContent(text);
                return result.embedding.values;
            } catch (error) {
                if (error.message?.includes('429') || error.status === 429) {
                    retryCount++;
                    if (retryCount <= maxRetries) {
                        const delay = baseDelay * Math.pow(2, retryCount - 1);
                        this.logger.warn(`Gemini 429 (Embedding). Retrying in ${delay}ms... (Attempt ${retryCount}/${maxRetries})`);
                        await this.sleep(delay);
                        continue;
                    }
                }
                this.logger.error(`Error generating embedding: ${error.message}`);
                return null;
            }
        }
        return null;
    }
}
