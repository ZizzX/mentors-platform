import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Mentor } from './entities/mentor.entity';
import { Availability } from './entities/availability.entity';
import { CreateMentorDto, UpdateMentorDto, CreateAvailabilityDto } from './dto/mentor.dto';

@Injectable()
export class MentorsService {
  constructor(
    @InjectRepository(Mentor)
    private mentorsRepository: Repository<Mentor>,
    @InjectRepository(Availability)
    private availabilityRepository: Repository<Availability>,
  ) {}

  async create(userId: string, createMentorDto: CreateMentorDto): Promise<Mentor> {
    const mentor = this.mentorsRepository.create({
      ...createMentorDto,
      userId,
    });
    return this.mentorsRepository.save(mentor);
  }

  async findAll(filters?: { subject?: string; minPrice?: number; maxPrice?: number }): Promise<Mentor[]> {
    const query = this.mentorsRepository.createQueryBuilder('mentor');
    
    query.leftJoinAndSelect('mentor.user', 'user');
    query.leftJoinAndSelect('mentor.reviews', 'reviews');

    if (filters?.subject) {
      query.andWhere(':subject = ANY(mentor.subjects)', { subject: filters.subject });
    }

    if (filters?.minPrice) {
      query.andWhere('mentor.hourlyRate >= :minPrice', { minPrice: filters.minPrice });
    }

    if (filters?.maxPrice) {
      query.andWhere('mentor.hourlyRate <= :maxPrice', { maxPrice: filters.maxPrice });
    }

    return query.getMany();
  }

  async findById(id: string): Promise<Mentor> {
    const mentor = await this.mentorsRepository.findOne({
      where: { id },
      relations: ['user', 'availability', 'reviews', 'reviews.student'],
    });
    if (!mentor) {
      throw new NotFoundException('Mentor not found');
    }
    return mentor;
  }

  async findByUserId(userId: string): Promise<Mentor> {
    const mentor = await this.mentorsRepository.findOne({
      where: { userId },
      relations: ['user', 'availability'],
    });
    if (!mentor) {
      throw new NotFoundException('Mentor profile not found');
    }
    return mentor;
  }

  async update(userId: string, updateMentorDto: UpdateMentorDto): Promise<Mentor> {
    const mentor = await this.findByUserId(userId);
    Object.assign(mentor, updateMentorDto);
    return this.mentorsRepository.save(mentor);
  }

  async addAvailability(
    userId: string,
    createAvailabilityDto: CreateAvailabilityDto,
  ): Promise<Availability> {
    const mentor = await this.findByUserId(userId);
    const availability = this.availabilityRepository.create({
      ...createAvailabilityDto,
      mentorId: mentor.id,
    });
    return this.availabilityRepository.save(availability);
  }

  async removeAvailability(userId: string, availabilityId: string): Promise<void> {
    const mentor = await this.findByUserId(userId);
    const availability = await this.availabilityRepository.findOne({
      where: { id: availabilityId, mentorId: mentor.id },
    });
    if (!availability) {
      throw new NotFoundException('Availability slot not found');
    }
    await this.availabilityRepository.remove(availability);
  }

  async getAvailability(mentorId: string): Promise<Availability[]> {
    return this.availabilityRepository.find({
      where: { mentorId },
      order: { dayOfWeek: 'ASC', startTime: 'ASC' },
    });
  }

  async findAllAdmin(search?: string): Promise<Mentor[]> {
    const qb = this.mentorsRepository.createQueryBuilder('mentor')
      .leftJoinAndSelect('mentor.user', 'user');

    if (search) {
      qb.andWhere('(user.firstName ILIKE :search OR user.lastName ILIKE :search)', {
        search: `%${search}%`,
      });
    }

    return qb.getMany();
  }

  async updateById(id: string, updateMentorDto: UpdateMentorDto): Promise<Mentor> {
    const mentor = await this.findById(id);
    Object.assign(mentor, updateMentorDto);
    return this.mentorsRepository.save(mentor);
  }

  async removeById(id: string): Promise<void> {
    const mentor = await this.findById(id);
    await this.mentorsRepository.remove(mentor);
  }
}
