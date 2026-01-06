import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
    async onModuleInit() {
        await this.$connect();
        try {
            await this.$executeRaw`CREATE EXTENSION IF NOT EXISTS vector;`;
            // Ensure public is in search_path so vector operators are found
            await this.$executeRaw`ALTER ROLE spelless SET search_path TO dictionary, learning, public;`;
            await this.$executeRaw`SET search_path TO dictionary, learning, public;`;
        } catch (error) {
            console.error('Error during database initialization:', error);
        }
    }
}
