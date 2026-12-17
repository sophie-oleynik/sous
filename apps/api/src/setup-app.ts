import { ValidationPipe, type INestApplication } from '@nestjs/common';

/** Shared by main.ts and e2e tests so both run the app configured the same way. */
export function setupApp(app: INestApplication): void {
  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );
}
