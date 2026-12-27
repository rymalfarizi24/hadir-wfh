import type { INestApplication } from '@nestjs/common';
import { StandardSchemaValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import cookieParser from 'cookie-parser';
import type { Env } from './config/env.js';

/**
 * Everything both `main.ts` and the e2e tests apply to the app: the `/api`
 * prefix, cookie parsing, schema validation, CORS for the frontend, and CSRF
 * protection that trusts the frontend origin.
 */
export function configureApp(
  app: INestApplication,
  config: ConfigService<Env, true>,
) {
  const frontendOrigin = config.get('FRONTEND_ORIGIN', { infer: true });

  app.setGlobalPrefix('api');
  app.use(cookieParser());
  app.useGlobalPipes(new StandardSchemaValidationPipe());
  app.enableCors({ origin: frontendOrigin, credentials: true });
  // Rejects unsafe requests posted from another origin's page. GET stays
  // open; the session cookie is also SameSite=Lax.
  app.enableCsrfProtection({ trustedOrigins: [frontendOrigin] });

  return app;
}
