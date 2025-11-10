import { Injectable } from '@nestjs/common';
import { HealthIndicator, HealthIndicatorResult, HealthCheckError } from '@nestjs/terminus';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MemoryHealthIndicator extends HealthIndicator {
  constructor(private configService: ConfigService) {
    super();
  }

  async isHealthy(key: string): Promise<HealthIndicatorResult> {
    try {
      const performanceConfig = this.configService.get('performance');
      const memoryThreshold = performanceConfig?.monitoring?.thresholds?.memoryUsage || 0.8;

      // Get memory usage
      const memUsage = process.memoryUsage();
      const totalMemory = this.getTotalSystemMemory();
      
      // Calculate memory usage percentages
      const heapUsedPercent = (memUsage.heapUsed / memUsage.heapTotal) * 100;
      const rssPercent = totalMemory > 0 ? (memUsage.rss / totalMemory) * 100 : 0;

      const result = {
        status: 'up',
        memory: {
          rss: this.formatBytes(memUsage.rss),
          heapTotal: this.formatBytes(memUsage.heapTotal),
          heapUsed: this.formatBytes(memUsage.heapUsed),
          external: this.formatBytes(memUsage.external),
          heapUsedPercent: heapUsedPercent.toFixed(2) + '%',
          rssPercent: rssPercent.toFixed(2) + '%',
        },
        system: {
          totalMemory: this.formatBytes(totalMemory),
          freeMemory: this.formatBytes(this.getFreeSystemMemory()),
        },
        thresholds: {
          heapUsedThreshold: (memoryThreshold * 100).toFixed(0) + '%',
          heapUsedStatus: heapUsedPercent < (memoryThreshold * 100) ? 'ok' : 'warning',
        },
        timestamp: new Date().toISOString(),
      };

      // Check if memory usage exceeds threshold
      const isHealthy = heapUsedPercent < (memoryThreshold * 100);
      
      if (!isHealthy) {
        console.warn(`High memory usage detected: ${heapUsedPercent.toFixed(2)}%`);
        throw new Error(`Memory usage too high: ${heapUsedPercent.toFixed(2)}%`);
      }

      return this.getStatus(key, true, result);
    } catch (error) {
      const result = {
        status: 'down',
        error: error.message,
        timestamp: new Date().toISOString(),
      };
      throw new HealthCheckError('Memory health check failed', result);
    }
  }

  private getTotalSystemMemory(): number {
    try {
      const os = require('os');
      return os.totalmem();
    } catch {
      return 0;
    }
  }

  private getFreeSystemMemory(): number {
    try {
      const os = require('os');
      return os.freemem();
    } catch {
      return 0;
    }
  }

  private formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B';
    
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
}
