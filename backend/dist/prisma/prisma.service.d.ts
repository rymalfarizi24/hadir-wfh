import { ConfigService } from '@nestjs/config';
import { PrismaClient } from '../generated/prisma/client.js';
export declare class PrismaService extends PrismaClient {
    constructor(config: ConfigService);
}
