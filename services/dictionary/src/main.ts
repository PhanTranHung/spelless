import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();

  const config = new DocumentBuilder()
    .setTitle('Dictionary Service')
    .setDescription('The Dictionary Service API description')
    .setVersion('1.0')
    .build();
  const document = SwaggerModule.createDocument(app, config);

  // Expose the OpenAPI spec as JSON
  app.use('/openapi.json', (req, res) => {
    res.json(document);
  });

  // Serve Scalar API Reference via CDN for better compatibility and "wow" factor
  app.use('/reference', (req, res) => {
    res.send(`
      <!doctype html>
      <html>
        <head>
          <title>Dictionary Service API Reference</title>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <style>
            body { margin: 0; }
          </style>
        </head>
        <body>
          <script
            id="api-reference"
            data-url="/openapi.json"
            data-configuration='{"theme": "purple"}'></script>
          <script src="https://cdn.jsdelivr.net/npm/@scalar/api-reference"></script>
        </body>
      </html>
    `);
  });

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
