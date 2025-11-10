import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as promClient from 'prom-client';

@Injectable()
export class MetricsService {
  private readonly register: promClient.Registry;
  private readonly httpRequestDuration: promClient.Histogram<string>;
  private readonly httpRequestTotal: promClient.Counter<string>;
  private readonly activeConnections: promClient.Gauge<string>;
  private readonly databaseQueryDuration: promClient.Histogram<string>;
  private readonly cacheHitRate: promClient.Counter<string>;
  private readonly memoryUsage: promClient.Gauge<string>;
  private readonly cpuUsage: promClient.Gauge<string>;

  constructor(private configService: ConfigService) {
    const performanceConfig = this.configService.get('performance');
    
    // Create a new registry
    this.register = new promClient.Registry();

    // Collect default metrics (CPU, memory, etc.)
    if (performanceConfig?.monitoring?.metrics?.collectDefaultMetrics) {
      promClient.collectDefaultMetrics({ register: this.register });
    }

    // HTTP Request Duration Histogram
    this.httpRequestDuration = new promClient.Histogram({
      name: 'http_request_duration_seconds',
      help: 'Duration of HTTP requests in seconds',
      labelNames: ['method', 'route', 'status_code'],
      buckets: [0.1, 0.3, 0.5, 0.7, 1, 3, 5, 7, 10],
      registers: [this.register],
    });

    // HTTP Request Total Counter
    this.httpRequestTotal = new promClient.Counter({
      name: 'http_requests_total',
      help: 'Total number of HTTP requests',
      labelNames: ['method', 'route', 'status_code'],
      registers: [this.register],
    });

    // Active Connections Gauge
    this.activeConnections = new promClient.Gauge({
      name: 'active_connections_total',
      help: 'Total number of active connections',
      labelNames: ['type'],
      registers: [this.register],
    });

    // Database Query Duration Histogram
    this.databaseQueryDuration = new promClient.Histogram({
      name: 'database_query_duration_seconds',
      help: 'Duration of database queries in seconds',
      labelNames: ['query_type', 'table'],
      buckets: [0.01, 0.05, 0.1, 0.3, 0.5, 1, 2, 5],
      registers: [this.register],
    });

    // Cache Hit Rate Counter
    this.cacheHitRate = new promClient.Counter({
      name: 'cache_operations_total',
      help: 'Total number of cache operations',
      labelNames: ['operation', 'result'],
      registers: [this.register],
    });

    // Memory Usage Gauge
    this.memoryUsage = new promClient.Gauge({
      name: 'memory_usage_bytes',
      help: 'Current memory usage in bytes',
      labelNames: ['type'],
      registers: [this.register],
    });

    // CPU Usage Gauge
    this.cpuUsage = new promClient.Gauge({
      name: 'cpu_usage_percent',
      help: 'Current CPU usage percentage',
      registers: [this.register],
    });

    // Start collecting system metrics
    this.startSystemMetricsCollection();
  }

  // HTTP Metrics
  recordHttpRequest(method: string, route: string, statusCode: number, duration: number): void {
    const labels = { method, route, status_code: statusCode.toString() };
    this.httpRequestDuration.observe(labels, duration);
    this.httpRequestTotal.inc(labels);
  }

  // Database Metrics
  recordDatabaseQuery(queryType: string, table: string, duration: number): void {
    this.databaseQueryDuration.observe({ query_type: queryType, table }, duration);
  }

  // Cache Metrics
  recordCacheOperation(operation: 'get' | 'set' | 'del', result: 'hit' | 'miss' | 'success' | 'error'): void {
    this.cacheHitRate.inc({ operation, result });
  }

  // Connection Metrics
  setActiveConnections(type: string, count: number): void {
    this.activeConnections.set({ type }, count);
  }

  // System Metrics
  private startSystemMetricsCollection(): void {
    setInterval(() => {
      this.collectMemoryMetrics();
      this.collectCpuMetrics();
    }, 10000); // Collect every 10 seconds
  }

  private collectMemoryMetrics(): void {
    const memUsage = process.memoryUsage();
    this.memoryUsage.set({ type: 'rss' }, memUsage.rss);
    this.memoryUsage.set({ type: 'heapTotal' }, memUsage.heapTotal);
    this.memoryUsage.set({ type: 'heapUsed' }, memUsage.heapUsed);
    this.memoryUsage.set({ type: 'external' }, memUsage.external);
  }

  private collectCpuMetrics(): void {
    const cpuUsage = process.cpuUsage();
    const totalUsage = (cpuUsage.user + cpuUsage.system) / 1000000; // Convert to seconds
    this.cpuUsage.set(totalUsage);
  }

  // Custom Business Metrics
  recordUserRegistration(): void {
    const userRegistrations = new promClient.Counter({
      name: 'user_registrations_total',
      help: 'Total number of user registrations',
      registers: [this.register],
    });
    userRegistrations.inc();
  }

  recordCarBooking(carType: string): void {
    const carBookings = new promClient.Counter({
      name: 'car_bookings_total',
      help: 'Total number of car bookings',
      labelNames: ['car_type'],
      registers: [this.register],
    });
    carBookings.inc({ car_type: carType });
  }

  recordQuoteRequest(city: string, experience: string): void {
    const quoteRequests = new promClient.Counter({
      name: 'quote_requests_total',
      help: 'Total number of quote requests',
      labelNames: ['city', 'experience'],
      registers: [this.register],
    });
    quoteRequests.inc({ city, experience });
  }

  // Performance Alerts
  checkPerformanceThresholds(): void {
    const performanceConfig = this.configService.get('performance');
    const thresholds = performanceConfig?.monitoring?.thresholds;

    if (!thresholds) return;

    const memUsage = process.memoryUsage();
    const memoryUsagePercent = memUsage.heapUsed / memUsage.heapTotal;

    if (memoryUsagePercent > thresholds.memoryUsage) {
      console.warn(`High memory usage: ${(memoryUsagePercent * 100).toFixed(2)}%`);
    }

    // Add more threshold checks as needed
  }

  // Get metrics for Prometheus
  async getMetrics(): Promise<string> {
    return this.register.metrics();
  }

  // Get specific metric values
  async getMetricValue(metricName: string): Promise<any> {
    const metrics = await this.register.getMetricsAsJSON();
    return metrics.find(metric => metric.name === metricName);
  }

  // Health check metrics
  getHealthMetrics(): any {
    const memUsage = process.memoryUsage();
    return {
      memory: {
        rss: memUsage.rss,
        heapTotal: memUsage.heapTotal,
        heapUsed: memUsage.heapUsed,
        external: memUsage.external,
        heapUsedPercent: (memUsage.heapUsed / memUsage.heapTotal) * 100,
      },
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    };
  }
}
