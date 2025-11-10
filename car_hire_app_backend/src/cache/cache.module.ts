import { Module } from '@nestjs/common';
import { CacheModule } from '@nestjs/cache-manager';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { redisStore } from 'cache-manager-redis-store';
import { CacheService } from './cache.service';

@Module({
  imports: [
    CacheModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => {
        const performanceConfig = configService.get('performance');
        const isProduction = configService.get('NODE_ENV') === 'production';
        
        // Use Redis in production, memory cache in development
        if (isProduction && performanceConfig?.redis) {
          return {
            store: redisStore as any,
            host: performanceConfig.redis.host,
            port: performanceConfig.redis.port,
            password: performanceConfig.redis.password,
            db: performanceConfig.redis.db,
            ttl: performanceConfig.cache.defaultTTL,
            max: 1000, // Maximum number of items in cache
            // Redis-specific options
            retryAttempts: performanceConfig.redis.retryAttempts,
            retryDelay: performanceConfig.redis.retryDelay,
            connectTimeout: performanceConfig.redis.connectTimeout,
            commandTimeout: performanceConfig.redis.commandTimeout,
          };
        } else {
          // Memory cache for development
          return {
            ttl: performanceConfig?.cache?.defaultTTL || 300,
            max: 100, // Smaller cache for development
          };
        }
      },
      inject: [ConfigService],
      isGlobal: true,
    }),
  ],
  providers: [CacheService],
  exports: [CacheService, CacheModule],
})
export class AppCacheModule {}
