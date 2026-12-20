import { Module } from '@nestjs/common';
import { CheckHealthUseCase } from '../application/health/check-health.use-case.js';
import { DatabaseHealthCheck } from '../application/ports/database-health-check.js';
import { HealthController } from '../presentation/http/controllers/health.controller.js';
import { DatabaseModule } from './database.module.js';

@Module({
  imports: [DatabaseModule],
  controllers: [HealthController],
  providers: [
    {
      provide: CheckHealthUseCase,
      useFactory: (database: DatabaseHealthCheck) =>
        new CheckHealthUseCase(database),
      inject: [DatabaseHealthCheck],
    },
  ],
})
export class HealthModule {}
