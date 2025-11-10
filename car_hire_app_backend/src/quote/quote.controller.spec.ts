/**
 * Quote Controller Unit Tests
 * Tests for QuoteController HTTP endpoints
 */

import { Test, TestingModule } from '@nestjs/testing';
import { QuoteController } from './quote.controller';
import { QuoteService } from './quote.service';
import { CreateQuoteRequestDto } from './dto/create-quote-request.dto';
import { User } from '../user/user.entity';
import { 
  createMockUser, 
  createMockQuoteRequest,
  TEST_DATA 
} from '../../test/test-utils';

describe('QuoteController', () => {
  let controller: QuoteController;
  let service: jest.Mocked<QuoteService>;
  let mockUser: User;

  beforeEach(async () => {
    const mockService = {
      create: jest.fn(),
      findAllForUser: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [QuoteController],
      providers: [
        {
          provide: QuoteService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<QuoteController>(QuoteController);
    service = module.get(QuoteService);
    mockUser = createMockUser();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Controller Initialization', () => {
    it('should be defined', () => {
      expect(controller).toBeDefined();
    });

    it('should have service injected', () => {
      expect(service).toBeDefined();
    });
  });

  describe('POST /quotes/request - requestQuote', () => {
    const validDto: CreateQuoteRequestDto = {
      city: 'Paris',
      experience: 'Supercars & Exotics',
      contactMethod: 'Email',
    };

    it('should create a quote request successfully', async () => {
      // Arrange
      const expectedQuote = createMockQuoteRequest({
        ...validDto,
        user: mockUser,
      });
      
      service.create.mockResolvedValue(expectedQuote);

      // Act
      const result = await controller.requestQuote(validDto, mockUser);

      // Assert
      expect(service.create).toHaveBeenCalledWith(validDto, mockUser);
      expect(result).toEqual(expectedQuote);
      expect(result.city).toBe(validDto.city);
      expect(result.experience).toBe(validDto.experience);
      expect(result.contactMethod).toBe(validDto.contactMethod);
    });

    it('should handle all valid luxury experience categories', async () => {
      // Test each valid experience category
      for (const experience of TEST_DATA.VALID_EXPERIENCE_CATEGORIES) {
        const dto = { ...validDto, experience };
        const expectedQuote = createMockQuoteRequest({ ...dto, user: mockUser });
        
        service.create.mockResolvedValue(expectedQuote);

        const result = await controller.requestQuote(dto, mockUser);

        expect(result.experience).toBe(experience);
        expect(service.create).toHaveBeenCalledWith(dto, mockUser);
      }
    });

    it('should handle all valid contact methods', async () => {
      // Test each valid contact method
      for (const contactMethod of TEST_DATA.VALID_CONTACT_METHODS) {
        const dto = { ...validDto, contactMethod };
        const expectedQuote = createMockQuoteRequest({ ...dto, user: mockUser });
        
        service.create.mockResolvedValue(expectedQuote);

        const result = await controller.requestQuote(dto, mockUser);

        expect(result.contactMethod).toBe(contactMethod);
        expect(service.create).toHaveBeenCalledWith(dto, mockUser);
      }
    });

    it('should pass user from request to service', async () => {
      // Arrange
      const expectedQuote = createMockQuoteRequest({ ...validDto, user: mockUser });
      service.create.mockResolvedValue(expectedQuote);

      // Act
      await controller.requestQuote(validDto, mockUser);

      // Assert
      expect(service.create).toHaveBeenCalledWith(validDto, mockUser);
    });

    it('should handle service errors gracefully', async () => {
      // Arrange
      const error = new Error('Service unavailable');
      service.create.mockRejectedValue(error);

      // Act & Assert
      await expect(controller.requestQuote(validDto, mockUser))
        .rejects.toThrow('Service unavailable');
    });

    it('should return quote with correct structure', async () => {
      // Arrange
      const expectedQuote = createMockQuoteRequest({
        ...validDto,
        user: mockUser,
        status: 'pending',
      });
      
      service.create.mockResolvedValue(expectedQuote);

      // Act
      const result = await controller.requestQuote(validDto, mockUser);

      // Assert
      expect(result).toHaveProperty('id');
      expect(result).toHaveProperty('city');
      expect(result).toHaveProperty('experience');
      expect(result).toHaveProperty('contactMethod');
      expect(result).toHaveProperty('status');
      expect(result).toHaveProperty('createdAt');
      expect(result).toHaveProperty('updatedAt');
      expect(result).toHaveProperty('user');
      expect(result.status).toBe('pending');
    });
  });

  describe('GET /quotes - getMyQuotes', () => {
    it('should return all quotes for authenticated user', async () => {
      // Arrange
      const mockQuotes = [
        createMockQuoteRequest({ 
          id: 'quote-1', 
          city: 'Paris',
          experience: 'Supercars & Exotics',
          user: mockUser 
        }),
        createMockQuoteRequest({ 
          id: 'quote-2', 
          city: 'Monaco',
          experience: 'Luxury SUVs (family + prestige)',
          user: mockUser 
        }),
      ];
      
      service.findAllForUser.mockResolvedValue(mockQuotes);

      // Act
      const result = await controller.getMyQuotes(mockUser);

      // Assert
      expect(service.findAllForUser).toHaveBeenCalledWith(mockUser);
      expect(result).toEqual(mockQuotes);
      expect(result).toHaveLength(2);
    });

    it('should return empty array when user has no quotes', async () => {
      // Arrange
      service.findAllForUser.mockResolvedValue([]);

      // Act
      const result = await controller.getMyQuotes(mockUser);

      // Assert
      expect(result).toEqual([]);
      expect(result).toHaveLength(0);
    });

    it('should pass correct user to service', async () => {
      // Arrange
      service.findAllForUser.mockResolvedValue([]);

      // Act
      await controller.getMyQuotes(mockUser);

      // Assert
      expect(service.findAllForUser).toHaveBeenCalledWith(mockUser);
    });

    it('should handle service errors', async () => {
      // Arrange
      const error = new Error('Database connection failed');
      service.findAllForUser.mockRejectedValue(error);

      // Act & Assert
      await expect(controller.getMyQuotes(mockUser))
        .rejects.toThrow('Database connection failed');
    });

    it('should return quotes with all required fields', async () => {
      // Arrange
      const mockQuote = createMockQuoteRequest({ user: mockUser });
      service.findAllForUser.mockResolvedValue([mockQuote]);

      // Act
      const result = await controller.getMyQuotes(mockUser);

      // Assert
      expect(result[0]).toHaveProperty('id');
      expect(result[0]).toHaveProperty('city');
      expect(result[0]).toHaveProperty('experience');
      expect(result[0]).toHaveProperty('contactMethod');
      expect(result[0]).toHaveProperty('status');
      expect(result[0]).toHaveProperty('createdAt');
      expect(result[0]).toHaveProperty('updatedAt');
    });
  });

  describe('Authentication and Authorization', () => {
    it('should work with different authenticated users', async () => {
      // Arrange
      const user1 = createMockUser({ id: 'user-1', email: 'user1@example.com' });
      const user2 = createMockUser({ id: 'user-2', email: 'user2@example.com' });
      
      const quotes1 = [createMockQuoteRequest({ user: user1 })];
      const quotes2 = [createMockQuoteRequest({ user: user2 })];

      // Act & Assert for user1
      service.findAllForUser.mockResolvedValue(quotes1);
      const result1 = await controller.getMyQuotes(user1);
      expect(service.findAllForUser).toHaveBeenCalledWith(user1);
      expect(result1).toEqual(quotes1);

      // Act & Assert for user2
      service.findAllForUser.mockResolvedValue(quotes2);
      const result2 = await controller.getMyQuotes(user2);
      expect(service.findAllForUser).toHaveBeenCalledWith(user2);
      expect(result2).toEqual(quotes2);
    });
  });

  describe('Data Validation Integration', () => {
    it('should handle quotes with luxury experience categories', async () => {
      // Arrange
      const luxuryQuotes = TEST_DATA.VALID_EXPERIENCE_CATEGORIES.map((experience, index) =>
        createMockQuoteRequest({
          id: `quote-${index}`,
          experience,
          user: mockUser,
        })
      );
      
      service.findAllForUser.mockResolvedValue(luxuryQuotes);

      // Act
      const result = await controller.getMyQuotes(mockUser);

      // Assert
      expect(result).toHaveLength(TEST_DATA.VALID_EXPERIENCE_CATEGORIES.length);
      result.forEach((quote, index) => {
        expect(quote.experience).toBe(TEST_DATA.VALID_EXPERIENCE_CATEGORIES[index]);
      });
    });
  });

  describe('Performance and Load Testing', () => {
    it('should handle multiple concurrent requests', async () => {
      // Arrange
      const validDto: CreateQuoteRequestDto = {
        city: 'Paris',
        experience: 'Supercars & Exotics',
        contactMethod: 'Email',
      };
      
      const expectedQuote = createMockQuoteRequest({ ...validDto, user: mockUser });
      service.create.mockResolvedValue(expectedQuote);

      // Act - Simulate concurrent requests
      const promises = Array.from({ length: 10 }, () => 
        controller.requestQuote(validDto, mockUser)
      );
      
      const results = await Promise.all(promises);

      // Assert
      expect(results).toHaveLength(10);
      expect(service.create).toHaveBeenCalledTimes(10);
      results.forEach(result => {
        expect(result).toEqual(expectedQuote);
      });
    });
  });
});
