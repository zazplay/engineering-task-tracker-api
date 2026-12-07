import { Controller, Get } from '@nestjs/common';
import { Public } from '../auth/public.decorator.js';
import {
  ApiOkResponse,
  ApiOperation,
  ApiServiceUnavailableResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  HealthCheck,
  HealthCheckService,
  TypeOrmHealthIndicator,
} from '@nestjs/terminus';

@ApiTags('Health')
@Public()
@Controller()
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly database: TypeOrmHealthIndicator,
  ) {}

  @Get('health')
  @ApiOperation({
    summary: 'Liveness probe',
    description:
      'Answers as long as the process is running. Does not touch the database.',
  })
  @ApiOkResponse({
    description: 'The process is up.',
    schema: { example: { status: 'ok' } },
  })
  live(): { status: 'ok' } {
    return { status: 'ok' };
  }

  @Get('ready')
  @ApiOperation({
    summary: 'Readiness probe',
    description:
      'Checks that the API can serve requests, including the database connection.',
  })
  @HealthCheck({ swaggerDocumentation: false })
  @ApiOkResponse({
    description: 'Ready to serve requests.',
    schema: {
      example: {
        status: 'ok',
        info: { database: { status: 'up' } },
        error: {},
        details: { database: { status: 'up' } },
      },
    },
  })
  @ApiServiceUnavailableResponse({
    description: 'A dependency (the database) is unavailable.',
  })
  ready() {
    return this.health.check([
      () => this.database.pingCheck('database', { timeout: 1000 }),
    ]);
  }
}
