import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';
import { AppModule } from './app.module';

// BigInt 無法被 JSON.stringify 序列化，補上 toJSON 避免 500 錯誤
(BigInt.prototype as BigInt & { toJSON: () => string }).toJSON = function () {
  return this.toString();
};

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.use(helmet({ contentSecurityPolicy: false })); // 關閉 CSP 避免影響 SPA 開發，正式環境可依需求開啟
  const prefix = process.env.API_PREFIX || 'api';
  app.setGlobalPrefix(prefix, { exclude: ['uploads/(.*)'] });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );
  app.enableCors({ origin: true, credentials: true });
  const port = parseInt(process.env.PORT || '3000', 10);
  await app.listen(port, '0.0.0.0');
  console.log(`應用已啟動: http://0.0.0.0:${port}/${prefix}`);
}

bootstrap().catch(console.error);
