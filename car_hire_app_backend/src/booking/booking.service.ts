import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Booking } from './booking.entity';
import { CreateBookingDto } from './dto/create-booking.dto';
import { User } from '../user/user.entity';
import { Car } from '../car/car.entity';

@Injectable()
export class BookingService {
  constructor(
    @InjectRepository(Booking)
    private readonly bookingRepository: Repository<Booking>,
    @InjectRepository(Car)
    private readonly carRepository: Repository<Car>,
  ) {}

  async create(createBookingDto: CreateBookingDto, user: User): Promise<Booking> {
    const { carId, pickupDateTime, dropoffDateTime } = createBookingDto;

    const car = await this.carRepository.findOne({ where: { id: carId } });
    if (!car) {
      throw new HttpException('Car not found', HttpStatus.NOT_FOUND);
    }

    // Check for booking conflicts
    const pickup = new Date(pickupDateTime);
    const dropoff = new Date(dropoffDateTime);

    const existingBooking = await this.bookingRepository.createQueryBuilder('booking')
      .where('booking.carId = :carId', { carId })
      .andWhere('booking.pickupDateTime < :dropoff AND booking.dropoffDateTime > :pickup', {
        pickup,
        dropoff,
      })
      .getOne();

    if (existingBooking) {
      throw new HttpException('Car is already booked for the selected time frame', HttpStatus.CONFLICT);
    }

    const newBooking = this.bookingRepository.create({
      ...createBookingDto,
      user,
      car,
    });

    return this.bookingRepository.save(newBooking);
  }
}
