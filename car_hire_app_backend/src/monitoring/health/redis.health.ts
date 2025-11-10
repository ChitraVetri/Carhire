import { Injectable } from '@nestjs/common';
import { HealthIndicator, HealthIndicatorResult, HealthCheckError } from '@nestjs/terminus';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisHealthIndicator extends HealthIndicator {
  private redis: Redis;

  constructor(private configService: ConfigService) {
    super();
    const performanceConfig = this.configService.get('performance');
    const isProduction = this.configService.get('NODE_ENV') === 'production';
    
    // Only create Redis connection if in production or Redis is configured
    if (isProduction && performanceConfig?.redis) {
      this.redis = new Redis({
        host: performanceConfig.redis.host,
        port: performanceConfig.redis.port,
        password: performanceConfig.redis.password,
        db: performanceConfig.redis.db,
        retryAttempts: 1, // For health check, don't retry much
        connectTimeout: 5000,
        lazyConnect: true,
      });
    }
  }

  async isHealthy(key: string): Promise<HealthIndicatorResult> {
    try {
      if (!this.redis) {
        // Redis not configured, return healthy (using memory cache)
        return this.getStatus(key, true, {
          status: 'not_configured',
          message: 'Using memory cache (development mode)',
          timestamp: new Date().toISOString(),
        });
      }

      // Test Redis connection and performance
      const startTime = Date.now();
      const pong = await this.redis.ping();
      const responseTime = Date.now() - startTime;

      if (pong !== 'PONG') {
        throw new Error('Redis ping failed');
      }

      // Get Redis info
      const info = await this.redis.info('memory');
      const memoryInfo = this.parseRedisInfo(info);

      const result = {
        status: 'up',
        responseTime: `${responseTime}ms`,
        memory: memoryInfo,
        timestamp: new Date().toISOString(),
      };

      // Check if response time is acceptable (< 50ms)
      if (responseTime > 50) {
        console.warn(`Slow Redis response detected: ${responseTime}ms`);
      }

      return this.getStatus(key, true, result);
    } catch (error) {
      const result = {
        status: 'down',
        error: error.message,
        timestamp: new Date().toISOString(),
      };
      throw new HealthCheckError('Redis health check failed', result);
    }
  }

  private parseRedisInfo(info: string): any {
    const lines = info.split('\r\n');
    const memoryInfo: any = {};
    
    for (const line of lines) {
      if (line.includes(':')) {
        const [key, value] = line.split(':');
        if (key.includes('memory')) {
          memoryInfo[key] = value;
        }
      }
    }
    
    return memoryInfo;
  }

  async onModuleDestroy() {
    if (this.redis) {
      await this.redis.disconnect();
    }
  }
}
