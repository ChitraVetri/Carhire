import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import securityConfig from './config/security.config';
import performanceConfig from './config/performance.config';
import { GlobalExceptionFilter } from './filters/global-exception.filter';
import { SecurityLoggerMiddleware } from './middleware/security-logger.middleware';
import { AppCacheModule } from './cache/cache.module';
import { MonitoringModule } from './monitoring/monitoring.module';
import { PerformanceInterceptor } from './monitoring/performance.interceptor';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { User } from './user/user.entity';
import { UserModule } from './user/user.module';
import { Car } from './car/car.entity';
import { CarModule } from './car/car.module';
import { Booking } from './booking/booking.entity';
import { QuoteRequest } from './quote/quote.entity';
import { Country } from './country/country.entity';
import { BookingModule } from './booking/booking.module';
import { UploadsModule } from './uploads/uploads.module';
import { QuoteModule } from './quote/quote.module';
import { CountryModule } from './country/country.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, // Make the config module available globally
      load: [securityConfig, performanceConfig], // Load security and performance configuration
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        console.log('Database connection details:');
        console.log(`Host: ${configService.get('DB_HOST', 'localhost')}`);
        console.log(`Port: ${configService.get('DB_PORT', 5432)}`);
        console.log(`Database: ${configService.get('DB_DATABASE', 'carhire_db')}`);
        console.log(`Username: ${configService.get('DB_USERNAME', 'postgres')}`);
        
        const isProduction = configService.get('NODE_ENV') === 'production';
        
        return {
          type: 'postgres',
          host: configService.get('DB_HOST', 'localhost'),
          port: configService.get('DB_PORT', 5432),
          username: configService.get('DB_USERNAME', 'postgres'),
          password: configService.get('DB_PASSWORD', 'postgres'),
          database: configService.get('DB_DATABASE', 'carhire_db'),
          entities: [User, Car, Booking, QuoteRequest, Country],
          // CRITICAL SECURITY FIX: Never use synchronize in production
          synchronize: !isProduction, // Only enable in development
          logging: !isProduction, // Disable logging in production for performance
          // Add retry options to handle initial connection failures
          retryAttempts: 10,
          retryDelay: 3000, // 3 seconds
          // Production database optimizations
          ...(isProduction && {
            ssl: {
              rejectUnauthorized: false, // For cloud databases
            },
            extra: {
              // Advanced connection pooling configuration
              connectionLimit: 20, // Maximum connections in pool
              acquireTimeout: 60000, // Time to wait for connection
              timeout: 60000, // Query timeout
              reconnect: true, // Auto-reconnect on connection loss
              reconnectTries: 10, // Number of reconnect attempts
              reconnectInterval: 2000, // Delay between reconnects
              // Performance optimizations
              supportBigNumbers: true,
              bigNumberStrings: false,
              dateStrings: false,
              // Connection pool settings
              connectionPoolSize: 20,
              maxIdleTime: 30000, // 30 seconds
              maxLifeTime: 1800000, // 30 minutes
              leakDetectionTimeout: 60000, // 1 minute
            },
          }),
          // Development optimizations
          ...(!isProduction && {
            extra: {
              connectionLimit: 5, // Smaller pool for development
              acquireTimeout: 30000,
              timeout: 30000,
            },
          }),
        };
      },
      inject: [ConfigService],
    }),
    AppCacheModule,
    MonitoringModule,
    UserModule,
    CarModule,
    BookingModule,
    UploadsModule,
    QuoteModule,
    CountryModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: PerformanceInterceptor,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(SecurityLoggerMiddleware)
      .forRoutes('*'); // Apply to all routes
  }
}
