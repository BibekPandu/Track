import { type INestApplication, RequestMethod, VersioningType } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import cookieParser from 'cookie-parser';
import { requestIdMiddleware } from './common/http/request-id.middleware.js';
import type { Env } from './config/env.schema.js';

/** Everything applied to the app after it is created. Shared by main.ts and the e2e tests. */
export function configureApp(app: INestApplication): void {
  const config = app.get<ConfigService<Env, true>>(ConfigService);
  const origins = config.get('APP_ORIGINS', { infer: true });

  app.enableCors({ origin: origins, credentials: true });
  app.useSecurityHeaders();
  app.enableCsrfProtection({ trustedOrigins: origins });
  app.use(requestIdMiddleware(config.get('NODE_ENV', { infer: true }) === 'development'));
  app.use(cookieParser());
  app.setGlobalPrefix('api', { exclude: [{ path: 'health/live', method: RequestMethod.GET }] });
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
  app.enableShutdownHooks();
}
