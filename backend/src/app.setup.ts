import { INestApplication, StandardSchemaValidationPipe } from '@nestjs/common';

/**
 * Applies the global app settings: the `/api` prefix and schema validation.
 * Shared by `main.ts` and the integration tests so both run the same setup.
 */
export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix('api', { exclude: ['health'] });
  app.useGlobalPipes(new StandardSchemaValidationPipe());
}
