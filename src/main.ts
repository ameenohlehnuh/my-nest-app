import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({ 
      whitelist: true, //แอบลบ field เกินออกให้
      forbidNonWhitelisted: true,//ปฏิเสธทันที (Reject)
      transform: true,//แปลงชนิดข้อมูลให้อัตโนมัติตาม DTO
    }),
  );

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();