import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { ResponseMessage } from '../common/decorators/response-message.decorator.js';
import { Public } from '../auth/public.decorator.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Public()
@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ResponseMessage('Service is healthy')
  async check() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return { db: 'up' };
    } catch {
      throw new ServiceUnavailableException('Database is unavailable');
    }
  }
}
