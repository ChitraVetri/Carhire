import { Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';
import { ConfigModule } from '@nestjs/config';
import { MetricsService } from './metrics.service';
import { HealthController } from './health.controller';
import { MetricsController } from './metrics.controller';
import { PerformanceInterceptor } from './performance.interceptor';
import { DatabaseHealthIndicator } from './health/database.health';
import { RedisHealthIndicator } from './health/redis.health';
import { MemoryHealthIndicator } from './health/memory.health';

@Module({
  imports: [
    TerminusModule,
    ConfigModule,
  ],
  controllers: [HealthController, MetricsController],
  providers: [
    MetricsService,
    PerformanceInterceptor,
    DatabaseHealthIndicator,
    RedisHealthIndicator,
    MemoryHealthIndicator,
  ],
  exports: [MetricsService, PerformanceInterceptor],
})
export class MonitoringModule {}
