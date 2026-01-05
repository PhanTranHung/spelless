import { Controller, Post, Body } from '@nestjs/common';
import { EventsService } from './events.service';

@Controller('v1/events')
export class EventsController {
    constructor(private readonly eventsService: EventsService) { }

    @Post()
    async reportEvent(
        @Body('userId') userId: string,
        @Body('eventType') eventType: string,
        @Body('payload') payload: any,
    ) {
        return this.eventsService.handleEvent(userId, eventType, payload);
    }
}
