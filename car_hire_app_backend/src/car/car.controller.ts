import { Controller, Get, Post, Body, UseGuards, ValidationPipe } from '@nestjs/common';
import { SearchCarsDto } from './dto/search-cars.dto';
import { CarService } from './car.service';
import { JwtAuthGuard } from '../user/jwt-auth.guard';

@Controller('cars')
export class CarController {
  constructor(private readonly carService: CarService) {}

  @UseGuards(JwtAuthGuard) // Protect this route
  @Get()
  findAll() {
    return this.carService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Post('search')
  search(@Body(new ValidationPipe()) searchCarsDto: SearchCarsDto) {
    return this.carService.search(searchCarsDto);
  }
}
