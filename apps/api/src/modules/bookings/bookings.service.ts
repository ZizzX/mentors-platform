import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Booking, BookingStatus } from './entities/booking.entity';
import { CreateBookingDto, UpdateBookingStatusDto } from './dto/booking.dto';
import { MentorsService } from '../mentors/mentors.service';

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(Booking)
    private bookingsRepository: Repository<Booking>,
    private mentorsService: MentorsService,
  ) {}

  async create(studentId: string, createBookingDto: CreateBookingDto): Promise<Booking> {
    const mentor = await this.mentorsService.findById(createBookingDto.mentorId);

    const existingBooking = await this.bookingsRepository.findOne({
      where: {
        mentorId: mentor.id,
        date: createBookingDto.date,
        startTime: createBookingDto.startTime,
        status: BookingStatus.CONFIRMED,
      },
    });

    if (existingBooking) {
      throw new BadRequestException('This time slot is already booked');
    }

    const startHour = parseInt(createBookingDto.startTime.split(':')[0]);
    const endHour = parseInt(createBookingDto.endTime.split(':')[0]);
    const durationHours = endHour - startHour;
    const totalAmount = durationHours * Number(mentor.hourlyRate);

    const booking = this.bookingsRepository.create({
      ...createBookingDto,
      studentId,
      totalAmount,
    });

    return this.bookingsRepository.save(booking);
  }

  async findByStudent(studentId: string): Promise<Booking[]> {
    return this.bookingsRepository.find({
      where: { studentId },
      relations: ['mentor', 'mentor.user'],
      order: { date: 'DESC', startTime: 'DESC' },
    });
  }

  async findByMentor(mentorId: string): Promise<Booking[]> {
    return this.bookingsRepository.find({
      where: { mentorId },
      relations: ['student'],
      order: { date: 'DESC', startTime: 'DESC' },
    });
  }

  async findById(id: string): Promise<Booking> {
    const booking = await this.bookingsRepository.findOne({
      where: { id },
      relations: ['mentor', 'mentor.user', 'student'],
    });
    if (!booking) {
      throw new NotFoundException('Booking not found');
    }
    return booking;
  }

  async updateStatus(
    id: string,
    userId: string | null,
    updateBookingStatusDto: UpdateBookingStatusDto,
  ): Promise<Booking> {
    const booking = await this.findById(id);

    if (userId && booking.studentId !== userId && booking.mentor.userId !== userId) {
      throw new BadRequestException('You can only update your own bookings');
    }

    booking.status = updateBookingStatusDto.status;
    return this.bookingsRepository.save(booking);
  }

  async findAllAdmin(
    status?: string,
    mentorId?: string,
    studentId?: string,
  ): Promise<Booking[]> {
    const where: any = {};
    if (status) where.status = status;
    if (mentorId) where.mentorId = mentorId;
    if (studentId) where.studentId = studentId;

    return this.bookingsRepository.find({
      where,
      relations: ['student', 'mentor', 'mentor.user'],
      order: { createdAt: 'DESC' },
    });
  }

  async adminCancel(id: string): Promise<Booking> {
    const booking = await this.findById(id);
    if (booking.status === BookingStatus.COMPLETED) {
      throw new ForbiddenException('Cannot cancel completed booking');
    }
    booking.status = BookingStatus.CANCELLED;
    return this.bookingsRepository.save(booking);
  }

  async adminUpdateStatus(id: string, status: string): Promise<Booking> {
    const booking = await this.findById(id);
    booking.status = status as BookingStatus;
    return this.bookingsRepository.save(booking);
  }
}
