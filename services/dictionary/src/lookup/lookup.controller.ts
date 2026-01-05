import { Controller, Post, Body, Get, Query } from '@nestjs/common';
import { LookupService } from './lookup.service';
import { CmuDataFactoryService } from '../cmu-data-factory/cmu-data-factory.service';

@Controller('v1/lookup')
export class LookupController {
    constructor(
        private readonly lookupService: LookupService,
        private readonly cmuDataFactory: CmuDataFactoryService,
    ) { }

    @Post()
    async lookup(
        @Body('word') word: string,
        @Body('sentence') sentence: string,
    ) {
        return this.lookupService.lookup(word, sentence);
    }

    @Get('transcript')
    async getTranscript(@Query('videoId') videoId: string) {
        // This will trigger processing if not already processed
        // Trigger as background task to avoid blocking and timeouts
        this.cmuDataFactory.processVideo(videoId);

        // Return all contextual meanings for this video as a transcript
        return this.lookupService.getTranscriptForVideo(videoId);
    }
}
