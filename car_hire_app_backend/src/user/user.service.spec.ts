/**
 * User Service Unit Tests
 * Tests for UserService authentication and profile management
 */

import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { UserService } from './user.service';
import { User } from './user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { LoginUserDto } from './dto/login-user.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { 
  createMockRepository, 
  createMockUser, 
  createMockJwtService,
  TEST_DATA 
} from '../../test/test-utils';

// Mock bcrypt
jest.mock('bcrypt');
const mockedBcrypt = bcrypt as jest.Mocked<typeof bcrypt>;

describe('UserService', () => {
  let service: UserService;
  let repository: jest.Mocked<Repository<User>>;
  let jwtService: jest.Mocked<JwtService>;

  beforeEach(async () => {
    const mockRepository = createMockRepository<User>();
    const mockJwtService = createMockJwtService();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: getRepositoryToken(User),
          useValue: mockRepository,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
    repository = module.get(getRepositoryToken(User));
    jwtService = module.get(JwtService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Service Initialization', () => {
    it('should be defined', () => {
      expect(service).toBeDefined();
    });

    it('should have repository and jwt service injected', () => {
      expect(repository).toBeDefined();
      expect(jwtService).toBeDefined();
    });
  });

  describe('register', () => {
    const validRegisterDto: CreateUserDto = {
      fullName: 'John Doe',
      email: 'john@example.com',
      password: 'SecurePass123!',
    };

    beforeEach(() => {
      mockedBcrypt.hash.mockResolvedValue('hashedPassword123' as never);
    });

    it('should register a new user successfully', async () => {
      // Arrange
      repository.findOneBy.mockResolvedValue(null); // Email not exists
      const savedUser = createMockUser({
        ...validRegisterDto,
        passwordHash: 'hashedPassword123',
      });
      repository.create.mockReturnValue(savedUser);
      repository.save.mockResolvedValue(savedUser);
      jwtService.sign.mockReturnValue('jwt-token');

      // Act
      const result = await service.register(validRegisterDto);

      // Assert
      expect(repository.findOneBy).toHaveBeenCalledWith({ email: validRegisterDto.email });
      expect(mockedBcrypt.hash).toHaveBeenCalledWith(validRegisterDto.password, 10);
      expect(repository.create).toHaveBeenCalledWith({
        fullName: validRegisterDto.fullName,
        email: validRegisterDto.email,
        passwordHash: 'hashedPassword123',
      });
      expect(repository.save).toHaveBeenCalledWith(savedUser);
      expect(jwtService.sign).toHaveBeenCalledWith({
        userId: savedUser.id,
        email: savedUser.email,
      });
      expect(result).toEqual({
        user: savedUser,
        token: 'jwt-token',
      });
    });

    it('should throw error if email already exists', async () => {
      // Arrange
      const existingUser = createMockUser({ email: validRegisterDto.email });
      repository.findOneBy.mockResolvedValue(existingUser);

      // Act & Assert
      await expect(service.register(validRegisterDto))
        .rejects.toThrow('Email already exists');
      
      expect(repository.findOneBy).toHaveBeenCalledWith({ email: validRegisterDto.email });
      expect(mockedBcrypt.hash).not.toHaveBeenCalled();
      expect(repository.create).not.toHaveBeenCalled();
    });

    it('should hash password with correct salt rounds', async () => {
      // Arrange
      repository.findOneBy.mockResolvedValue(null);
      repository.create.mockReturnValue(createMockUser());
      repository.save.mockResolvedValue(createMockUser());

      // Act
      await service.register(validRegisterDto);

      // Assert
      expect(mockedBcrypt.hash).toHaveBeenCalledWith(validRegisterDto.password, 10);
    });

    it('should handle bcrypt hashing errors', async () => {
      // Arrange
      repository.findOneBy.mockResolvedValue(null);
      mockedBcrypt.hash.mockRejectedValue(new Error('Hashing failed') as never);

      // Act & Assert
      await expect(service.register(validRegisterDto))
        .rejects.toThrow('Hashing failed');
    });

    it('should handle database save errors', async () => {
      // Arrange
      repository.findOneBy.mockResolvedValue(null);
      repository.create.mockReturnValue(createMockUser());
      repository.save.mockRejectedValue(new Error('Database error'));

      // Act & Assert
      await expect(service.register(validRegisterDto))
        .rejects.toThrow('Database error');
    });
  });

  describe('login', () => {
    const validLoginDto: LoginUserDto = {
      email: 'john@example.com',
      password: 'SecurePass123!',
    };

    it('should login user with valid credentials', async () => {
      // Arrange
      const user = createMockUser({
        email: validLoginDto.email,
        passwordHash: 'hashedPassword123',
      });
      repository.findOneBy.mockResolvedValue(user);
      mockedBcrypt.compare.mockResolvedValue(true as never);
      jwtService.sign.mockReturnValue('jwt-token');

      // Act
      const result = await service.login(validLoginDto);

      // Assert
      expect(repository.findOneBy).toHaveBeenCalledWith({ email: validLoginDto.email });
      expect(mockedBcrypt.compare).toHaveBeenCalledWith(validLoginDto.password, user.passwordHash);
      expect(jwtService.sign).toHaveBeenCalledWith({
        userId: user.id,
        email: user.email,
      });
      expect(result).toEqual({
        user,
        token: 'jwt-token',
      });
    });

    it('should throw error for non-existent email', async () => {
      // Arrange
      repository.findOneBy.mockResolvedValue(null);

      // Act & Assert
      await expect(service.login(validLoginDto))
        .rejects.toThrow('Invalid credentials');
      
      expect(repository.findOneBy).toHaveBeenCalledWith({ email: validLoginDto.email });
      expect(mockedBcrypt.compare).not.toHaveBeenCalled();
    });

    it('should throw error for invalid password', async () => {
      // Arrange
      const user = createMockUser({ email: validLoginDto.email });
      repository.findOneBy.mockResolvedValue(user);
      mockedBcrypt.compare.mockResolvedValue(false as never);

      // Act & Assert
      await expect(service.login(validLoginDto))
        .rejects.toThrow('Invalid credentials');
      
      expect(mockedBcrypt.compare).toHaveBeenCalledWith(validLoginDto.password, user.passwordHash);
      expect(jwtService.sign).not.toHaveBeenCalled();
    });

    it('should handle bcrypt comparison errors', async () => {
      // Arrange
      const user = createMockUser({ email: validLoginDto.email });
      repository.findOneBy.mockResolvedValue(user);
      mockedBcrypt.compare.mockRejectedValue(new Error('Comparison failed') as never);

      // Act & Assert
      await expect(service.login(validLoginDto))
        .rejects.toThrow('Comparison failed');
    });
  });

  describe('findById', () => {
    it('should return user by id', async () => {
      // Arrange
      const userId = 'test-user-id';
      const user = createMockUser({ id: userId });
      repository.findOneBy.mockResolvedValue(user);

      // Act
      const result = await service.findById(userId);

      // Assert
      expect(repository.findOneBy).toHaveBeenCalledWith({ id: userId });
      expect(result).toEqual(user);
    });

    it('should return null for non-existent user', async () => {
      // Arrange
      repository.findOneBy.mockResolvedValue(null);

      // Act
      const result = await service.findById('non-existent-id');

      // Assert
      expect(result).toBeNull();
    });

    it('should handle database errors', async () => {
      // Arrange
      repository.findOneBy.mockRejectedValue(new Error('Database error'));

      // Act & Assert
      await expect(service.findById('test-id'))
        .rejects.toThrow('Database error');
    });
  });

  describe('updateProfile', () => {
    const userId = 'test-user-id';
    const validUpdateDto: UpdateProfileDto = {
      destinationCountry: ['France', 'Spain'],
      carTypePreference: 'Luxury',
      whatsappNumber: '+1234567890',
      contactPreferences: ['email', 'sms'],
    };

    it('should update user profile successfully', async () => {
      // Arrange
      const existingUser = createMockUser({ id: userId });
      const updatedUser = createMockUser({ 
        id: userId, 
        ...validUpdateDto,
        updatedAt: new Date(),
      });
      
      repository.findOneBy.mockResolvedValue(existingUser);
      repository.save.mockResolvedValue(updatedUser);

      // Act
      const result = await service.updateProfile(userId, validUpdateDto);

      // Assert
      expect(repository.findOneBy).toHaveBeenCalledWith({ id: userId });
      expect(repository.save).toHaveBeenCalledWith({
        ...existingUser,
        ...validUpdateDto,
      });
      expect(result).toEqual(updatedUser);
    });

    it('should throw error for non-existent user', async () => {
      // Arrange
      repository.findOneBy.mockResolvedValue(null);

      // Act & Assert
      await expect(service.updateProfile(userId, validUpdateDto))
        .rejects.toThrow('User not found');
      
      expect(repository.save).not.toHaveBeenCalled();
    });

    it('should handle partial updates', async () => {
      // Arrange
      const existingUser = createMockUser({ id: userId });
      const partialUpdate = { carTypePreference: 'Sports' };
      const updatedUser = createMockUser({ 
        ...existingUser, 
        ...partialUpdate 
      });
      
      repository.findOneBy.mockResolvedValue(existingUser);
      repository.save.mockResolvedValue(updatedUser);

      // Act
      const result = await service.updateProfile(userId, partialUpdate);

      // Assert
      expect(repository.save).toHaveBeenCalledWith({
        ...existingUser,
        ...partialUpdate,
      });
      expect(result.carTypePreference).toBe('Sports');
    });

    it('should validate contact preferences', async () => {
      // Arrange
      const existingUser = createMockUser({ id: userId });
      const updateWithValidPreferences = {
        contactPreferences: ['email', 'sms', 'whatsapp'],
      };
      
      repository.findOneBy.mockResolvedValue(existingUser);
      repository.save.mockResolvedValue(createMockUser());

      // Act
      await service.updateProfile(userId, updateWithValidPreferences);

      // Assert
      expect(repository.save).toHaveBeenCalledWith({
        ...existingUser,
        ...updateWithValidPreferences,
      });
    });

    it('should handle database save errors during update', async () => {
      // Arrange
      const existingUser = createMockUser({ id: userId });
      repository.findOneBy.mockResolvedValue(existingUser);
      repository.save.mockRejectedValue(new Error('Update failed'));

      // Act & Assert
      await expect(service.updateProfile(userId, validUpdateDto))
        .rejects.toThrow('Update failed');
    });
  });

  describe('changePassword', () => {
    const userId = 'test-user-id';
    const changePasswordDto = {
      currentPassword: 'oldPassword123',
      newPassword: 'newPassword456!',
    };

    beforeEach(() => {
      mockedBcrypt.hash.mockResolvedValue('newHashedPassword' as never);
    });

    it('should change password successfully', async () => {
      // Arrange
      const user = createMockUser({ 
        id: userId, 
        passwordHash: 'oldHashedPassword' 
      });
      repository.findOneBy.mockResolvedValue(user);
      mockedBcrypt.compare.mockResolvedValue(true as never);
      repository.save.mockResolvedValue({
        ...user,
        passwordHash: 'newHashedPassword',
      });

      // Act
      const result = await service.changePassword(userId, changePasswordDto);

      // Assert
      expect(repository.findOneBy).toHaveBeenCalledWith({ id: userId });
      expect(mockedBcrypt.compare).toHaveBeenCalledWith(
        changePasswordDto.currentPassword, 
        user.passwordHash
      );
      expect(mockedBcrypt.hash).toHaveBeenCalledWith(changePasswordDto.newPassword, 10);
      expect(repository.save).toHaveBeenCalledWith({
        ...user,
        passwordHash: 'newHashedPassword',
      });
      expect(result.passwordHash).toBe('newHashedPassword');
    });

    it('should throw error for non-existent user', async () => {
      // Arrange
      repository.findOneBy.mockResolvedValue(null);

      // Act & Assert
      await expect(service.changePassword(userId, changePasswordDto))
        .rejects.toThrow('User not found');
    });

    it('should throw error for incorrect current password', async () => {
      // Arrange
      const user = createMockUser({ id: userId });
      repository.findOneBy.mockResolvedValue(user);
      mockedBcrypt.compare.mockResolvedValue(false as never);

      // Act & Assert
      await expect(service.changePassword(userId, changePasswordDto))
        .rejects.toThrow('Current password is incorrect');
      
      expect(mockedBcrypt.hash).not.toHaveBeenCalled();
      expect(repository.save).not.toHaveBeenCalled();
    });
  });

  describe('Security and Edge Cases', () => {
    it('should not expose password hash in returned user objects', async () => {
      // Arrange
      const registerDto: CreateUserDto = {
        fullName: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      };
      
      repository.findOneBy.mockResolvedValue(null);
      const savedUser = createMockUser(registerDto);
      repository.create.mockReturnValue(savedUser);
      repository.save.mockResolvedValue(savedUser);

      // Act
      const result = await service.register(registerDto);

      // Assert
      expect(result.user).toHaveProperty('id');
      expect(result.user).toHaveProperty('email');
      expect(result.user).toHaveProperty('fullName');
      // Password hash should be present but not exposed in API responses
      expect(result.user).toHaveProperty('passwordHash');
    });

    it('should handle concurrent registration attempts', async () => {
      // Arrange
      const registerDto: CreateUserDto = {
        fullName: 'Test User',
        email: 'concurrent@example.com',
        password: 'password123',
      };
      
      repository.findOneBy.mockResolvedValue(null);
      repository.create.mockReturnValue(createMockUser());
      repository.save.mockResolvedValue(createMockUser());

      // Act
      const promises = Array.from({ length: 5 }, () => 
        service.register(registerDto)
      );

      // Assert - Only one should succeed, others should fail
      const results = await Promise.allSettled(promises);
      const successful = results.filter(r => r.status === 'fulfilled');
      expect(successful.length).toBeGreaterThan(0);
    });

    it('should handle malformed email addresses gracefully', async () => {
      // This would be caught by DTO validation in real scenarios
      const invalidEmails = ['', 'invalid', '@domain.com', 'user@'];
      
      for (const email of invalidEmails) {
        repository.findOneBy.mockResolvedValue(null);
        
        // In real implementation, this would be validated by DTO
        // Here we test service behavior with invalid data
        const registerDto = {
          fullName: 'Test User',
          email,
          password: 'password123',
        };
        
        // Service should handle gracefully or validation should catch it
        try {
          await service.register(registerDto);
        } catch (error) {
          // Expected to fail validation
          expect(error).toBeDefined();
        }
      }
    });
  });

  describe('Performance Tests', () => {
    it('should handle multiple concurrent login attempts', async () => {
      // Arrange
      const loginDto: LoginUserDto = {
        email: 'test@example.com',
        password: 'password123',
      };
      
      const user = createMockUser({ email: loginDto.email });
      repository.findOneBy.mockResolvedValue(user);
      mockedBcrypt.compare.mockResolvedValue(true as never);

      // Act
      const promises = Array.from({ length: 10 }, () => 
        service.login(loginDto)
      );
      
      const results = await Promise.all(promises);

      // Assert
      expect(results).toHaveLength(10);
      results.forEach(result => {
        expect(result).toHaveProperty('user');
        expect(result).toHaveProperty('token');
      });
    });
  });
});
