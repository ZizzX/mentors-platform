import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review } from './entities/review.entity';
import { CreateReviewDto } from './dto/review.dto';
import { MentorsService } from '../mentors/mentors.service';
import { BookingsService } from '../bookings/bookings.service';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private reviewsRepository: Repository<Review>,
    private mentorsService: MentorsService,
    private bookingsService: BookingsService,
  ) {}

  async create(studentId: string, createReviewDto: CreateReviewDto): Promise<Review> {
    const booking = await this.bookingsService.findById(createReviewDto.bookingId);

    if (booking.studentId !== studentId) {
      throw new BadRequestException('You can only review your own bookings');
    }

    if (booking.status !== 'completed') {
      throw new BadRequestException('You can only review completed bookings');
    }

    const existingReview = await this.reviewsRepository.findOne({
      where: { studentId, mentorId: booking.mentorId },
    });

    if (existingReview) {
      throw new BadRequestException('You have already reviewed this mentor');
    }

    const review = this.reviewsRepository.create({
      rating: createReviewDto.rating,
      comment: createReviewDto.comment,
      studentId,
      mentorId: booking.mentorId,
    });

    const savedReview = await this.reviewsRepository.save(review);

    await this.updateMentorRating(booking.mentorId);

    return savedReview;
  }

  async findByMentor(mentorId: string): Promise<Review[]> {
    return this.reviewsRepository.find({
      where: { mentorId },
      relations: ['student'],
      order: { createdAt: 'DESC' },
    });
  }

  private async updateMentorRating(mentorId: string): Promise<void> {
    const result = await this.reviewsRepository
      .createQueryBuilder('review')
      .select('AVG(review.rating)', 'average')
      .addSelect('COUNT(review.id)', 'count')
      .where('review.mentorId = :mentorId', { mentorId })
      .getRawOne();

    const mentor = await this.mentorsService.findById(mentorId);
    mentor.averageRating = parseFloat(result.average) || 0;
    mentor.totalSessions = parseInt(result.count) || 0;
    await this.mentorsService.update(mentor.userId, {});
    mentor.averageRating = parseFloat(result.average) || 0;
    mentor.totalSessions = parseInt(result.count) || 0;
    await this.mentorsService['mentorsRepository'].save(mentor);
  }
}
