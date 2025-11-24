import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Habilitar validación global
  app.useGlobalPipes(new ValidationPipe({
    transform: true,
    whitelist: true,
  }));
  
  // Habilitar CORS
  app.enableCors();
  
  await app.listen(process.env.PORT ?? 3000);
  console.log(`🚀 Aplicación corriendo en: http://localhost:${process.env.PORT ?? 3000}`);
  console.log('📡 GraphQL: http://localhost:3000/graphql');
  console.log('🔌 WebSocket Socket.IO: ws://localhost:3000/notifications');
  console.log('🔌 WebSocket Nativo (Postman): ws://localhost:3001');
}
bootstrap();
