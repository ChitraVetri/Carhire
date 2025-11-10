import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs/promises';
import * as path from 'path';
import * as crypto from 'crypto';
import { CacheService } from '../cache/cache.service';

@Injectable()
export class ImageCacheService {
  private readonly performanceConfig: any;
  private readonly cacheDirectory: string;

  constructor(
    private configService: ConfigService,
    private cacheService: CacheService,
  ) {
    this.performanceConfig = this.configService.get('performance');
    this.cacheDirectory = this.performanceConfig?.images?.cache?.directory || './cache/images';
    this.ensureCacheDirectory();
  }

  private async ensureCacheDirectory(): Promise<void> {
    try {
      await fs.mkdir(this.cacheDirectory, { recursive: true });
    } catch (error) {
      console.error('Failed to create image cache directory:', error);
    }
  }

  // Generate cache key for image
  private generateCacheKey(imageUrl: string, options?: any): string {
    const hash = crypto.createHash('md5');
    hash.update(imageUrl);
    if (options) {
      hash.update(JSON.stringify(options));
    }
    return hash.digest('hex');
  }

  // Get cached image path
  private getCachedImagePath(cacheKey: string, extension: string = 'jpg'): string {
    return path.join(this.cacheDirectory, `${cacheKey}.${extension}`);
  }

  // Check if image exists in cache
  async isImageCached(imageUrl: string, options?: any): Promise<boolean> {
    try {
      const cacheKey = this.generateCacheKey(imageUrl, options);
      const cachedPath = this.getCachedImagePath(cacheKey);
      
      // Check file system cache
      try {
        await fs.access(cachedPath);
        return true;
      } catch {
        return false;
      }
    } catch {
      return false;
    }
  }

  // Get cached image
  async getCachedImage(imageUrl: string, options?: any): Promise<Buffer | null> {
    try {
      const cacheKey = this.generateCacheKey(imageUrl, options);
      const cachedPath = this.getCachedImagePath(cacheKey);
      
      // Try to get from file system cache
      try {
        const imageBuffer = await fs.readFile(cachedPath);
        
        // Update access time for LRU
        await this.updateImageAccessTime(cacheKey);
        
        return imageBuffer;
      } catch {
        return null;
      }
    } catch {
      return null;
    }
  }

  // Cache image
  async cacheImage(imageUrl: string, imageBuffer: Buffer, options?: any): Promise<void> {
    try {
      const cacheKey = this.generateCacheKey(imageUrl, options);
      const extension = this.getImageExtension(imageUrl) || 'jpg';
      const cachedPath = this.getCachedImagePath(cacheKey, extension);
      
      // Save to file system
      await fs.writeFile(cachedPath, imageBuffer);
      
      // Store metadata in Redis/memory cache
      const metadata = {
        originalUrl: imageUrl,
        cacheKey,
        cachedPath,
        size: imageBuffer.length,
        extension,
        options,
        cachedAt: new Date().toISOString(),
        lastAccessed: new Date().toISOString(),
      };
      
      await this.cacheService.set(`image:meta:${cacheKey}`, metadata, 86400); // 24 hours
      
      console.log(`Image cached: ${imageUrl} -> ${cachedPath}`);
    } catch (error) {
      console.error('Failed to cache image:', error);
    }
  }

  // Update image access time for LRU
  private async updateImageAccessTime(cacheKey: string): Promise<void> {
    try {
      const metadata = await this.cacheService.get(`image:meta:${cacheKey}`) as any;
      if (metadata && typeof metadata === 'object') {
        metadata.lastAccessed = new Date().toISOString();
        await this.cacheService.set(`image:meta:${cacheKey}`, metadata, 86400);
      }
    } catch (error) {
      console.error('Failed to update image access time:', error);
    }
  }

  // Get image extension from URL
  private getImageExtension(imageUrl: string): string | null {
    try {
      const urlPath = new URL(imageUrl).pathname;
      const extension = path.extname(urlPath).toLowerCase().slice(1);
      return ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'].includes(extension) ? extension : null;
    } catch {
      return null;
    }
  }

  // Generate CDN URL
  generateCdnUrl(imagePath: string, options?: any): string {
    const cdnConfig = this.performanceConfig?.images?.cdn;
    
    if (!cdnConfig?.enabled || !cdnConfig?.baseUrl) {
      return imagePath; // Return original path if CDN not configured
    }

    let cdnUrl = `${cdnConfig.baseUrl}/${imagePath.replace(/^\//, '')}`;
    
    // Add optimization parameters
    if (options) {
      const params = new URLSearchParams();
      
      if (options.width) params.append('w', options.width.toString());
      if (options.height) params.append('h', options.height.toString());
      if (options.quality) params.append('q', options.quality.toString());
      if (options.format) params.append('f', options.format);
      
      if (params.toString()) {
        cdnUrl += `?${params.toString()}`;
      }
    }
    
    return cdnUrl;
  }

  // Generate responsive image URLs
  generateResponsiveUrls(imagePath: string): any {
    const sizes = this.performanceConfig?.images?.optimization?.sizes || [150, 300, 600, 1200];
    const formats = this.performanceConfig?.images?.optimization?.formats || ['webp', 'jpeg'];
    
    const responsiveUrls: any = {};
    
    for (const format of formats) {
      responsiveUrls[format] = {};
      for (const size of sizes) {
        responsiveUrls[format][size] = this.generateCdnUrl(imagePath, {
          width: size,
          format,
          quality: this.performanceConfig?.images?.optimization?.quality || 85,
        });
      }
    }
    
    return responsiveUrls;
  }

  // Clean up old cached images (LRU)
  async cleanupCache(): Promise<void> {
    try {
      const maxSize = this.parseSize(this.performanceConfig?.images?.cache?.maxSize || '100mb');
      const cacheStats = await this.getCacheStats();
      
      if (cacheStats.totalSize > maxSize) {
        console.log('Cache size exceeded, cleaning up old images...');
        
        // Get all cached image metadata
        const allMetadata = await this.getAllCachedImageMetadata();
        
        // Sort by last accessed time (oldest first)
        allMetadata.sort((a, b) => 
          new Date(a.lastAccessed).getTime() - new Date(b.lastAccessed).getTime()
        );
        
        // Remove oldest images until under size limit
        let currentSize = cacheStats.totalSize;
        for (const metadata of allMetadata) {
          if (currentSize <= maxSize * 0.8) break; // Keep 20% buffer
          
          try {
            await fs.unlink(metadata.cachedPath);
            await this.cacheService.del(`image:meta:${metadata.cacheKey}`);
            currentSize -= metadata.size;
            console.log(`Removed cached image: ${metadata.originalUrl}`);
          } catch (error) {
            console.error('Failed to remove cached image:', error);
          }
        }
      }
    } catch (error) {
      console.error('Failed to cleanup image cache:', error);
    }
  }

  // Get cache statistics
  async getCacheStats(): Promise<any> {
    try {
      const files = await fs.readdir(this.cacheDirectory);
      let totalSize = 0;
      let fileCount = 0;
      
      for (const file of files) {
        try {
          const filePath = path.join(this.cacheDirectory, file);
          const stats = await fs.stat(filePath);
          totalSize += stats.size;
          fileCount++;
        } catch {
          // Skip files that can't be accessed
        }
      }
      
      return {
        fileCount,
        totalSize,
        totalSizeFormatted: this.formatBytes(totalSize),
        directory: this.cacheDirectory,
      };
    } catch {
      return {
        fileCount: 0,
        totalSize: 0,
        totalSizeFormatted: '0 B',
        directory: this.cacheDirectory,
      };
    }
  }

  // Get all cached image metadata
  private async getAllCachedImageMetadata(): Promise<any[]> {
    // This would need to be implemented based on your cache store
    // For now, return empty array
    return [];
  }

  // Parse size string to bytes
  private parseSize(sizeStr: string): number {
    const units: any = { b: 1, kb: 1024, mb: 1024 * 1024, gb: 1024 * 1024 * 1024 };
    const match = sizeStr.toLowerCase().match(/^(\d+)([a-z]+)$/);
    
    if (!match) return 0;
    
    const [, size, unit] = match;
    return parseInt(size) * (units[unit] || 1);
  }

  // Format bytes to human readable
  private formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B';
    
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
}
