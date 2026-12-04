import 'reflect-metadata';
import { Controller, Get, Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

@Controller()
class HealthController {
  @Get('health')
  health() {
    return { status: 'ok', service: 'ataa-backend', mode: 'preview-foundation', financialApi: false };
  }
}

@Module({ controllers: [HealthController] })
class AppModule {}

async function main() {
  const port = Number(process.env.PORT || 4000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT must be an integer between 1 and 65535');
  const app = await NestFactory.create(AppModule);
  await app.listen(port, '0.0.0.0');
}

void main().catch(error => { console.error(error instanceof Error ? error.message : 'Backend startup failed'); process.exitCode = 1; });
