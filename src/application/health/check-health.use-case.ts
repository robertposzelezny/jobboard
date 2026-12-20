import { DatabaseHealthCheck } from '../ports/database-health-check.js';

export interface HealthStatus {
  status: 'ok' | 'error';
  database: 'up' | 'down';
}

export class CheckHealthUseCase {
  constructor(private readonly database: DatabaseHealthCheck) {}

  async execute(): Promise<HealthStatus> {
    const isDatabaseUp = await this.database.isUp();

    return {
      status: isDatabaseUp ? 'ok' : 'error',
      database: isDatabaseUp ? 'up' : 'down',
    };
  }
}
