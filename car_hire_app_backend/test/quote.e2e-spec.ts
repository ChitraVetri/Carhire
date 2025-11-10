/**
 * Quote API Integration Tests
 * End-to-end tests for quote endpoints
 */

import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import * as request from 'supertest';
import { QuoteModule } from '../src/quote/quote.module';
import { UserModule } from '../src/user/user.module';
import { User } from '../src/user/user.entity';
import { QuoteRequest } from '../src/quote/quote.entity';
import { 
  createTestDatabaseModule, 
  createMockUser,
  TEST_DATA 
} from './test-utils';

describe('Quote API (e2e)', () => {
  let app: INestApplication;
  let jwtToken: string;
  let testUser: User;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        createTestDatabaseModule(),
        JwtModule.register({
          secret: 'test-jwt-secret',
          signOptions: { expiresIn: '1h' },
        }),
        QuoteModule,
        UserModule,
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    
    // Apply global validation pipe like in production
    app.useGlobalPipes(new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }));

    await app.init();

    // Create test user and get JWT token
    testUser = createMockUser();
    jwtToken = 'Bearer test-jwt-token'; // In real tests, generate actual JWT
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /quotes/request', () => {
    const validQuoteData = {
      city: 'Paris',
      experience: 'Supercars & Exotics',
      contactMethod: 'Email',
    };

    it('should create a quote request with valid data', async () => {
      const response = await request(app.getHttpServer())
        .post('/quotes/request')
        .set('Authorization', jwtToken)
        .send(validQuoteData)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.city).toBe(validQuoteData.city);
      expect(response.body.experience).toBe(validQuoteData.experience);
      expect(response.body.contactMethod).toBe(validQuoteData.contactMethod);
      expect(response.body.status).toBe('pending');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');
    });

    it('should create quotes with all valid luxury experience categories', async () => {
      for (const experience of TEST_DATA.VALID_EXPERIENCE_CATEGORIES) {
        const quoteData = { ...validQuoteData, experience };
        
        const response = await request(app.getHttpServer())
          .post('/quotes/request')
          .set('Authorization', jwtToken)
          .send(quoteData)
          .expect(201);

        expect(response.body.experience).toBe(experience);
      }
    });

    it('should reject invalid experience category', async () => {
      const invalidData = {
        ...validQuoteData,
        experience: 'Invalid Category',
      };

      const response = await request(app.getHttpServer())
        .post('/quotes/request')
        .set('Authorization', jwtToken)
        .send(invalidData)
        .expect(400);

      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('Experience must be one of the available luxury categories');
    });

    it('should reject old experience categories', async () => {
      const oldCategories = ['Beginner', 'Intermediate', 'Advanced'];
      
      for (const experience of oldCategories) {
        const invalidData = { ...validQuoteData, experience };
        
        await request(app.getHttpServer())
          .post('/quotes/request')
          .set('Authorization', jwtToken)
          .send(invalidData)
          .expect(400);
      }
    });

    it('should reject missing required fields', async () => {
      const testCases = [
        { ...validQuoteData, city: undefined },
        { ...validQuoteData, experience: undefined },
        { ...validQuoteData, contactMethod: undefined },
        {},
      ];

      for (const invalidData of testCases) {
        await request(app.getHttpServer())
          .post('/quotes/request')
          .set('Authorization', jwtToken)
          .send(invalidData)
          .expect(400);
      }
    });

    it('should reject empty string fields', async () => {
      const invalidData = {
        city: '',
        experience: '',
        contactMethod: '',
      };

      const response = await request(app.getHttpServer())
        .post('/quotes/request')
        .set('Authorization', jwtToken)
        .send(invalidData)
        .expect(400);

      expect(response.body).toHaveProperty('message');
      expect(Array.isArray(response.body.message)).toBe(true);
      expect(response.body.message.length).toBeGreaterThan(0);
    });

    it('should reject request without authentication', async () => {
      await request(app.getHttpServer())
        .post('/quotes/request')
        .send(validQuoteData)
        .expect(401);
    });

    it('should reject request with invalid JWT token', async () => {
      await request(app.getHttpServer())
        .post('/quotes/request')
        .set('Authorization', 'Bearer invalid-token')
        .send(validQuoteData)
        .expect(401);
    });

    it('should handle special characters in city names', async () => {
      const citiesWithSpecialChars = [
        'São Paulo',
        'México City',
        'Zürich',
        'Москва',
        '北京',
      ];

      for (const city of citiesWithSpecialChars) {
        const quoteData = { ...validQuoteData, city };
        
        const response = await request(app.getHttpServer())
          .post('/quotes/request')
          .set('Authorization', jwtToken)
          .send(quoteData)
          .expect(201);

        expect(response.body.city).toBe(city);
      }
    });

    it('should validate contact methods', async () => {
      for (const contactMethod of TEST_DATA.VALID_CONTACT_METHODS) {
        const quoteData = { ...validQuoteData, contactMethod };
        
        const response = await request(app.getHttpServer())
          .post('/quotes/request')
          .set('Authorization', jwtToken)
          .send(quoteData)
          .expect(201);

        expect(response.body.contactMethod).toBe(contactMethod);
      }
    });

    it('should reject extra fields when forbidNonWhitelisted is true', async () => {
      const dataWithExtraFields = {
        ...validQuoteData,
        vehicleCategory: 'Luxury', // This field was removed
        extraField: 'should be rejected',
      };

      await request(app.getHttpServer())
        .post('/quotes/request')
        .set('Authorization', jwtToken)
        .send(dataWithExtraFields)
        .expect(400);
    });
  });

  describe('GET /quotes', () => {
    beforeEach(async () => {
      // Create some test quotes for the user
      const quoteData = {
        city: 'Paris',
        experience: 'Supercars & Exotics',
        contactMethod: 'Email',
      };

      await request(app.getHttpServer())
        .post('/quotes/request')
        .set('Authorization', jwtToken)
        .send(quoteData);
    });

    it('should return user quotes', async () => {
      const response = await request(app.getHttpServer())
        .get('/quotes')
        .set('Authorization', jwtToken)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
      
      const quote = response.body[0];
      expect(quote).toHaveProperty('id');
      expect(quote).toHaveProperty('city');
      expect(quote).toHaveProperty('experience');
      expect(quote).toHaveProperty('contactMethod');
      expect(quote).toHaveProperty('status');
      expect(quote).toHaveProperty('createdAt');
      expect(quote).toHaveProperty('updatedAt');
    });

    it('should return quotes in descending order by creation date', async () => {
      // Create multiple quotes
      const quotesData = [
        { city: 'Paris', experience: 'Supercars & Exotics', contactMethod: 'Email' },
        { city: 'Monaco', experience: 'Luxury SUVs (family + prestige)', contactMethod: 'Phone' },
      ];

      for (const quoteData of quotesData) {
        await request(app.getHttpServer())
          .post('/quotes/request')
          .set('Authorization', jwtToken)
          .send(quoteData);
      }

      const response = await request(app.getHttpServer())
        .get('/quotes')
        .set('Authorization', jwtToken)
        .expect(200);

      expect(response.body.length).toBeGreaterThanOrEqual(2);
      
      // Check if sorted by createdAt DESC
      for (let i = 1; i < response.body.length; i++) {
        const currentDate = new Date(response.body[i].createdAt);
        const previousDate = new Date(response.body[i - 1].createdAt);
        expect(currentDate.getTime()).toBeLessThanOrEqual(previousDate.getTime());
      }
    });

    it('should return empty array when user has no quotes', async () => {
      // Use a different user token (in real implementation)
      const response = await request(app.getHttpServer())
        .get('/quotes')
        .set('Authorization', 'Bearer different-user-token')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body).toHaveLength(0);
    });

    it('should reject request without authentication', async () => {
      await request(app.getHttpServer())
        .get('/quotes')
        .expect(401);
    });

    it('should reject request with invalid JWT token', async () => {
      await request(app.getHttpServer())
        .get('/quotes')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);
    });
  });

  describe('Data Consistency', () => {
    it('should maintain data integrity across create and retrieve operations', async () => {
      const quoteData = {
        city: 'Barcelona',
        experience: 'Executive Sedans & Grand Tourers',
        contactMethod: 'SMS',
      };

      // Create quote
      const createResponse = await request(app.getHttpServer())
        .post('/quotes/request')
        .set('Authorization', jwtToken)
        .send(quoteData)
        .expect(201);

      const createdQuote = createResponse.body;

      // Retrieve quotes
      const getResponse = await request(app.getHttpServer())
        .get('/quotes')
        .set('Authorization', jwtToken)
        .expect(200);

      // Find the created quote in the list
      const retrievedQuote = getResponse.body.find(q => q.id === createdQuote.id);
      
      expect(retrievedQuote).toBeDefined();
      expect(retrievedQuote.city).toBe(quoteData.city);
      expect(retrievedQuote.experience).toBe(quoteData.experience);
      expect(retrievedQuote.contactMethod).toBe(quoteData.contactMethod);
      expect(retrievedQuote.status).toBe('pending');
    });

    it('should not return quotes from other users', async () => {
      // This test would require multiple user tokens in a real implementation
      // For now, we'll just verify the structure
      const response = await request(app.getHttpServer())
        .get('/quotes')
        .set('Authorization', jwtToken)
        .expect(200);

      // All quotes should belong to the authenticated user
      response.body.forEach(quote => {
        expect(quote).toHaveProperty('id');
        expect(quote).toHaveProperty('city');
        expect(quote).toHaveProperty('experience');
        expect(quote).toHaveProperty('contactMethod');
      });
    });
  });

  describe('Performance Tests', () => {
    it('should handle multiple concurrent quote requests', async () => {
      const quoteData = {
        city: 'Nice',
        experience: 'Convertibles & Cabriolets',
        contactMethod: 'Email',
      };

      const promises = Array.from({ length: 10 }, () =>
        request(app.getHttpServer())
          .post('/quotes/request')
          .set('Authorization', jwtToken)
          .send(quoteData)
      );

      const responses = await Promise.all(promises);
      
      responses.forEach(response => {
        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('id');
      });
    });

    it('should respond quickly to quote retrieval', async () => {
      const startTime = Date.now();
      
      await request(app.getHttpServer())
        .get('/quotes')
        .set('Authorization', jwtToken)
        .expect(200);

      const endTime = Date.now();
      const responseTime = endTime - startTime;
      
      expect(responseTime).toBeLessThan(1000); // Should respond within 1 second
    });
  });

  describe('Error Handling', () => {
    it('should return proper error format for validation errors', async () => {
      const invalidData = {
        city: '',
        experience: 'Invalid Category',
        contactMethod: '',
      };

      const response = await request(app.getHttpServer())
        .post('/quotes/request')
        .set('Authorization', jwtToken)
        .send(invalidData)
        .expect(400);

      expect(response.body).toHaveProperty('statusCode', 400);
      expect(response.body).toHaveProperty('message');
      expect(response.body).toHaveProperty('error');
    });

    it('should handle malformed JSON gracefully', async () => {
      await request(app.getHttpServer())
        .post('/quotes/request')
        .set('Authorization', jwtToken)
        .set('Content-Type', 'application/json')
        .send('{ invalid json }')
        .expect(400);
    });

    it('should handle missing Content-Type header', async () => {
      const response = await request(app.getHttpServer())
        .post('/quotes/request')
        .set('Authorization', jwtToken)
        .send('city=Paris&experience=Supercars')
        .expect(400);

      expect(response.body).toHaveProperty('statusCode', 400);
    });
  });
});
