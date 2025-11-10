import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class SecurityLoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger(SecurityLoggerMiddleware.name);

  use(req: Request, res: Response, next: NextFunction): void {
    const { method, originalUrl, ip, headers } = req;
    const userAgent = headers['user-agent'] || 'Unknown';
    const startTime = Date.now();

    // Log security-relevant request information
    this.logger.log(
      `${method} ${originalUrl} - IP: ${ip} - User-Agent: ${userAgent}`,
    );

    // Log suspicious patterns
    this.detectSuspiciousActivity(req);

    res.on('finish', () => {
      const { statusCode } = res;
      const responseTime = Date.now() - startTime;
      
      // Log response with timing
      this.logger.log(
        `${method} ${originalUrl} - ${statusCode} - ${responseTime}ms`,
      );

      // Log security events
      if (statusCode === 401 || statusCode === 403) {
        this.logger.warn(
          `Security Event: ${statusCode} - ${method} ${originalUrl} - IP: ${ip}`,
        );
      }

      if (statusCode >= 500) {
        this.logger.error(
          `Server Error: ${statusCode} - ${method} ${originalUrl} - IP: ${ip}`,
        );
      }
    });

    next();
  }

  private detectSuspiciousActivity(req: Request): void {
    const { originalUrl, method, headers, body } = req;
    
    // Detect potential SQL injection attempts
    const sqlInjectionPatterns = [
      /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER)\b)/i,
      /(UNION|OR|AND)\s+\d+\s*=\s*\d+/i,
      /('|(\\')|(;|--|\*|\|))/,
    ];

    const urlToCheck = originalUrl.toLowerCase();
    const bodyToCheck = JSON.stringify(body || {}).toLowerCase();

    sqlInjectionPatterns.forEach(pattern => {
      if (pattern.test(urlToCheck) || pattern.test(bodyToCheck)) {
        this.logger.warn(
          `Potential SQL Injection: ${method} ${originalUrl} - IP: ${req.ip}`,
        );
      }
    });

    // Detect potential XSS attempts
    const xssPatterns = [
      /<script[^>]*>.*?<\/script>/gi,
      /javascript:/gi,
      /on\w+\s*=/gi,
    ];

    xssPatterns.forEach(pattern => {
      if (pattern.test(urlToCheck) || pattern.test(bodyToCheck)) {
        this.logger.warn(
          `Potential XSS Attack: ${method} ${originalUrl} - IP: ${req.ip}`,
        );
      }
    });

    // Detect unusual request patterns
    if (originalUrl.length > 1000) {
      this.logger.warn(
        `Unusually long URL: ${method} ${originalUrl.substring(0, 100)}... - IP: ${req.ip}`,
      );
    }

    // Check for missing or suspicious User-Agent
    const userAgent = headers['user-agent'];
    if (!userAgent || userAgent.length < 10) {
      this.logger.warn(
        `Suspicious User-Agent: "${userAgent}" - ${method} ${originalUrl} - IP: ${req.ip}`,
      );
    }
  }
}
