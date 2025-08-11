import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';
import * as compression from 'compression';
import * as cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { ValidationPipe } from '@nestjs/common';
import { GlobalExceptionFilter } from './app/shared/filters/global-exception.filter';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { WsAuthAdapter } from './app/modules/auth/adapters/ws-auth.adapter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  app.use(compression());
  app.use(helmet());
  app.use(cookieParser());
  app.useGlobalFilters(new GlobalExceptionFilter());
  app.enableCors({
    origin: '*',
  });
  const wsAuthAdapter = new WsAuthAdapter(app);
  app.useWebSocketAdapter(wsAuthAdapter);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );
  // app.setGlobalPrefix('api');
  app.enableShutdownHooks();
  const config = new DocumentBuilder()
    .setTitle('Rabbit API')
    .setDescription('Rabbit API')
    .setVersion('1.0')
    .addSecurity('bearer', {
      type: 'http',
      scheme: 'bearer',
    })
    .addTag('api')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('swagger', app, document);
  await app.listen(+configService.get('PORT'));

  const shutdownHooks = ['SIGTERM', 'SIGINT'];

  shutdownHooks.forEach((hook) => {
    process.on(hook, async () => {
      console.log(`Received ${hook}, shutting down gracefully...`);
      await app.close();
      process.exit(0);
    });
  });
}
bootstrap();
