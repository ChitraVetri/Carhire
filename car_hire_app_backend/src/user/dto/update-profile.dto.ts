import { IsString, IsOptional, IsIn, IsArray, IsUrl, Matches, MaxLength, MinLength } from 'class-validator';

export class UpdateProfileDto {
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @MaxLength(50, { each: true, message: 'Country name must not exceed 50 characters' })
  destinationCountry?: string[];

  @IsOptional()
  @IsIn(['Any', 'SUV', 'Sedan', 'Hatchback', 'Luxury', 'Sports'], {
    message: 'Car type must be one of: Any, SUV, Sedan, Hatchback, Luxury, Sports'
  })
  carTypePreference?: string;

  @IsOptional()
  @IsString()
  @Matches(/^\+[1-9]\d{1,14}$/, {
    message: 'WhatsApp number must be in international format (e.g., +1234567890)'
  })
  @MaxLength(20, { message: 'WhatsApp number must not exceed 20 characters' })
  whatsappNumber?: string;

  @IsOptional()
  @IsUrl({}, { message: 'Profile picture URL must be a valid URL' })
  @MaxLength(500, { message: 'Profile picture URL must not exceed 500 characters' })
  profilePictureUrl?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @IsIn(['email', 'sms', 'whatsapp'], { 
    each: true,
    message: 'Contact preference must be one of: email, sms, whatsapp'
  })
  contactPreferences?: string[];
}
