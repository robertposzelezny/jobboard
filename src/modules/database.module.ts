import { Module } from '@nestjs/common';
import { DatabaseHealthCheck } from '../application/ports/database-health-check.js';
import { PrismaDatabaseHealthCheck } from '../infrastructure/persistence/prisma-database-health-check.js';
import { PrismaService } from '../infrastructure/persistence/prisma.service.js';

@Module({
  providers: [
    PrismaService,
    { provide: DatabaseHealthCheck, useClass: PrismaDatabaseHealthCheck },
  ],
  exports: [DatabaseHealthCheck],
})
export class DatabaseModule {}
