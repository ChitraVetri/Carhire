import { IsDateString, IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class CreateBookingDto {
  @IsUUID()
  carId: string;

  @IsString()
  @IsNotEmpty()
  pickupLocation: string;

  @IsString()
  @IsNotEmpty()
  dropoffLocation: string;

  @IsDateString()
  pickupDateTime: string;

  @IsDateString()
  dropoffDateTime: string;

  @IsString()
  @IsNotEmpty()
  country: string;
}
