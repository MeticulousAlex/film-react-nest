import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { DevLogger } from './logger/dev.logger';
import { JsonLogger } from './logger/json.logger';
import { TskvLogger } from './logger/tskv.logger';
import 'dotenv/config';

const loggers = { dev: DevLogger, json: JsonLogger, tskv: TskvLogger };

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  const config = app.get(ConfigService);
  const format = config.get<string>('LOGGER', 'dev');
  if (format !== 'dev' && format !== 'json' && format !== 'tskv') {
    throw new Error('LOGGER must be dev, json or tskv');
  }
  const Logger = loggers[format];
  app.useLogger(new Logger());
  app.setGlobalPrefix('api/afisha');
  app.enableCors();
  await app.listen(config.get<number>('PORT', 3000));
}
bootstrap();
