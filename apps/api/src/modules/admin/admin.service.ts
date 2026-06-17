import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { Mentor } from '../mentors/entities/mentor.entity';
import { Booking } from '../bookings/entities/booking.entity';
import { AdminStatsDto, AdminTrendDto, AdminSubjectDto } from './dto/admin-stats.dto';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User) private usersRepo: Repository<User>,
    @InjectRepository(Mentor) private mentorsRepo: Repository<Mentor>,
    @InjectRepository(Booking) private bookingsRepo: Repository<Booking>,
  ) {}

  async getDashboardStats(): Promise<AdminStatsDto> {
    const totalUsers = await this.usersRepo.count();
    const totalMentors = await this.mentorsRepo.count();
    const totalBookings = await this.bookingsRepo.count();
    
    const revenueResult = await this.bookingsRepo
      .createQueryBuilder('booking')
      .select('SUM(booking.totalAmount)', 'total')
      .where('booking.status = :status', { status: 'completed' })
      .getRawOne();
    
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const recentBookings = await this.bookingsRepo
      .createQueryBuilder('booking')
      .where('booking.createdAt >= :date', { date: oneWeekAgo })
      .getCount();

    return {
      totalUsers,
      totalMentors,
      totalBookings,
      totalRevenue: parseFloat(revenueResult?.total || '0'),
      recentBookings,
    };
  }

  async getTrends(): Promise<AdminTrendDto[]> {
    const trends = await this.bookingsRepo
      .createQueryBuilder('booking')
      .select("TO_CHAR(booking.createdAt, 'YYYY-MM')", 'month')
      .addSelect('COUNT(*)', 'bookings')
      .addSelect('SUM(booking.totalAmount)', 'revenue')
      .groupBy("TO_CHAR(booking.createdAt, 'YYYY-MM')")
      .orderBy('month', 'DESC')
      .limit(12)
      .getRawMany();

    return trends.map((t) => ({
      month: t.month,
      bookings: parseInt(t.bookings),
      revenue: parseFloat(t.revenue || '0'),
    }));
  }

  async getPopularSubjects(): Promise<AdminSubjectDto[]> {
    const mentors = await this.mentorsRepo.find();
    const subjectCounts = new Map<string, number>();
    
    mentors.forEach((mentor) => {
      mentor.subjects.forEach((subject) => {
        subjectCounts.set(subject, (subjectCounts.get(subject) || 0) + 1);
      });
    });

    return Array.from(subjectCounts.entries())
      .map(([subject, count]) => ({ subject, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }
}
