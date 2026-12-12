import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

describe('Health (e2e)', () => {
  let app: INestApplication<App>;
  const prisma = { $queryRaw: vi.fn(), $disconnect: vi.fn() };

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prisma)
      .compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api', { exclude: ['health'] });
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET /health returns ok when the database answers', () => {
    prisma.$queryRaw.mockResolvedValue([{ '?column?': 1 }]);
    return request(app.getHttpServer())
      .get('/health')
      .expect(200)
      .expect({ status: 'ok', db: 'up' });
  });

  it('unknown routes get the shared error shape', () => {
    return request(app.getHttpServer())
      .get('/api/nope')
      .expect(404)
      .expect((res) => {
        expect(res.body).toMatchObject({ statusCode: 404, path: '/api/nope' });
      });
  });
});
