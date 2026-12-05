import 'reflect-metadata';
import { randomUUID } from 'node:crypto';
import { ArgumentsHost, Catch, Controller, ExceptionFilter, Get, HttpException, Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { json } from 'express';
import type { NextFunction, Request, Response } from 'express';
import type { RuntimeConfig } from './config';

type RequestWithId = Request & { requestId?: string };
export type LogEntry = { event: 'http_request'; request_id: string; method: string; route: string; status: number; duration_ms: number };

@Catch()
class PublicErrorFilter implements ExceptionFilter {
  catch(error: unknown, host: ArgumentsHost) {
    const http = host.switchToHttp();
    const request = http.getRequest<RequestWithId>();
    const response = http.getResponse<Response>();
    const candidate = error instanceof HttpException ? error.getStatus() : typeof error === 'object' && error !== null && 'status' in error ? Number(error.status) : 500;
    const status = Number.isInteger(candidate) && candidate >= 400 && candidate <= 599 ? candidate : 500;
    const codes: Record<number, [string, string]> = {
      400: ['INVALID_REQUEST', 'الطلب غير صالح.'], 401: ['UNAUTHORIZED', 'يلزم التحقق من الهوية.'],
      403: ['FORBIDDEN', 'هذا الإجراء غير متاح.'], 404: ['NOT_FOUND', 'المورد غير متاح.'],
      413: ['PAYLOAD_TOO_LARGE', 'حجم الطلب أكبر من المسموح.'],
    };
    const [code, message] = codes[status] || ['INTERNAL_ERROR', 'تعذر إكمال الطلب.'];
    const requestId = request.requestId || randomUUID();
    response.setHeader('X-Request-Id', requestId);
    response.status(status).json({ error: { code, message, request_id: requestId } });
  }
}

@Controller()
class HealthController {
  @Get('health')
  health() { return { status: 'ok', service: 'ataa-backend', mode: 'technical-foundation', financialApi: false }; }

  @Get('health/ready')
  ready() {
    return { status: 'ready', scope: 'foundation-process-only', capabilities: { authentication: false, database: false, storage: false, push: false, financialApi: false } };
  }
}

@Module({ controllers: [HealthController] })
class AppModule {}

export async function createApplication(config: RuntimeConfig, log: (entry: LogEntry) => void = entry => process.stdout.write(JSON.stringify(entry) + '\n')) {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { logger: false, bodyParser: false });
  app.getHttpAdapter().getInstance().disable('x-powered-by');
  app.use((request: RequestWithId, response: Response, next: NextFunction) => {
    const incoming = request.headers['x-request-id'];
    const requestId = typeof incoming === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(incoming) ? incoming : randomUUID();
    request.requestId = requestId;
    response.setHeader('X-Request-Id', requestId);
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Cache-Control', 'no-store');
    const started = performance.now();
    response.on('finish', () => log({ event: 'http_request', request_id: requestId, method: request.method, route: typeof request.route?.path === 'string' ? request.route.path : 'UNMATCHED', status: response.statusCode, duration_ms: Math.round(performance.now() - started) }));
    next();
  });
  app.enableCors({ origin: config.corsOrigins, credentials: false, exposedHeaders: ['X-Request-Id'], methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'] });
  app.use(json({ limit: '32kb', strict: true }));
  app.useGlobalFilters(new PublicErrorFilter());
  app.enableShutdownHooks();
  await app.init();
  return app;
}
