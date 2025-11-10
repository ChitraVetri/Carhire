import { Injectable } from '@nestjs/common';
import { HealthIndicator, HealthIndicatorResult, HealthCheckError } from '@nestjs/terminus';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

@Injectable()
export class DatabaseHealthIndicator extends HealthIndicator {
  constructor(@InjectDataSource() private dataSource: DataSource) {
    super();
  }

  async isHealthy(key: string): Promise<HealthIndicatorResult> {
    try {
      // Check database connection
      if (!this.dataSource.isInitialized) {
        throw new Error('Database not initialized');
      }

      // Test query performance
      const startTime = Date.now();
      await this.dataSource.query('SELECT 1');
      const queryTime = Date.now() - startTime;

      // Check connection pool status
      const driver = this.dataSource.driver as any;
      const poolSize = driver.master?.pool?.size || driver.pool?.size || 0;
      const poolUsed = driver.master?.pool?.used || driver.pool?.used || 0;
      const poolFree = driver.master?.pool?.free || driver.pool?.free || 0;

      const result = {
        status: 'up',
        queryTime: `${queryTime}ms`,
        pool: {
          size: poolSize,
          used: poolUsed,
          free: poolFree,
          utilization: poolSize > 0 ? ((poolUsed / poolSize) * 100).toFixed(2) + '%' : '0%',
        },
        timestamp: new Date().toISOString(),
      };

      // Check if query time is acceptable (< 100ms)
      if (queryTime > 100) {
        console.warn(`Slow database query detected: ${queryTime}ms`);
      }

      // Check if pool utilization is too high (> 80%)
      const utilization = poolSize > 0 ? (poolUsed / poolSize) * 100 : 0;
      if (utilization > 80) {
        console.warn(`High database pool utilization: ${utilization.toFixed(2)}%`);
      }

      return this.getStatus(key, true, result);
    } catch (error) {
      const result = {
        status: 'down',
        error: error.message,
        timestamp: new Date().toISOString(),
      };
      throw new HealthCheckError('Database health check failed', result);
    }
  }
}
