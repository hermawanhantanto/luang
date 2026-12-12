import {
  Body,
  Controller,
  Get,
  INestApplication,
  Post,
  StandardSchemaValidationPipe,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { z } from 'zod';
import { AppModule } from '../src/app.module.js';
import { ResponseMessage } from '../src/common/decorators/response-message.decorator.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

const createThingSchema = z.object({
  name: z.string({ error: 'Name is required' }),
  minutes: z.number({ error: 'Minutes must be a number' }),
});

// Test-only routes to exercise the response format
@Controller('test')
class TestController {
  @Post('things')
  @ResponseMessage('Thing created')
  create(
    @Body({ schema: createThingSchema }) dto: z.infer<typeof createThingSchema>,
  ) {
    return dto;
  }

  @Get('plain')
  plain() {
    return { ok: true };
  }

  @Get('empty')
  empty() {
    return undefined;
  }

  @Get('boom')
  boom() {
    throw new Error('secret internal detail');
  }
}

describe('Response format (e2e)', () => {
  let app: INestApplication<App>;
  const prisma = { $queryRaw: vi.fn(), $disconnect: vi.fn() };

  beforeEach(async () => {
    prisma.$queryRaw.mockReset();
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
      controllers: [TestController],
    })
      .overrideProvider(PrismaService)
      .useValue(prisma)
      .compile();

    app = moduleRef.createNestApplication({ logger: false });
    app.setGlobalPrefix('api', { exclude: ['health'] });
    app.useGlobalPipes(new StandardSchemaValidationPipe());
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('wraps success with the route message', () => {
    return request(app.getHttpServer())
      .post('/api/test/things')
      .send({ name: 'Olahraga', minutes: 30 })
      .expect(201)
      .expect({
        status: 'success',
        data: { name: 'Olahraga', minutes: 30 },
        message: 'Thing created',
      });
  });

  it('uses "Success" when a route sets no message', () => {
    return request(app.getHttpServer())
      .get('/api/test/plain')
      .expect(200)
      .expect({ status: 'success', data: { ok: true }, message: 'Success' });
  });

  it('returns data: null when a route returns nothing', () => {
    return request(app.getHttpServer())
      .get('/api/test/empty')
      .expect(200)
      .expect({ status: 'success', data: null, message: 'Success' });
  });

  it('returns only the first validation error', () => {
    return request(app.getHttpServer())
      .post('/api/test/things')
      .send({})
      .expect(400)
      .expect((res) => {
        expect(res.body).toEqual({
          status: 'error',
          data: null,
          message: expect.stringContaining('Name is required'),
        });
      });
  });

  it('wraps 404 for unknown routes', () => {
    return request(app.getHttpServer())
      .get('/api/nope')
      .expect(404)
      .expect({ status: 'error', data: null, message: 'Cannot GET /api/nope' });
  });

  it('hides details of unexpected errors', () => {
    return request(app.getHttpServer())
      .get('/api/test/boom')
      .expect(500)
      .expect({
        status: 'error',
        data: null,
        message: 'Internal server error',
      });
  });

  it('GET /health wraps the database status', () => {
    prisma.$queryRaw.mockResolvedValue([{ '?column?': 1 }]);
    return request(app.getHttpServer())
      .get('/health')
      .expect(200)
      .expect({
        status: 'success',
        data: { db: 'up' },
        message: 'Service is healthy',
      });
  });

  it('GET /health returns 503 when the database is down', () => {
    prisma.$queryRaw.mockRejectedValue(new Error('connection refused'));
    return request(app.getHttpServer())
      .get('/health')
      .expect(503)
      .expect({
        status: 'error',
        data: null,
        message: 'Database is unavailable',
      });
  });
});
