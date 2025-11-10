/**
 * CreateQuoteRequestDto Validation Tests
 * Tests for DTO validation rules and constraints
 */

import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';
import { CreateQuoteRequestDto } from './create-quote-request.dto';
import { TEST_DATA } from '../../../test/test-utils';

describe('CreateQuoteRequestDto', () => {
  describe('Valid Data', () => {
    it('should pass validation with all valid fields', async () => {
      // Arrange
      const validData = {
        city: 'Paris',
        experience: 'Supercars & Exotics',
        contactMethod: 'Email',
      };

      const dto = plainToClass(CreateQuoteRequestDto, validData);

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(0);
    });

    it('should validate all luxury experience categories', async () => {
      for (const experience of TEST_DATA.VALID_EXPERIENCE_CATEGORIES) {
        // Arrange
        const validData = {
          city: 'Paris',
          experience,
          contactMethod: 'Email',
        };

        const dto = plainToClass(CreateQuoteRequestDto, validData);

        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(0);
      }
    });

    it('should validate all contact methods', async () => {
      for (const contactMethod of TEST_DATA.VALID_CONTACT_METHODS) {
        // Arrange
        const validData = {
          city: 'Paris',
          experience: 'Supercars & Exotics',
          contactMethod,
        };

        const dto = plainToClass(CreateQuoteRequestDto, validData);

        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(0);
      }
    });

    it('should validate different city names', async () => {
      const validCities = ['Paris', 'Monaco', 'Nice', 'Barcelona', 'Madrid'];
      
      for (const city of validCities) {
        // Arrange
        const validData = {
          city,
          experience: 'Supercars & Exotics',
          contactMethod: 'Email',
        };

        const dto = plainToClass(CreateQuoteRequestDto, validData);

        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(0);
      }
    });
  });

  describe('City Validation', () => {
    it('should fail when city is empty', async () => {
      // Arrange
      const invalidData = {
        city: '',
        experience: 'Supercars & Exotics',
        contactMethod: 'Email',
      };

      const dto = plainToClass(CreateQuoteRequestDto, invalidData);

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('city');
      expect(errors[0].constraints).toHaveProperty('isNotEmpty');
    });

    it('should fail when city is missing', async () => {
      // Arrange
      const invalidData = {
        experience: 'Supercars & Exotics',
        contactMethod: 'Email',
      };

      const dto = plainToClass(CreateQuoteRequestDto, invalidData);

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('city');
    });

    it('should fail when city is not a string', async () => {
      // Arrange
      const invalidData = {
        city: 123,
        experience: 'Supercars & Exotics',
        contactMethod: 'Email',
      };

      const dto = plainToClass(CreateQuoteRequestDto, invalidData);

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('city');
      expect(errors[0].constraints).toHaveProperty('isString');
    });
  });

  describe('Experience Validation', () => {
    it('should fail with invalid experience category', async () => {
      // Arrange
      const invalidData = {
        city: 'Paris',
        experience: 'Invalid Category',
        contactMethod: 'Email',
      };

      const dto = plainToClass(CreateQuoteRequestDto, invalidData);

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('experience');
      expect(errors[0].constraints).toHaveProperty('isIn');
      expect(errors[0].constraints.isIn).toContain('Experience must be one of the available luxury categories');
    });

    it('should fail when experience is empty', async () => {
      // Arrange
      const invalidData = {
        city: 'Paris',
        experience: '',
        contactMethod: 'Email',
      };

      const dto = plainToClass(CreateQuoteRequestDto, invalidData);

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(2); // isNotEmpty and isIn
      expect(errors.some(e => e.property === 'experience')).toBe(true);
    });

    it('should fail when experience is missing', async () => {
      // Arrange
      const invalidData = {
        city: 'Paris',
        contactMethod: 'Email',
      };

      const dto = plainToClass(CreateQuoteRequestDto, invalidData);

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('experience');
    });

    it('should fail with old experience categories', async () => {
      const oldCategories = ['Beginner', 'Intermediate', 'Advanced', 'Economy', 'Luxury'];
      
      for (const experience of oldCategories) {
        // Arrange
        const invalidData = {
          city: 'Paris',
          experience,
          contactMethod: 'Email',
        };

        const dto = plainToClass(CreateQuoteRequestDto, invalidData);

        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(1);
        expect(errors[0].property).toBe('experience');
        expect(errors[0].constraints).toHaveProperty('isIn');
      }
    });
  });

  describe('Contact Method Validation', () => {
    it('should fail when contactMethod is empty', async () => {
      // Arrange
      const invalidData = {
        city: 'Paris',
        experience: 'Supercars & Exotics',
        contactMethod: '',
      };

      const dto = plainToClass(CreateQuoteRequestDto, invalidData);

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('contactMethod');
      expect(errors[0].constraints).toHaveProperty('isNotEmpty');
    });

    it('should fail when contactMethod is missing', async () => {
      // Arrange
      const invalidData = {
        city: 'Paris',
        experience: 'Supercars & Exotics',
      };

      const dto = plainToClass(CreateQuoteRequestDto, invalidData);

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('contactMethod');
    });

    it('should fail when contactMethod is not a string', async () => {
      // Arrange
      const invalidData = {
        city: 'Paris',
        experience: 'Supercars & Exotics',
        contactMethod: 123,
      };

      const dto = plainToClass(CreateQuoteRequestDto, invalidData);

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('contactMethod');
      expect(errors[0].constraints).toHaveProperty('isString');
    });
  });

  describe('Multiple Field Validation Errors', () => {
    it('should return multiple errors for multiple invalid fields', async () => {
      // Arrange
      const invalidData = {
        city: '',
        experience: 'Invalid Category',
        contactMethod: '',
      };

      const dto = plainToClass(CreateQuoteRequestDto, invalidData);

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(3);
      
      const propertyNames = errors.map(e => e.property);
      expect(propertyNames).toContain('city');
      expect(propertyNames).toContain('experience');
      expect(propertyNames).toContain('contactMethod');
    });

    it('should handle completely empty object', async () => {
      // Arrange
      const invalidData = {};

      const dto = plainToClass(CreateQuoteRequestDto, invalidData);

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(3);
      
      const propertyNames = errors.map(e => e.property);
      expect(propertyNames).toContain('city');
      expect(propertyNames).toContain('experience');
      expect(propertyNames).toContain('contactMethod');
    });
  });

  describe('Edge Cases', () => {
    it('should handle null values', async () => {
      // Arrange
      const invalidData = {
        city: null,
        experience: null,
        contactMethod: null,
      };

      const dto = plainToClass(CreateQuoteRequestDto, invalidData);

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(3);
    });

    it('should handle undefined values', async () => {
      // Arrange
      const invalidData = {
        city: undefined,
        experience: undefined,
        contactMethod: undefined,
      };

      const dto = plainToClass(CreateQuoteRequestDto, invalidData);

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(3);
    });

    it('should handle whitespace-only strings', async () => {
      // Arrange
      const invalidData = {
        city: '   ',
        experience: '\t\n',
        contactMethod: '  \r\n  ',
      };

      const dto = plainToClass(CreateQuoteRequestDto, invalidData);

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should handle very long strings', async () => {
      // Arrange
      const longString = 'a'.repeat(1000);
      const invalidData = {
        city: longString,
        experience: 'Supercars & Exotics',
        contactMethod: 'Email',
      };

      const dto = plainToClass(CreateQuoteRequestDto, invalidData);

      // Act
      const errors = await validate(dto);

      // Assert
      // Should pass validation (no max length constraint currently)
      expect(errors).toHaveLength(0);
    });
  });

  describe('Case Sensitivity', () => {
    it('should be case sensitive for experience categories', async () => {
      // Arrange
      const invalidData = {
        city: 'Paris',
        experience: 'supercars & exotics', // lowercase
        contactMethod: 'Email',
      };

      const dto = plainToClass(CreateQuoteRequestDto, invalidData);

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('experience');
      expect(errors[0].constraints).toHaveProperty('isIn');
    });

    it('should be case sensitive for contact methods', async () => {
      // Arrange
      const invalidData = {
        city: 'Paris',
        experience: 'Supercars & Exotics',
        contactMethod: 'email', // lowercase
      };

      const dto = plainToClass(CreateQuoteRequestDto, invalidData);

      // Act
      const errors = await validate(dto);

      // Assert
      // Note: contactMethod doesn't have @IsIn validation, so this should pass
      expect(errors).toHaveLength(0);
    });
  });
});
