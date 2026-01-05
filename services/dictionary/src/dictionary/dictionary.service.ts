import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DictionaryService {
    private readonly logger = new Logger(DictionaryService.name);

    constructor(private prisma: PrismaService) { }

    async getStaticDefinition(word: string) {
        // 1. Check DB Cache
        const cached = await this.prisma.dictionary_cache.findUnique({
            where: { word }
        });
        if (cached) return cached;

        // 2. Fallback: Fetch from Oxford API (Simulated for now)
        const mockDefinition = {
            word,
            ipa: '/placeholder/',
            pos: 'noun/verb',
            staticDefinition: {
                meaning: `General meaning of ${word} from Oxford Dictionary.`
            },
        };

        // 3. Store in DB Cache
        return await this.prisma.dictionary_cache.create({
            data: mockDefinition
        });
    }
}
