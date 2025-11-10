/**
 * Test Utilities
 * Common testing helpers and mock factories
 */

import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { User } from '../src/user/user.entity';
import { QuoteRequest } from '../src/quote/quote.entity';
import { Car } from '../src/car/car.entity';
import { Country } from '../src/country/country.entity';
import { Booking } from '../src/booking/booking.entity';

/**
 * Create a test database module for testing
 */
export const createTestDatabaseModule = () => {
  return TypeOrmModule.forRoot({
    type: 'sqlite',
    database: ':memory:',
    entities: [User, QuoteRequest, Car, Country, Booking],
    synchronize: true,
    dropSchema: true,
    logging: false,
  });
};

/**
 * Create a test JWT module
 */
export const createTestJwtModule = () => {
  return JwtModule.register({
    secret: 'test-jwt-secret',
    signOptions: { expiresIn: '1h' },
  });
};

/**
 * Mock User Factory
 */
export const createMockUser = (overrides: Partial<User> = {}): User => {
  const user = new User();
  user.id = overrides.id || 'test-user-id-123';
  user.fullName = overrides.fullName || 'Test User';
  user.email = overrides.email || 'test@example.com';
  user.passwordHash = overrides.passwordHash || '$2b$10$hashedpassword';
  user.createdAt = overrides.createdAt || new Date();
  user.updatedAt = overrides.updatedAt || new Date();
  user.destinationCountry = overrides.destinationCountry || ['France'];
  user.carTypePreference = overrides.carTypePreference || 'Luxury';
  user.whatsappNumber = overrides.whatsappNumber || '+1234567890';
  user.profilePictureUrl = overrides.profilePictureUrl || null;
  user.contactPreferences = overrides.contactPreferences || ['email'];
  
  return user;
};

/**
 * Mock QuoteRequest Factory
 */
export const createMockQuoteRequest = (overrides: Partial<QuoteRequest> = {}): QuoteRequest => {
  const quote = new QuoteRequest();
  quote.id = overrides.id || 'test-quote-id-123';
  quote.city = overrides.city || 'Paris';
  quote.experience = overrides.experience || 'Supercars & Exotics';
  quote.contactMethod = overrides.contactMethod || 'Email';
  quote.status = overrides.status || 'pending';
  quote.createdAt = overrides.createdAt || new Date();
  quote.updatedAt = overrides.updatedAt || new Date();
  quote.user = overrides.user || createMockUser();
  
  return quote;
};

/**
 * Mock Car Factory
 */
export const createMockCar = (overrides: Partial<Car> = {}): Car => {
  const car = new Car();
  car.id = overrides.id || 'test-car-id-123';
  car.make = overrides.make || 'Ferrari';
  car.model = overrides.model || '488 GTB';
  car.year = overrides.year || 2023;
  car.imageUrl = overrides.imageUrl || 'https://example.com/ferrari.jpg';
  car.isAvailable = overrides.isAvailable !== undefined ? overrides.isAvailable : true;
  car.experience = overrides.experience || 'Supercars & Exotics';
  car.createdAt = overrides.createdAt || new Date();
  car.updatedAt = overrides.updatedAt || new Date();
  
  return car;
};

/**
 * Mock Country Factory
 */
export const createMockCountry = (overrides: Partial<Country> = {}): Country => {
  const country = new Country();
  country.id = overrides.id || 1;
  country.name = overrides.name || 'France';
  
  return country;
};

/**
 * Create Test Module Builder
 */
export class TestModuleBuilder {
  private moduleBuilder: TestingModule;

  static async create(): Promise<TestModuleBuilder> {
    const instance = new TestModuleBuilder();
    return instance;
  }

  async withDatabase(): Promise<TestModuleBuilder> {
    // Add database configuration
    return this;
  }

  async withAuth(): Promise<TestModuleBuilder> {
    // Add authentication configuration
    return this;
  }

  async build(): Promise<TestingModule> {
    return this.moduleBuilder;
  }
}

/**
 * Common test data
 */
export const TEST_DATA = {
  VALID_EXPERIENCE_CATEGORIES: [
    'Supercars & Exotics',
    'Luxury SUVs (family + prestige)',
    'Executive Sedans & Grand Tourers',
    'Convertibles & Cabriolets'
  ],
  VALID_CONTACT_METHODS: ['Email', 'Phone', 'SMS'],
  VALID_COUNTRIES: ['France', 'Spain'],
};

/**
 * Mock Repository Factory
 */
export const createMockRepository = <T = any>() => ({
  find: jest.fn(),
  findOne: jest.fn(),
  findOneBy: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  remove: jest.fn(),
  count: jest.fn(),
  createQueryBuilder: jest.fn(() => ({
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    orWhere: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis(),
    offset: jest.fn().mockReturnThis(),
    getMany: jest.fn(),
    getOne: jest.fn(),
    getCount: jest.fn(),
  })),
});

/**
 * Mock JWT Service
 */
export const createMockJwtService = () => ({
  sign: jest.fn().mockReturnValue('mock-jwt-token'),
  verify: jest.fn().mockReturnValue({ userId: 'test-user-id', email: 'test@example.com' }),
  decode: jest.fn(),
});

/**
 * Mock Config Service
 */
export const createMockConfigService = () => ({
  get: jest.fn((key: string) => {
    const config = {
      'security.jwt.secret': 'test-jwt-secret',
      'security.jwt.expiresIn': '1h',
      NODE_ENV: 'test',
    };
    return config[key];
  }),
});
