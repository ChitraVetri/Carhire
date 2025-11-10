import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as express from 'express';
import * as compression from 'compression';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import slowDown from 'express-slow-down';
import { join } from 'path';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  
  // Security Configuration
  const securityConfig = configService.get('security');
  const isProduction = configService.get('NODE_ENV') === 'production';
  
  // Performance Configuration
  const performanceConfig = configService.get('performance');
  
  // Response compression for better performance
  app.use(compression(performanceConfig?.compression || {
    threshold: 1024,
    level: 6,
  }));
  
  // Helmet for security headers
  app.use(helmet(securityConfig.helmet));
  
  // Rate limiting
  app.use(rateLimit(securityConfig.rateLimit));
  
  // Slow down repeated requests
  app.use(slowDown({
    windowMs: 15 * 60 * 1000, // 15 minutes
    delayAfter: 50, // Allow 50 requests per windowMs without delay
    delayMs: 500, // Add 500ms delay per request after delayAfter
    maxDelayMs: 20000, // Maximum delay of 20 seconds
  }));
  
  // Global validation pipe with security settings
  app.useGlobalPipes(new ValidationPipe(securityConfig.validation));
  
  // CORS configuration with environment-based origins
  app.enableCors(securityConfig.cors);
  
  // Static file serving with security considerations
  app.use('/uploads', express.static(join(__dirname, '..', 'uploads'), {
    maxAge: isProduction ? '1d' : 0, // Cache in production
    etag: true,
    lastModified: true,
  }));
  
  // Security headers middleware
  app.use((req, res, next) => {
    // Remove server signature
    res.removeHeader('X-Powered-By');
    
    // Add security headers
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    
    // Add HSTS in production
    if (isProduction) {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    
    next();
  });
  
  const port = configService.get('PORT', 3000);
  await app.listen(port);
  
  console.log(`🚀 Application is running on: http://localhost:${port}`);
  console.log(`🔒 Security mode: ${isProduction ? 'PRODUCTION' : 'DEVELOPMENT'}`);
}

bootstrap().catch((error) => {
  console.error('❌ Error starting the application:', error);
  process.exit(1);
});
