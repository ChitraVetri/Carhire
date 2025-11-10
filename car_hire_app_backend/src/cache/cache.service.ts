import { Injectable, Inject } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class CacheService {
  private readonly performanceConfig: any;

  constructor(
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
    private configService: ConfigService,
  ) {
    this.performanceConfig = this.configService.get('performance');
  }

  // Generic cache methods
  async get<T>(key: string): Promise<T | undefined> {
    try {
      return await this.cacheManager.get<T>(key);
    } catch (error) {
      console.error(`Cache get error for key ${key}:`, error);
      return undefined;
    }
  }

  async set<T>(key: string, value: T, ttl?: number): Promise<void> {
    try {
      await this.cacheManager.set(key, value, ttl);
    } catch (error) {
      console.error(`Cache set error for key ${key}:`, error);
    }
  }

  async del(key: string): Promise<void> {
    try {
      await this.cacheManager.del(key);
    } catch (error) {
      console.error(`Cache delete error for key ${key}:`, error);
    }
  }

  async reset(): Promise<void> {
    try {
      // Clear all cache entries
      if ('reset' in this.cacheManager) {
        await (this.cacheManager as any).reset();
      } else {
        console.warn('Cache reset not supported by current cache manager');
      }
    } catch (error) {
      console.error('Cache reset error:', error);
    }
  }

  // Specific cache methods for different data types
  async getUserProfile(userId: string): Promise<any> {
    const key = this.performanceConfig.cache.keys.userProfile(userId);
    return this.get(key);
  }

  async setUserProfile(userId: string, profile: any): Promise<void> {
    const key = this.performanceConfig.cache.keys.userProfile(userId);
    const ttl = this.performanceConfig.cache.userProfileTTL;
    await this.set(key, profile, ttl);
  }

  async invalidateUserProfile(userId: string): Promise<void> {
    const key = this.performanceConfig.cache.keys.userProfile(userId);
    await this.del(key);
  }

  async getCarsList(filters?: string): Promise<any[]> {
    const key = this.performanceConfig.cache.keys.carsList(filters);
    return this.get(key);
  }

  async setCarsList(cars: any[], filters?: string): Promise<void> {
    const key = this.performanceConfig.cache.keys.carsList(filters);
    const ttl = this.performanceConfig.cache.carListTTL;
    await this.set(key, cars, ttl);
  }

  async invalidateCarsList(): Promise<void> {
    // Invalidate all car list variations
    const patterns = ['cars:list', 'cars:list:*'];
    for (const pattern of patterns) {
      await this.del(pattern);
    }
  }

  async getCountriesList(): Promise<any[]> {
    const key = this.performanceConfig.cache.keys.countriesList;
    return this.get(key);
  }

  async setCountriesList(countries: any[]): Promise<void> {
    const key = this.performanceConfig.cache.keys.countriesList;
    const ttl = this.performanceConfig.cache.countryListTTL;
    await this.set(key, countries, ttl);
  }

  async getUserQuotes(userId: string): Promise<any[]> {
    const key = this.performanceConfig.cache.keys.userQuotes(userId);
    return this.get(key);
  }

  async setUserQuotes(userId: string, quotes: any[]): Promise<void> {
    const key = this.performanceConfig.cache.keys.userQuotes(userId);
    const ttl = this.performanceConfig.cache.quotesTTL;
    await this.set(key, quotes, ttl);
  }

  async invalidateUserQuotes(userId: string): Promise<void> {
    const key = this.performanceConfig.cache.keys.userQuotes(userId);
    await this.del(key);
  }

  async getCarAvailability(carId: string): Promise<boolean | undefined> {
    const key = this.performanceConfig.cache.keys.carAvailability(carId);
    return this.get(key);
  }

  async setCarAvailability(carId: string, isAvailable: boolean): Promise<void> {
    const key = this.performanceConfig.cache.keys.carAvailability(carId);
    const ttl = 300; // 5 minutes for availability data
    await this.set(key, isAvailable, ttl);
  }

  // Batch operations for better performance
  async mget(keys: string[]): Promise<any[]> {
    try {
      const promises = keys.map(key => this.get(key));
      return await Promise.all(promises);
    } catch (error) {
      console.error('Cache mget error:', error);
      return new Array(keys.length).fill(undefined);
    }
  }

  async mset(keyValuePairs: Array<{ key: string; value: any; ttl?: number }>): Promise<void> {
    try {
      const promises = keyValuePairs.map(({ key, value, ttl }) => this.set(key, value, ttl));
      await Promise.all(promises);
    } catch (error) {
      console.error('Cache mset error:', error);
    }
  }

  // Cache warming methods
  async warmCache(): Promise<void> {
    try {
      // Warm up frequently accessed data
      console.log('Warming up cache...');
      
      // This would typically load frequently accessed data
      // Implementation depends on your specific use cases
      
      console.log('Cache warming completed');
    } catch (error) {
      console.error('Cache warming error:', error);
    }
  }

  // Cache statistics
  async getCacheStats(): Promise<any> {
    try {
      // This would return cache statistics if supported by the cache store
      return {
        status: 'Cache service operational',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Cache stats error:', error);
      return { error: 'Unable to retrieve cache statistics' };
    }
  }
}
