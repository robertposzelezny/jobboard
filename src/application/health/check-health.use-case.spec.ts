import { DatabaseHealthCheck } from '../ports/database-health-check.js';
import { CheckHealthUseCase } from './check-health.use-case.js';

const databaseThatIs = (isUp: boolean): DatabaseHealthCheck => ({
  isUp: () => Promise.resolve(isUp),
});

describe('CheckHealthUseCase', () => {
  it('reports ok when the database is up', async () => {
    const checkHealth = new CheckHealthUseCase(databaseThatIs(true));

    await expect(checkHealth.execute()).resolves.toEqual({
      status: 'ok',
      database: 'up',
    });
  });

  it('reports error when the database is down', async () => {
    const checkHealth = new CheckHealthUseCase(databaseThatIs(false));

    await expect(checkHealth.execute()).resolves.toEqual({
      status: 'error',
      database: 'down',
    });
  });
});
