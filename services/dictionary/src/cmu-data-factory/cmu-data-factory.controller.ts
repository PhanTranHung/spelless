import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { CmuDataFactoryService } from './cmu-data-factory.service';

@Controller('v1/factory')
export class CmuDataFactoryController {
    constructor(private readonly factoryService: CmuDataFactoryService) { }

    @Post('process')
    @HttpCode(HttpStatus.OK)
    async processVideo(@Body('videoId') videoId: string) {
        // We don't await here because it can take a long time
        // But for this specific user request, we might want to see the result.
        // However, the standard is to run it in background.
        this.factoryService.processVideo(videoId);
        return { status: 'processing', videoId };
    }
}
