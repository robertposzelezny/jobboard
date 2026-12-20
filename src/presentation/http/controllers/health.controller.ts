import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiServiceUnavailableResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CheckHealthUseCase } from '../../../application/health/check-health.use-case.js';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly checkHealth: CheckHealthUseCase) {}

  @Get()
  @ApiOkResponse({ description: 'API i baza danych działają' })
  @ApiServiceUnavailableResponse({ description: 'Baza danych nie odpowiada' })
  async check() {
    const health = await this.checkHealth.execute();

    if (health.status === 'error') {
      throw new ServiceUnavailableException('Baza danych nie odpowiada');
    }

    return health;
  }
}
