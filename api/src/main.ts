import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import type { NextFunction, Request, Response } from 'express';
import * as fs from 'fs';
import * as path from 'path';
import { AppModule } from './app.module';

function resolveClientDistDir(): string | null {
  const candidates = [
    path.resolve(process.cwd(), 'client', 'dist'),
    path.resolve(process.cwd(), '..', 'client', 'dist'),
    path.resolve(__dirname, '..', '..', 'client', 'dist'),
  ];
  return candidates.find((dir) => fs.existsSync(path.join(dir, 'index.html'))) ?? null;
}

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const config = app.get(ConfigService);
  const origins = (
    config.get<string>('CLIENT_ORIGIN') || 'http://localhost:5173,http://localhost:3000'
  )
    .split(',')
    .map((x) => x.trim());

  app.enableCors({
    origin: origins,
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  const clientDistDir = resolveClientDistDir();
  const expressApp = app.getHttpAdapter().getInstance();

  expressApp.use((req: Request, res: Response, next: NextFunction) => {
    if (req.url === '/api' || req.url.startsWith('/api/')) {
      res.locals.isApiRequest = true;
      req.url = req.url.replace(/^\/api/, '') || '/';
    }
    next();
  });

  if (clientDistDir) {
    app.useStaticAssets(clientDistDir, { index: false });
    expressApp.use((req: Request, res: Response, next: NextFunction) => {
      if (
        !res.locals.isApiRequest &&
        req.method === 'GET' &&
        String(req.headers.accept || '').includes('text/html')
      ) {
        return res.sendFile(path.join(clientDistDir, 'index.html'));
      }
      return next();
    });
  }

  const port = Number(config.get<string>('PORT') || 3000);
  await app.listen(port, '0.0.0.0');
}
bootstrap();
