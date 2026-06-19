import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from './pipes/pipes.validation';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';


async function start() {
  const PORT = process.env.PORT || 5000;
  const app = await NestFactory.create(AppModule);

  const config = new DocumentBuilder()
    .setTitle('Blog API')
    .setDescription('Documentation for Blog API')
    .setVersion('1.0')
    .addTag('blog')
    .addBearerAuth()
    .build();
  
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);
  
  app.useGlobalPipes(new ValidationPipe());
  app.enableCors();

  await app.listen(PORT);
  console.log(`Server started on port = ${PORT}`);
  console.log(`Swagger documentation: http://localhost:${PORT}/api/docs`);
  
}

start();