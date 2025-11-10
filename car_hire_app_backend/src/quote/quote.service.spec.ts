/**
 * Quote Service Unit Tests
 * Tests for QuoteService business logic
 */

import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { QuoteService } from './quote.service';
import { QuoteRequest } from './quote.entity';
import { User } from '../user/user.entity';
import { CreateQuoteRequestDto } from './dto/create-quote-request.dto';
import { 
  createMockRepository, 
  createMockUser, 
  createMockQuoteRequest,
  TEST_DATA 
} from '../../test/test-utils';

describe('QuoteService', () => {
  let service: QuoteService;
  let repository: jest.Mocked<Repository<QuoteRequest>>;
  let mockUser: User;

  beforeEach(async () => {
    const mockRepository = createMockRepository<QuoteRequest>();
    
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        QuoteService,
        {
          provide: getRepositoryToken(QuoteRequest),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<QuoteService>(QuoteService);
    repository = module.get(getRepositoryToken(QuoteRequest));
    mockUser = createMockUser();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Service Initialization', () => {
    it('should be defined', () => {
      expect(service).toBeDefined();
    });

    it('should have repository injected', () => {
      expect(repository).toBeDefined();
    });
  });

  describe('create', () => {
    const validCreateDto: CreateQuoteRequestDto = {
      city: 'Paris',
      experience: 'Supercars & Exotics',
      contactMethod: 'Email',
    };

    it('should create a quote request successfully', async () => {
      // Arrange
      const expectedQuote = createMockQuoteRequest({
        ...validCreateDto,
        user: mockUser,
      });
      
      repository.create.mockReturnValue(expectedQuote);
      repository.save.mockResolvedValue(expectedQuote);

      // Act
      const result = await service.create(validCreateDto, mockUser);

      // Assert
      expect(repository.create).toHaveBeenCalledWith({
        ...validCreateDto,
        user: mockUser,
      });
      expect(repository.save).toHaveBeenCalledWith(expectedQuote);
      expect(result).toEqual(expectedQuote);
      expect(result.id).toBeValidUUID();
      expect(result.createdAt).toBeValidDate();
      expect(result.updatedAt).toBeValidDate();
    });

    it('should create quote with all luxury experience categories', async () => {
      // Test each valid experience category
      for (const experience of TEST_DATA.VALID_EXPERIENCE_CATEGORIES) {
        const dto = { ...validCreateDto, experience };
        const expectedQuote = createMockQuoteRequest({ ...dto, user: mockUser });
        
        repository.create.mockReturnValue(expectedQuote);
        repository.save.mockResolvedValue(expectedQuote);

        const result = await service.create(dto, mockUser);

        expect(result.experience).toBe(experience);
        expect(repository.create).toHaveBeenCalledWith({
          ...dto,
          user: mockUser,
        });
      }
    });

    it('should set default status to pending', async () => {
      // Arrange
      const expectedQuote = createMockQuoteRequest({
        ...validCreateDto,
        user: mockUser,
        status: 'pending',
      });
      
      repository.create.mockReturnValue(expectedQuote);
      repository.save.mockResolvedValue(expectedQuote);

      // Act
      const result = await service.create(validCreateDto, mockUser);

      // Assert
      expect(result.status).toBe('pending');
    });

    it('should handle repository errors gracefully', async () => {
      // Arrange
      const error = new Error('Database connection failed');
      repository.create.mockReturnValue(createMockQuoteRequest());
      repository.save.mockRejectedValue(error);

      // Act & Assert
      await expect(service.create(validCreateDto, mockUser))
        .rejects.toThrow('Database connection failed');
    });

    it('should associate quote with correct user', async () => {
      // Arrange
      const expectedQuote = createMockQuoteRequest({
        ...validCreateDto,
        user: mockUser,
      });
      
      repository.create.mockReturnValue(expectedQuote);
      repository.save.mockResolvedValue(expectedQuote);

      // Act
      const result = await service.create(validCreateDto, mockUser);

      // Assert
      expect(result.user).toEqual(mockUser);
      expect(result.user.id).toBe(mockUser.id);
      expect(result.user.email).toBe(mockUser.email);
    });
  });

  describe('findAllForUser', () => {
    it('should return all quotes for a user', async () => {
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
      
      repository.find.mockResolvedValue(mockQuotes);

      // Act
      const result = await service.findAllForUser(mockUser);

      // Assert
      expect(repository.find).toHaveBeenCalledWith({
        where: { user: { id: mockUser.id } },
        order: { createdAt: 'DESC' },
      });
      expect(result).toEqual(mockQuotes);
      expect(result).toHaveLength(2);
      expect(result[0].user.id).toBe(mockUser.id);
      expect(result[1].user.id).toBe(mockUser.id);
    });

    it('should return empty array when user has no quotes', async () => {
      // Arrange
      repository.find.mockResolvedValue([]);

      // Act
      const result = await service.findAllForUser(mockUser);

      // Assert
      expect(result).toEqual([]);
      expect(result).toHaveLength(0);
    });

    it('should order quotes by creation date descending', async () => {
      // Arrange
      const oldDate = new Date('2023-01-01');
      const newDate = new Date('2023-12-31');
      
      const mockQuotes = [
        createMockQuoteRequest({ createdAt: newDate, user: mockUser }),
        createMockQuoteRequest({ createdAt: oldDate, user: mockUser }),
      ];
      
      repository.find.mockResolvedValue(mockQuotes);

      // Act
      await service.findAllForUser(mockUser);

      // Assert
      expect(repository.find).toHaveBeenCalledWith({
        where: { user: { id: mockUser.id } },
        order: { createdAt: 'DESC' },
      });
    });

    it('should handle repository errors', async () => {
      // Arrange
      const error = new Error('Database query failed');
      repository.find.mockRejectedValue(error);

      // Act & Assert
      await expect(service.findAllForUser(mockUser))
        .rejects.toThrow('Database query failed');
    });

    it('should filter quotes by user ID correctly', async () => {
      // Arrange
      const differentUser = createMockUser({ id: 'different-user-id' });
      repository.find.mockResolvedValue([]);

      // Act
      await service.findAllForUser(differentUser);

      // Assert
      expect(repository.find).toHaveBeenCalledWith({
        where: { user: { id: differentUser.id } },
        order: { createdAt: 'DESC' },
      });
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle null user gracefully', async () => {
      // Act & Assert
      await expect(service.findAllForUser(null as any))
        .rejects.toThrow();
    });

    it('should handle undefined user gracefully', async () => {
      // Act & Assert
      await expect(service.findAllForUser(undefined as any))
        .rejects.toThrow();
    });

    it('should handle repository connection issues', async () => {
      // Arrange
      repository.find.mockRejectedValue(new Error('Connection timeout'));

      // Act & Assert
      await expect(service.findAllForUser(mockUser))
        .rejects.toThrow('Connection timeout');
    });
  });

  describe('Performance Tests', () => {
    it('should handle large number of quotes efficiently', async () => {
      // Arrange
      const largeQuoteArray = Array.from({ length: 1000 }, (_, i) => 
        createMockQuoteRequest({ id: `quote-${i}`, user: mockUser })
      );
      
      repository.find.mockResolvedValue(largeQuoteArray);

      // Act
      const startTime = Date.now();
      const result = await service.findAllForUser(mockUser);
      const endTime = Date.now();

      // Assert
      expect(result).toHaveLength(1000);
      expect(endTime - startTime).toBeLessThan(100); // Should complete within 100ms
    });
  });
});
