import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Car } from './car.entity';
import { Country } from '../country/country.entity';
import { CarController } from './car.controller';
import { CarService } from './car.service';

@Module({
  imports: [TypeOrmModule.forFeature([Car, Country])],
  controllers: [CarController],
  providers: [CarService],
})
export class CarModule {}
