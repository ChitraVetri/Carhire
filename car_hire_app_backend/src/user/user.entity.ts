import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { Booking } from '../booking/booking.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  fullName: string;

  @Column({ unique: true })
  email: string;

  @Column()
  passwordHash: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => Booking, booking => booking.user)
  bookings: Booking[];

  @Column({ type: 'simple-array', nullable: true })
  destinationCountry?: string[];


  @Column({ nullable: true })
  carTypePreference?: string;

  @Column({ nullable: true })
  whatsappNumber?: string;

  @Column({ nullable: true })
  profilePictureUrl?: string;

  @Column({ type: 'simple-array', nullable: true })
  contactPreferences?: string[];
}
