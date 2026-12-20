import { Injectable } from '@nestjs/common';
import { DatabaseHealthCheck } from '../../application/ports/database-health-check.js';
import { PrismaService } from './prisma.service.js';

@Injectable()
export class PrismaDatabaseHealthCheck implements DatabaseHealthCheck {
  constructor(private readonly prisma: PrismaService) {}

  async isUp() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return true;
    } catch {
      return false;
    }
  }
}
