import { registerAs } from '@nestjs/config';

export default registerAs('performance', () => ({
  // Redis Configuration
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT) || 6379,
    password: process.env.REDIS_PASSWORD || undefined,
    db: parseInt(process.env.REDIS_DB) || 0,
    retryAttempts: 3,
    retryDelay: 1000,
    maxRetriesPerRequest: 3,
    lazyConnect: true,
    keepAlive: 30000,
    family: 4, // IPv4
    connectTimeout: 10000,
    commandTimeout: 5000,
  },

  // Cache Configuration
  cache: {
    // TTL in seconds
    defaultTTL: parseInt(process.env.CACHE_TTL) || 300, // 5 minutes
    userProfileTTL: 600, // 10 minutes
    carListTTL: 1800, // 30 minutes
    countryListTTL: 3600, // 1 hour
    quotesTTL: 300, // 5 minutes
    
    // Cache keys
    keys: {
      userProfile: (userId: string) => `user:profile:${userId}`,
      carsList: (filters?: string) => `cars:list${filters ? `:${filters}` : ''}`,
      countriesList: 'countries:list',
      userQuotes: (userId: string) => `user:quotes:${userId}`,
      carAvailability: (carId: string) => `car:availability:${carId}`,
    },
  },

  // Compression Configuration
  compression: {
    threshold: 1024, // Only compress responses larger than 1KB
    level: 6, // Compression level (1-9, 6 is good balance)
    chunkSize: 16 * 1024, // 16KB chunks
    windowBits: 15,
    memLevel: 8,
    filter: (req: any, res: any) => {
      // Don't compress if client doesn't support it
      if (req.headers['x-no-compression']) {
        return false;
      }
      // Compress everything else
      return true;
    },
  },

  // Image Caching Configuration
  images: {
    // CDN Configuration
    cdn: {
      baseUrl: process.env.CDN_BASE_URL || 'https://cdn.yourdomain.com',
      enabled: process.env.CDN_ENABLED === 'true',
      regions: ['us-east-1', 'eu-west-1'], // Multi-region CDN
    },
    
    // Local caching
    cache: {
      maxAge: 86400, // 24 hours in seconds
      maxSize: '100mb', // Maximum cache size
      directory: process.env.IMAGE_CACHE_DIR || './cache/images',
    },
    
    // Image optimization
    optimization: {
      quality: 85, // JPEG quality
      progressive: true,
      formats: ['webp', 'jpeg', 'png'], // Supported formats
      sizes: [150, 300, 600, 1200], // Responsive image sizes
    },
  },

  // Performance Monitoring
  monitoring: {
    // Metrics collection
    metrics: {
      enabled: process.env.METRICS_ENABLED !== 'false',
      port: parseInt(process.env.METRICS_PORT) || 9090,
      path: '/metrics',
      collectDefaultMetrics: true,
      collectGCMetrics: true,
    },
    
    // Health checks
    health: {
      enabled: true,
      timeout: 5000, // 5 seconds
      interval: 30000, // 30 seconds
    },
    
    // Performance thresholds
    thresholds: {
      responseTime: 1000, // 1 second
      memoryUsage: 0.8, // 80% of available memory
      cpuUsage: 0.8, // 80% CPU usage
      dbConnectionPool: 0.9, // 90% of pool size
    },
  },

  // Query Optimization
  database: {
    // Query performance settings
    queryTimeout: 30000, // 30 seconds
    slowQueryThreshold: 1000, // Log queries slower than 1 second
    
    // Connection pool monitoring
    poolMonitoring: {
      enabled: true,
      logInterval: 60000, // Log pool stats every minute
    },
    
    // Query caching
    queryCache: {
      enabled: true,
      size: 100, // Number of queries to cache
      ttl: 300000, // 5 minutes
    },
  },

  // API Response Optimization
  api: {
    // Pagination defaults
    pagination: {
      defaultLimit: 20,
      maxLimit: 100,
    },
    
    // Response compression
    compression: {
      enabled: true,
      threshold: 1024, // 1KB
    },
    
    // Caching headers
    caching: {
      staticAssets: 31536000, // 1 year for static assets
      apiResponses: 300, // 5 minutes for API responses
      userData: 60, // 1 minute for user-specific data
    },
  },

  // Background Jobs Configuration
  jobs: {
    redis: {
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT) || 6379,
      password: process.env.REDIS_PASSWORD || undefined,
    },
    
    // Job processing settings
    processing: {
      concurrency: 5, // Number of concurrent jobs
      maxStalledCount: 3, // Max times a job can be stalled
      maxStalledInterval: 30000, // 30 seconds
      retryProcessDelay: 5000, // 5 seconds between retries
    },
    
    // Job types
    types: {
      imageOptimization: {
        attempts: 3,
        backoff: 'exponential',
        delay: 2000,
      },
      emailNotification: {
        attempts: 5,
        backoff: 'fixed',
        delay: 1000,
      },
      dataCleanup: {
        attempts: 2,
        backoff: 'exponential',
        delay: 5000,
      },
    },
  },
}));
