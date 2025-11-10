import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, Not } from 'typeorm';
import { Car } from './car.entity';
import { SearchCarsDto } from './dto/search-cars.dto';
import { Country } from '../country/country.entity';

@Injectable()
export class CarService implements OnModuleInit {
  constructor(
    @InjectRepository(Car)
    private readonly carRepository: Repository<Car>,
    @InjectRepository(Country)
    private readonly countryRepository: Repository<Country>,
  ) {}

  async findAll(): Promise<Car[]> {
    return this.carRepository.createQueryBuilder('car')
      .where('car.isAvailable = :isAvailable', { isAvailable: true })
      .leftJoinAndSelect('car.country', 'country')
      .getMany();
  }

  async search(searchCarsDto: SearchCarsDto): Promise<Car[]> {
    const { pickupDateTime, dropoffDateTime, country } = searchCarsDto;

    const pickup = new Date(pickupDateTime);
    const dropoff = new Date(dropoffDateTime);

    // Base query to find available cars in the specified country
    const queryBuilder = this.carRepository.createQueryBuilder('car')
      .leftJoinAndSelect('car.country', 'country')
      .where('car.isAvailable = :isAvailable', { isAvailable: true });

    if (country) {
      queryBuilder.andWhere('country.name = :countryName', { countryName: country });
    }

    // Subquery to find cars that have overlapping bookings
    const unavailableCarIds = await this.carRepository.createQueryBuilder('car')
      .select('car.id')
      .innerJoin('car.bookings', 'booking')
      .where('booking.pickupDateTime < :dropoff AND booking.dropoffDateTime > :pickup', {
        pickup,
        dropoff,
      })
      .getRawMany();

    const unavailableIds = unavailableCarIds.map(result => result.car_id);

    if (unavailableIds.length > 0) {
      queryBuilder.andWhere('car.id NOT IN (:...unavailableIds)', { unavailableIds });
    }

    return queryBuilder.getMany();
  }

  async onModuleInit() {
    const count = await this.carRepository.count();
    if (count === 0) {
      await this.seedCars();
    }
  }

  private async seedCars() {
    const france = await this.countryRepository.findOne({ where: { name: 'France' } });
    if (!france) {
      console.error('France not found, cannot seed cars.');
      return;
    }

    const carsToSeed = [
      {
        make: 'Tesla',
        model: 'Model 3',
        year: 2023,
        imageUrl: 'https://digitalassets.tesla.com/tesla-contents/image/upload/f_auto,q_auto/Mega-Menu-Vehicles-Model-3.png',
        isAvailable: true,
        experience: 'Luxury',
        country: france,
      },
      {
        make: 'Ford',
        model: 'Mustang Mach-E',
        year: 2023,
        imageUrl: 'https://www.ford.co.uk/content/dam/guxeu/rhd/central/cars/2021-mustang-mach-e/launch/gallery/exterior/Ford-Mustang_Mach-E-GT-AWD-ER-Star_White-01-21x9-2160x925.jpg.renditions.original.png',
        isAvailable: true,
        experience: 'Sports',
        country: france,
      },
      {
        make: 'Porsche',
        model: 'Taycan',
        year: 2024,
        imageUrl: 'https://files.porsche.com/filestore/image/multimedia/none/9j1-taycan-gts-sport-turismo-mode-main-01/normal/24995f2d-969a-11ec-80ef-005056bbdc38/porsche-normal.jpg',
        isAvailable: true,
        experience: 'Sports',
        country: france,
      },
    ];

    for (const carData of carsToSeed) {
      const car = this.carRepository.create(carData);
      await this.carRepository.save(car);
    }
  }
}
