import { IsNotEmpty, IsString, IsIn } from 'class-validator';

export class CreateQuoteRequestDto {
  @IsString()
  @IsNotEmpty()
  city: string;

  @IsString()
  @IsNotEmpty()
  @IsIn([
    'Supercars & Exotics',
    'Luxury SUVs (family + prestige)',
    'Executive Sedans & Grand Tourers',
    'Convertibles & Cabriolets'
  ], { message: 'Experience must be one of the available luxury categories' })
  experience: string;

  @IsString()
  @IsNotEmpty()
  contactMethod: string;
}
