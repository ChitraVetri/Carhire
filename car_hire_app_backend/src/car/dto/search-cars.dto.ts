import { IsDateString, IsOptional, IsString } from 'class-validator';

export class SearchCarsDto {
  @IsDateString()
  pickupDateTime: string;

  @IsDateString()
  dropoffDateTime: string;

  @IsString()
  @IsOptional()
  country?: string;
}
