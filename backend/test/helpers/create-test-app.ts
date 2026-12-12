import type { INestApplication } from '@nestjs/common';
import { Test, type TestingModuleBuilder } from '@nestjs/testing';
import type { App } from 'supertest/types.js';
import { AppModule } from '@src/app.module.js';
import { configureApp } from '@src/app.setup.js';

/**
 * Boots the full app with the same global setup as `main.ts`.
 * Pass a builder to add test controllers or override providers.
 */
export async function createTestApp(
  builder: TestingModuleBuilder = Test.createTestingModule({
    imports: [AppModule],
  }),
): Promise<INestApplication<App>> {
  const moduleRef = await builder.compile();
  const app = moduleRef.createNestApplication<INestApplication<App>>({
    logger: false,
  });
  configureApp(app);
  await app.init();
  return app;
}
