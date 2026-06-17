# Admin Panel Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use compose:subagent (recommended) or compose:execute to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build admin panel with user/mentor/booking management and dashboard statistics

**Architecture:** Hybrid approach — admin module for dashboard stats + role guard on existing controllers

**Tech Stack:** NestJS, TypeORM, Next.js, Mantine UI, SWR

---

## File Structure

### Backend
```
apps/api/src/modules/admin/
├── admin.module.ts
├── admin.controller.ts
├── admin.service.ts
├── dto/
│   └── admin-stats.dto.ts
└── guards/
    └── roles.guard.ts

apps/api/src/modules/users/
├── users.controller.ts (MODIFY: add admin endpoints)
└── dto/
    └── update-user.dto.ts (MODIFY: add role field)

apps/api/src/modules/mentors/
├── mentors.controller.ts (MODIFY: add admin endpoints)
└── mentors.service.ts (MODIFY: add admin methods)

apps/api/src/modules/bookings/
├── bookings.controller.ts (MODIFY: add admin endpoints)
└── bookings.service.ts (MODIFY: add admin methods)
```

### Frontend
```
apps/web/src/features/admin/
├── api/
│   └── admin-api.ts
├── model/
│   └── types.ts
├── ui/
│   ├── layout/
│   │   └── admin-layout.tsx
│   ├── dashboard/
│   │   └── page.tsx
│   ├── users/
│   │   ├── page.tsx
│   │   └── [id]/
│   │       └── page.tsx
│   ├── mentors/
│   │   ├── page.tsx
│   │   └── [id]/
│   │       └── page.tsx
│   └── bookings/
│       └── page.tsx
└── index.ts

apps/web/src/app/admin/
├── layout.tsx
├── page.tsx
├── users/
│   ├── page.tsx
│   └── [id]/
│       └── page.tsx
├── mentors/
│   ├── page.tsx
│   └── [id]/
│       └── page.tsx
└── bookings/
    └── page.tsx
```

---

## Task 1: Backend — Roles Guard and Decorator

**Covers:** [S3]

**Files:**
- Create: `apps/api/src/modules/admin/guards/roles.guard.ts`
- Create: `apps/api/src/common/decorators/roles.decorator.ts`

- [ ] **Step 1: Create Roles decorator**

```typescript
// apps/api/src/common/decorators/roles.decorator.ts
import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);
```

- [ ] **Step 2: Create RolesGuard**

```typescript
// apps/api/src/modules/admin/guards/roles.guard.ts
import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../../../common/decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles) {
      return true;
    }
    const { user } = context.switchToHttp().getRequest();
    return requiredRoles.some((role) => user.role === role);
  }
}
```

- [ ] **Step 3: Test guard logic**

```typescript
// apps/api/src/modules/admin/guards/roles.guard.spec.ts
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard';
import { ExecutionContext } from '@nestjs/common';

describe('RolesGuard', () => {
  let guard: RolesGuard;
  let reflector: Reflector;

  beforeEach(() => {
    reflector = new Reflector();
    guard = new RolesGuard(reflector);
  });

  it('should allow access when no roles required', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(undefined);
    const context = {
      switchToHttp: () => ({
        getRequest: () => ({ user: { role: 'student' } }),
      }),
    } as ExecutionContext;

    expect(guard.canActivate(context)).toBe(true);
  });

  it('should allow access when user has required role', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(['admin']);
    const context = {
      switchToHttp: () => ({
        getRequest: () => ({ user: { role: 'admin' } }),
      }),
    } as ExecutionContext;

    expect(guard.canActivate(context)).toBe(true);
  });

  it('should deny access when user lacks required role', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(['admin']);
    const context = {
      switchToHttp: () => ({
        getRequest: () => ({ user: { role: 'student' } }),
      }),
    } as ExecutionContext;

    expect(guard.canActivate(context)).toBe(false);
  });
});
```

- [ ] **Step 4: Run tests**

Run: `cd apps/api && npm test -- --testPathPattern=roles.guard`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/api/src/common/decorators/roles.decorator.ts apps/api/src/modules/admin/guards/roles.guard.ts apps/api/src/modules/admin/guards/roles.guard.spec.ts
git commit -m "feat(api): add Roles decorator and RolesGuard for admin access control"
```

---

## Task 2: Backend — Admin Module (Dashboard Stats)

**Covers:** [S3]

**Files:**
- Create: `apps/api/src/modules/admin/admin.module.ts`
- Create: `apps/api/src/modules/admin/admin.controller.ts`
- Create: `apps/api/src/modules/admin/admin.service.ts`
- Create: `apps/api/src/modules/admin/dto/admin-stats.dto.ts`
- Modify: `apps/api/src/app.module.ts`

- [ ] **Step 1: Create AdminStatsDto**

```typescript
// apps/api/src/modules/admin/dto/admin-stats.dto.ts
export class AdminStatsDto {
  totalUsers: number;
  totalMentors: number;
  totalBookings: number;
  totalRevenue: number;
  recentBookings: number;
}

export class AdminTrendDto {
  month: string;
  bookings: number;
  revenue: number;
}

export class AdminSubjectDto {
  subject: string;
  count: number;
}
```

- [ ] **Step 2: Create AdminService**

```typescript
// apps/api/src/modules/admin/admin.service.ts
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
```

- [ ] **Step 3: Create AdminController**

```typescript
// apps/api/src/modules/admin/admin.controller.ts
import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from './guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { AdminService } from './admin.service';

@ApiTags('admin')
@Controller('admin')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('admin')
@ApiBearerAuth()
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Get admin dashboard statistics' })
  async getDashboard() {
    return this.adminService.getDashboardStats();
  }

  @Get('stats/trends')
  @ApiOperation({ summary: 'Get booking trends by month' })
  async getTrends() {
    return this.adminService.getTrends();
  }

  @Get('stats/popular-subjects')
  @ApiOperation({ summary: 'Get popular subjects' })
  async getPopularSubjects() {
    return this.adminService.getPopularSubjects();
  }
}
```

- [ ] **Step 4: Create AdminModule**

```typescript
// apps/api/src/modules/admin/admin.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { User } from '../users/entities/user.entity';
import { Mentor } from '../mentors/entities/mentor.entity';
import { Booking } from '../bookings/entities/booking.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, Mentor, Booking])],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
```

- [ ] **Step 5: Register AdminModule in AppModule**

```typescript
// apps/api/src/app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { MentorsModule } from './modules/mentors/mentors.module';
import { BookingsModule } from './modules/bookings/bookings.module';
import { ReviewsModule } from './modules/reviews/reviews.module';
import { StripeModule } from './modules/stripe/stripe.module';
import { AdminModule } from './modules/admin/admin.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5433,
      username: 'postgres',
      password: 'postgres',
      database: 'mentors_platform',
      autoLoadEntities: true,
      synchronize: true,
    }),
    AuthModule,
    UsersModule,
    MentorsModule,
    BookingsModule,
    ReviewsModule,
    StripeModule,
    AdminModule,
  ],
})
export class AppModule {}
```

- [ ] **Step 6: Test admin endpoints**

Run: `cd apps/api && npm run start:dev`
Test: `curl -H "Authorization: Bearer <admin_token>" http://localhost:3001/api/admin/dashboard`
Expected: JSON with stats

- [ ] **Step 7: Commit**

```bash
git add apps/api/src/modules/admin/ apps/api/src/app.module.ts
git commit -m "feat(api): add admin module with dashboard statistics endpoints"
```

---

## Task 3: Backend — Extend Users Controller (Admin CRUD)

**Covers:** [S3]

**Files:**
- Modify: `apps/api/src/modules/users/users.controller.ts`
- Modify: `apps/api/src/modules/users/dto/update-user.dto.ts`

- [ ] **Step 1: Update UpdateUserDto to allow role changes**

```typescript
// apps/api/src/modules/users/dto/update-user.dto.ts
import { IsString, IsOptional, IsEmail, IsEnum } from 'class-validator';
import { UserRole } from '../entities/user.entity';

export class UpdateUserDto {
  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  firstName?: string;

  @IsOptional()
  @IsString()
  lastName?: string;

  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;
}
```

- [ ] **Step 2: Add admin endpoints to UsersController**

```typescript
// apps/api/src/modules/users/users.controller.ts
import {
  Controller,
  Get,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  Query,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { RolesGuard } from '../admin/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user profile' })
  async getProfile(@Request() req) {
    const user = await this.usersService.findById(req.user.id);
    if (!user) {
      return null;
    }
    const { password, ...result } = user;
    return result;
  }

  @Put('me')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update current user profile' })
  async updateProfile(@Request() req, @Body() updateUserDto: UpdateUserDto) {
    const user = await this.usersService.update(req.user.id, updateUserDto);
    const { password, ...result } = user;
    return result;
  }

  @Delete('me')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete current user' })
  async deleteProfile(@Request() req) {
    await this.usersService.remove(req.user.id);
    return { message: 'User deleted successfully' };
  }

  // Admin endpoints
  @Get()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all users (admin)' })
  @ApiQuery({ name: 'role', required: false, enum: ['student', 'mentor', 'admin'] })
  @ApiQuery({ name: 'search', required: false, type: String })
  async findAll(@Query('role') role?: string, @Query('search') search?: string) {
    return this.usersService.findAllAdmin(role, search);
  }

  @Get(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get user by ID (admin)' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.findByIdAdmin(id);
  }

  @Put(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update user (admin)' })
  async update(@Param('id', ParseUUIDPipe) id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.usersService.update(id, updateUserDto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete user (admin)' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.usersService.remove(id);
    return { message: 'User deleted successfully' };
  }
}
```

- [ ] **Step 3: Add admin methods to UsersService**

```typescript
// apps/api/src/modules/users/users.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async create(userData: Partial<User>): Promise<User> {
    const user = this.usersRepository.create(userData);
    return this.usersRepository.save(user);
  }

  async findAll(): Promise<User[]> {
    return this.usersRepository.find();
  }

  async findById(id: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { id } });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { email } });
  }

  async update(id: string, userData: Partial<User>): Promise<User> {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    Object.assign(user, userData);
    return this.usersRepository.save(user);
  }

  async remove(id: string): Promise<void> {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    await this.usersRepository.remove(user);
  }

  // Admin methods
  async findAllAdmin(role?: string, search?: string): Promise<User[]> {
    const where: any = {};
    if (role) {
      where.role = role;
    }
    if (search) {
      where.firstName = ILike(`%${search}%`);
    }
    return this.usersRepository.find({ where, order: { createdAt: 'DESC' } });
  }

  async findByIdAdmin(id: string): Promise<User> {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }
}
```

- [ ] **Step 4: Test admin endpoints**

Run: `curl -H "Authorization: Bearer <admin_token>" http://localhost:3001/api/users?role=student`
Expected: JSON array of students

- [ ] **Step 5: Commit**

```bash
git add apps/api/src/modules/users/
git commit -m "feat(api): add admin CRUD endpoints for users management"
```

---

## Task 4: Backend — Extend Mentors Controller (Admin CRUD)

**Covers:** [S3]

**Files:**
- Modify: `apps/api/src/modules/mentors/mentors.controller.ts`
- Modify: `apps/api/src/modules/mentors/mentors.service.ts`

- [ ] **Step 1: Add admin endpoints to MentorsController**

```typescript
// apps/api/src/modules/mentors/mentors.controller.ts
import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  Query,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { MentorsService } from './mentors.service';
import { CreateMentorDto, UpdateMentorDto } from './dto/mentor.dto';
import { RolesGuard } from '../admin/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('mentors')
@Controller('mentors')
export class MentorsController {
  constructor(private readonly mentorsService: MentorsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all mentors' })
  @ApiQuery({ name: 'subject', required: false, type: String })
  @ApiQuery({ name: 'minRate', required: false, type: Number })
  @ApiQuery({ name: 'maxRate', required: false, type: Number })
  async findAll(
    @Query('subject') subject?: string,
    @Query('minRate') minRate?: number,
    @Query('maxRate') maxRate?: number,
  ) {
    return this.mentorsService.findAll(subject, minRate, maxRate);
  }

  @Get('me')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user mentor profile' })
  async getMyProfile(@Request() req) {
    return this.mentorsService.findByUserId(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get mentor by ID' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.mentorsService.findById(id);
  }

  @Post()
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create mentor profile' })
  async create(@Request() req, @Body() createMentorDto: CreateMentorDto) {
    return this.mentorsService.create(req.user.id, createMentorDto);
  }

  @Put(':id')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update mentor profile' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateMentorDto: UpdateMentorDto,
  ) {
    return this.mentorsService.update(id, updateMentorDto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete mentor profile' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.mentorsService.remove(id);
    return { message: 'Mentor deleted successfully' };
  }

  // Admin endpoints
  @Get('admin/all')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all mentors (admin)' })
  @ApiQuery({ name: 'search', required: false, type: String })
  async findAllAdmin(@Query('search') search?: string) {
    return this.mentorsService.findAllAdmin(search);
  }

  @Put('admin/:id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update mentor (admin)' })
  async updateAdmin(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateMentorDto: UpdateMentorDto,
  ) {
    return this.mentorsService.update(id, updateMentorDto);
  }

  @Delete('admin/:id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete mentor (admin)' })
  async removeAdmin(@Param('id', ParseUUIDPipe) id: string) {
    await this.mentorsService.remove(id);
    return { message: 'Mentor deleted successfully' };
  }
}
```

- [ ] **Step 2: Add admin methods to MentorsService**

```typescript
// apps/api/src/modules/mentors/mentors.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { Mentor } from './entities/mentor.entity';
import { Availability } from './entities/availability.entity';
import { CreateMentorDto, UpdateMentorDto } from './dto/mentor.dto';

@Injectable()
export class MentorsService {
  constructor(
    @InjectRepository(Mentor)
    private mentorsRepository: Repository<Mentor>,
    @InjectRepository(Availability)
    private availabilityRepository: Repository<Availability>,
  ) {}

  async findAll(subject?: string, minRate?: number, maxRate?: number): Promise<Mentor[]> {
    const qb = this.mentorsRepository.createQueryBuilder('mentor')
      .leftJoinAndSelect('mentor.user', 'user')
      .leftJoinAndSelect('mentor.availability', 'availability')
      .leftJoinAndSelect('mentor.reviews', 'reviews');

    if (subject) {
      qb.andWhere('mentor.subjects @> :subject', { subject: [subject] });
    }
    if (minRate) {
      qb.andWhere('mentor.hourlyRate >= :minRate', { minRate });
    }
    if (maxRate) {
      qb.andWhere('mentor.hourlyRate <= :maxRate', { maxRate });
    }

    return qb.getMany();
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

  async findByUserId(userId: string): Promise<Mentor | null> {
    return this.mentorsRepository.findOne({
      where: { userId },
      relations: ['user', 'availability', 'bookings', 'reviews'],
    });
  }

  async create(userId: string, createMentorDto: CreateMentorDto): Promise<Mentor> {
    const mentor = this.mentorsRepository.create({
      userId,
      bio: createMentorDto.bio,
      hourlyRate: createMentorDto.hourlyRate,
      subjects: createMentorDto.subjects,
    });
    return this.mentorsRepository.save(mentor);
  }

  async update(id: string, updateMentorDto: UpdateMentorDto): Promise<Mentor> {
    const mentor = await this.findById(id);
    Object.assign(mentor, updateMentorDto);
    return this.mentorsRepository.save(mentor);
  }

  async remove(id: string): Promise<void> {
    const mentor = await this.findById(id);
    await this.mentorsRepository.remove(mentor);
  }

  async addAvailability(mentorId: string, availability: Partial<Availability>[]): Promise<void> {
    const entities = availability.map((a) =>
      this.availabilityRepository.create({ ...a, mentorId }),
    );
    await this.availabilityRepository.save(entities);
  }

  // Admin methods
  async findAllAdmin(search?: string): Promise<Mentor[]> {
    const qb = this.mentorsRepository.createQueryBuilder('mentor')
      .leftJoinAndSelect('mentor.user', 'user');

    if (search) {
      qb.andWhere('user.firstName ILIKE :search OR user.lastName ILIKE :search', {
        search: `%${search}%`,
      });
    }

    return qb.getMany();
  }
}
```

- [ ] **Step 3: Test admin endpoints**

Run: `curl -H "Authorization: Bearer <admin_token>" http://localhost:3001/api/mentors/admin/all`
Expected: JSON array of mentors

- [ ] **Step 4: Commit**

```bash
git add apps/api/src/modules/mentors/
git commit -m "feat(api): add admin CRUD endpoints for mentors management"
```

---

## Task 5: Backend — Extend Bookings Controller (Admin Control)

**Covers:** [S3]

**Files:**
- Modify: `apps/api/src/modules/bookings/bookings.controller.ts`
- Modify: `apps/api/src/modules/bookings/bookings.service.ts`

- [ ] **Step 1: Add admin endpoints to BookingsController**

```typescript
// apps/api/src/modules/bookings/bookings.controller.ts
import {
  Controller,
  Get,
  Put,
  UseGuards,
  Request,
  Param,
  Query,
  ParseUUIDPipe,
  Body,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { BookingsService } from './bookings.service';
import { RolesGuard } from '../admin/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('bookings')
@Controller('bookings')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Get()
  @ApiOperation({ summary: 'Get current user bookings' })
  @ApiQuery({ name: 'status', required: false, type: String })
  async findAll(@Request() req, @Query('status') status?: string) {
    return this.bookingsService.findAllByUser(req.user.id, req.user.role, status);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get booking by ID' })
  async findOne(@Param('id', ParseUUIDPipe) id: string, @Request() req) {
    return this.bookingsService.findById(id, req.user.id, req.user.role);
  }

  @Put(':id/confirm')
  @ApiOperation({ summary: 'Confirm booking (mentor)' })
  async confirm(@Param('id', ParseUUIDPipe) id: string, @Request() req) {
    return this.bookingsService.confirm(id, req.user.id);
  }

  @Put(':id/cancel')
  @ApiOperation({ summary: 'Cancel booking' })
  async cancel(@Param('id', ParseUUIDPipe) id: string, @Request() req) {
    return this.bookingsService.cancel(id, req.user.id, req.user.role);
  }

  // Admin endpoints
  @Get('admin/all')
  @UseGuards(RolesGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Get all bookings (admin)' })
  @ApiQuery({ name: 'status', required: false, type: String })
  @ApiQuery({ name: 'mentorId', required: false, type: String })
  @ApiQuery({ name: 'studentId', required: false, type: String })
  async findAllAdmin(
    @Query('status') status?: string,
    @Query('mentorId') mentorId?: string,
    @Query('studentId') studentId?: string,
  ) {
    return this.bookingsService.findAllAdmin(status, mentorId, studentId);
  }

  @Put('admin/:id/cancel')
  @UseGuards(RolesGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Cancel booking with refund (admin)' })
  async cancelAdmin(@Param('id', ParseUUIDPipe) id: string) {
    return this.bookingsService.adminCancel(id);
  }

  @Put('admin/:id/status')
  @UseGuards(RolesGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Update booking status (admin)' })
  async updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('status') status: string,
  ) {
    return this.bookingsService.adminUpdateStatus(id, status);
  }
}
```

- [ ] **Step 2: Add admin methods to BookingsService**

```typescript
// apps/api/src/modules/bookings/bookings.service.ts
import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Booking, BookingStatus } from './entities/booking.entity';

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(Booking)
    private bookingsRepository: Repository<Booking>,
  ) {}

  async create(bookingData: Partial<Booking>): Promise<Booking> {
    const booking = this.bookingsRepository.create(bookingData);
    return this.bookingsRepository.save(booking);
  }

  async findAllByUser(userId: string, role: string, status?: string): Promise<Booking[]> {
    const where: any = {};
    if (role === 'mentor') {
      where.mentorId = userId;
    } else {
      where.studentId = userId;
    }
    if (status) {
      where.status = status;
    }
    return this.bookingsRepository.find({
      where,
      relations: ['student', 'mentor', 'mentor.user'],
      order: { createdAt: 'DESC' },
    });
  }

  async findById(id: string, userId: string, role: string): Promise<Booking> {
    const booking = await this.bookingsRepository.findOne({
      where: { id },
      relations: ['student', 'mentor', 'mentor.user'],
    });
    if (!booking) {
      throw new NotFoundException('Booking not found');
    }
    if (role !== 'admin' && booking.studentId !== userId && booking.mentorId !== userId) {
      throw new ForbiddenException('Access denied');
    }
    return booking;
  }

  async confirm(id: string, mentorId: string): Promise<Booking> {
    const booking = await this.findById(id, mentorId, 'mentor');
    if (booking.mentorId !== mentorId) {
      throw new ForbiddenException('Only the mentor can confirm this booking');
    }
    booking.status = BookingStatus.CONFIRMED;
    return this.bookingsRepository.save(booking);
  }

  async cancel(id: string, userId: string, role: string): Promise<Booking> {
    const booking = await this.findById(id, userId, role);
    if (booking.status === BookingStatus.COMPLETED) {
      throw new ForbiddenException('Cannot cancel completed booking');
    }
    booking.status = BookingStatus.CANCELLED;
    return this.bookingsRepository.save(booking);
  }

  // Admin methods
  async findAllAdmin(status?: string, mentorId?: string, studentId?: string): Promise<Booking[]> {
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
    const booking = await this.bookingsRepository.findOne({ where: { id } });
    if (!booking) {
      throw new NotFoundException('Booking not found');
    }
    if (booking.status === BookingStatus.COMPLETED) {
      throw new ForbiddenException('Cannot cancel completed booking');
    }
    booking.status = BookingStatus.CANCELLED;
    return this.bookingsRepository.save(booking);
  }

  async adminUpdateStatus(id: string, status: string): Promise<Booking> {
    const booking = await this.bookingsRepository.findOne({ where: { id } });
    if (!booking) {
      throw new NotFoundException('Booking not found');
    }
    booking.status = status as BookingStatus;
    return this.bookingsRepository.save(booking);
  }
}
```

- [ ] **Step 3: Test admin endpoints**

Run: `curl -H "Authorization: Bearer <admin_token>" http://localhost:3001/api/bookings/admin/all`
Expected: JSON array of all bookings

- [ ] **Step 4: Commit**

```bash
git add apps/api/src/modules/bookings/
git commit -m "feat(api): add admin control endpoints for bookings management"
```

---

## Task 6: Frontend — Admin Types and API Hooks

**Covers:** [S4]

**Files:**
- Create: `apps/web/src/features/admin/model/types.ts`
- Create: `apps/web/src/features/admin/api/admin-api.ts`
- Create: `apps/web/src/features/admin/index.ts`

- [ ] **Step 1: Create admin types**

```typescript
// apps/web/src/features/admin/model/types.ts
export interface AdminStats {
  totalUsers: number;
  totalMentors: number;
  totalBookings: number;
  totalRevenue: number;
  recentBookings: number;
}

export interface AdminTrend {
  month: string;
  bookings: number;
  revenue: number;
}

export interface AdminSubject {
  subject: string;
  count: number;
}

export interface AdminUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'student' | 'mentor' | 'admin';
  avatar: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminMentor {
  id: string;
  bio: string | null;
  hourlyRate: number;
  subjects: string[];
  totalSessions: number;
  averageRating: number;
  user: AdminUser;
  userId: string;
  createdAt: string;
}

export interface AdminBooking {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  totalAmount: number;
  student: AdminUser;
  studentId: string;
  mentor: AdminMentor;
  mentorId: string;
  createdAt: string;
}
```

- [ ] **Step 2: Create admin API hooks**

```typescript
// apps/web/src/features/admin/api/admin-api.ts
import useSWR from 'swr';
import { api } from '@/lib/api';
import {
  AdminStats,
  AdminTrend,
  AdminSubject,
  AdminUser,
  AdminMentor,
  AdminBooking,
} from '../model/types';

const fetcher = (url: string) => api.get(url).then((res) => res.data);

export function useAdminStats() {
  return useSWR<AdminStats>('/admin/dashboard', fetcher);
}

export function useAdminTrends() {
  return useSWR<AdminTrend[]>('/admin/stats/trends', fetcher);
}

export function useAdminPopularSubjects() {
  return useSWR<AdminSubject[]>('/admin/stats/popular-subjects', fetcher);
}

export function useAdminUsers(role?: string, search?: string) {
  const params = new URLSearchParams();
  if (role) params.append('role', role);
  if (search) params.append('search', search);
  const url = `/users?${params.toString()}`;
  return useSWR<AdminUser[]>(url, fetcher);
}

export function useAdminUser(id: string) {
  return useSWR<AdminUser>(`/users/${id}`, fetcher);
}

export function useAdminMentors(search?: string) {
  const params = new URLSearchParams();
  if (search) params.append('search', search);
  const url = `/mentors/admin/all?${params.toString()}`;
  return useSWR<AdminMentor[]>(url, fetcher);
}

export function useAdminMentor(id: string) {
  return useSWR<AdminMentor>(`/mentors/${id}`, fetcher);
}

export function useAdminBookings(status?: string, mentorId?: string, studentId?: string) {
  const params = new URLSearchParams();
  if (status) params.append('status', status);
  if (mentorId) params.append('mentorId', mentorId);
  if (studentId) params.append('studentId', studentId);
  const url = `/bookings/admin/all?${params.toString()}`;
  return useSWR<AdminBooking[]>(url, fetcher);
}

export async function updateUser(id: string, data: Partial<AdminUser>) {
  return api.put(`/users/${id}`, data);
}

export async function deleteUser(id: string) {
  return api.delete(`/users/${id}`);
}

export async function updateMentor(id: string, data: Partial<AdminMentor>) {
  return api.put(`/mentors/admin/${id}`, data);
}

export async function deleteMentor(id: string) {
  return api.delete(`/mentors/admin/${id}`);
}

export async function cancelBookingAdmin(id: string) {
  return api.put(`/bookings/admin/${id}/cancel`);
}

export async function updateBookingStatus(id: string, status: string) {
  return api.put(`/bookings/admin/${id}/status`, { status });
}
```

- [ ] **Step 3: Create index file**

```typescript
// apps/web/src/features/admin/index.ts
export * from './model/types';
export * from './api/admin-api';
```

- [ ] **Step 4: Install SWR if not installed**

Run: `cd apps/web && npm install swr`
Expected: SWR added to package.json

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/features/admin/
git commit -m "feat(web): add admin API hooks and types"
```

---

## Task 7: Frontend — Admin Layout and Dashboard

**Covers:** [S4]

**Files:**
- Create: `apps/web/src/features/admin/ui/layout/admin-layout.tsx`
- Create: `apps/web/src/features/admin/ui/dashboard/page.tsx`
- Create: `apps/web/src/app/admin/layout.tsx`
- Create: `apps/web/src/app/admin/page.tsx`

- [ ] **Step 1: Create AdminLayout component**

```typescript
// apps/web/src/features/admin/ui/layout/admin-layout.tsx
'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Paper, NavLink, Stack, Title } from '@mantine/core';
import {
  IconDashboard,
  IconUsers,
  IconSchool,
  IconCalendar,
} from '@tabler/icons-react';

const navItems = [
  { label: 'Dashboard', href: '/admin', icon: IconDashboard },
  { label: 'Users', href: '/admin/users', icon: IconUsers },
  { label: 'Mentors', href: '/admin/mentors', icon: IconSchool },
  { label: 'Bookings', href: '/admin/bookings', icon: IconCalendar },
];

interface AdminLayoutProps {
  children: ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const pathname = usePathname();

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Paper w={250} p="md" withBorder>
        <Title order={4} mb="md">Admin Panel</Title>
        <Stack>
          {navItems.map((item) => (
            <NavLink
              key={item.href}
              component={Link}
              href={item.href}
              label={item.label}
              leftSection={<item.icon size={20} />}
              active={pathname === item.href}
            />
          ))}
        </Stack>
      </Paper>
      <main style={{ flex: 1, padding: '1rem' }}>
        {children}
      </main>
    </div>
  );
}
```

- [ ] **Step 2: Create Dashboard page**

```typescript
// apps/web/src/features/admin/ui/dashboard/page.tsx
'use client';

import { SimpleGrid, Paper, Title, Text, Stack, Loader } from '@mantine/core';
import {
  IconUsers,
  IconSchool,
  IconCalendar,
  IconCurrencyDollar,
} from '@tabler/icons-react';
import { useAdminStats, useAdminTrends, useAdminPopularSubjects } from '../../api/admin-api';

function StatCard({ title, value, icon: Icon }: { title: string; value: string | number; icon: any }) {
  return (
    <Paper p="md" withBorder>
      <Stack gap="xs">
        <Icon size={24} color="blue" />
        <Text size="xl" fw={700}>{value}</Text>
        <Text size="sm" c="dimmed">{title}</Text>
      </Stack>
    </Paper>
  );
}

export function DashboardPage() {
  const { data: stats, isLoading: statsLoading } = useAdminStats();
  const { data: trends, isLoading: trendsLoading } = useAdminTrends();
  const { data: subjects, isLoading: subjectsLoading } = useAdminPopularSubjects();

  if (statsLoading || trendsLoading || subjectsLoading) {
    return <Loader />;
  }

  return (
    <Stack gap="md">
      <Title order={2}>Dashboard</Title>
      
      <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }}>
        <StatCard title="Total Users" value={stats?.totalUsers || 0} icon={IconUsers} />
        <StatCard title="Total Mentors" value={stats?.totalMentors || 0} icon={IconSchool} />
        <StatCard title="Total Bookings" value={stats?.totalBookings || 0} icon={IconCalendar} />
        <StatCard title="Total Revenue" value={`$${stats?.totalRevenue?.toFixed(2) || '0.00'}`} icon={IconCurrencyDollar} />
      </SimpleGrid>

      <SimpleGrid cols={{ base: 1, lg: 2 }}>
        <Paper p="md" withBorder>
          <Title order={4} mb="md">Recent Trends</Title>
          {trends?.slice(0, 6).map((trend) => (
            <div key={trend.month}>
              <Text size="sm">{trend.month}: {trend.bookings} bookings, ${trend.revenue.toFixed(2)}</Text>
            </div>
          ))}
        </Paper>

        <Paper p="md" withBorder>
          <Title order={4} mb="md">Popular Subjects</Title>
          {subjects?.map((subject) => (
            <div key={subject.subject}>
              <Text size="sm">{subject.subject}: {subject.count} mentors</Text>
            </div>
          ))}
        </Paper>
      </SimpleGrid>
    </Stack>
  );
}
```

- [ ] **Step 3: Create admin layout route**

```typescript
// apps/web/src/app/admin/layout.tsx
import { AdminLayout } from '@/features/admin/ui/layout/admin-layout';

export default function AdminLayoutPage({ children }: { children: React.ReactNode }) {
  return <AdminLayout>{children}</AdminLayout>;
}
```

- [ ] **Step 4: Create admin dashboard route**

```typescript
// apps/web/src/app/admin/page.tsx
import { DashboardPage } from '@/features/admin/ui/dashboard/page';

export default function AdminDashboardPage() {
  return <DashboardPage />;
}
```

- [ ] **Step 5: Test dashboard**

Run: `cd apps/web && npm run dev`
Navigate to: `http://localhost:3000/admin`
Expected: Dashboard with statistics cards

- [ ] **Step 6: Commit**

```bash
git add apps/web/src/features/admin/ui/layout/ apps/web/src/features/admin/ui/dashboard/ apps/web/src/app/admin/
git commit -m "feat(web): add admin layout and dashboard page"
```

---

## Task 8: Frontend — Users Management Page

**Covers:** [S4]

**Files:**
- Create: `apps/web/src/features/admin/ui/users/page.tsx`
- Create: `apps/web/src/features/admin/ui/users/[id]/page.tsx`
- Create: `apps/web/src/app/admin/users/page.tsx`
- Create: `apps/web/src/app/admin/users/[id]/page.tsx`

- [ ] **Step 1: Create Users list page**

```typescript
// apps/web/src/features/admin/ui/users/page.tsx
'use client';

import { useState } from 'react';
import {
  Table,
  TextInput,
  Select,
  Button,
  Stack,
  Title,
  ActionIcon,
  Loader,
  Modal,
  Text,
} from '@mantine/core';
import { IconSearch, IconTrash, IconEdit } from '@tabler/icons-react';
import { useAdminUsers, deleteUser } from '../../api/admin-api';
import { useRouter } from 'next/navigation';
import { modals } from '@mantine/modals';

export function UsersPage() {
  const router = useRouter();
  const [role, setRole] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const { data: users, isLoading, mutate } = useAdminUsers(role || undefined, search || undefined);

  const handleDelete = (id: string) => {
    modals.openConfirmModal({
      title: 'Delete User',
      children: <Text>Are you sure you want to delete this user?</Text>,
      labels: { confirm: 'Delete', cancel: 'Cancel' },
      confirmProps: { color: 'red' },
      onConfirm: async () => {
        await deleteUser(id);
        mutate();
      },
    });
  };

  if (isLoading) return <Loader />;

  return (
    <Stack gap="md">
      <Title order={2}>Users Management</Title>
      
      <div style={{ display: 'flex', gap: '1rem' }}>
        <TextInput
          placeholder="Search by name..."
          leftSection={<IconSearch size={16} />}
          value={search}
          onChange={(e) => setSearch(e.currentTarget.value)}
        />
        <Select
          placeholder="Filter by role"
          data={[
            { value: 'student', label: 'Student' },
            { value: 'mentor', label: 'Mentor' },
            { value: 'admin', label: 'Admin' },
          ]}
          value={role}
          onChange={setRole}
          clearable
        />
      </div>

      <Table striped highlightOnHover>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Name</Table.Th>
            <Table.Th>Email</Table.Th>
            <Table.Th>Role</Table.Th>
            <Table.Th>Created</Table.Th>
            <Table.Th>Actions</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {users?.map((user) => (
            <Table.Tr key={user.id}>
              <Table.Td>{user.firstName} {user.lastName}</Table.Td>
              <Table.Td>{user.email}</Table.Td>
              <Table.Td>{user.role}</Table.Td>
              <Table.Td>{new Date(user.createdAt).toLocaleDateString()}</Table.Td>
              <Table.Td>
                <ActionIcon variant="subtle" color="blue" onClick={() => router.push(`/admin/users/${user.id}`)}>
                  <IconEdit size={16} />
                </ActionIcon>
                <ActionIcon variant="subtle" color="red" onClick={() => handleDelete(user.id)}>
                  <IconTrash size={16} />
                </ActionIcon>
              </Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </Stack>
  );
}
```

- [ ] **Step 2: Create User detail/edit page**

```typescript
// apps/web/src/features/admin/ui/users/[id]/page.tsx
'use client';

import { useRouter, useParams } from 'next/navigation';
import {
  Paper,
  Title,
  TextInput,
  Select,
  Button,
  Stack,
  Loader,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { useAdminUser, updateUser } from '../../../api/admin-api';
import { notifications } from '@mantine/notifications';

export function UserDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const { data: user, isLoading, mutate } = useAdminUser(id);

  const form = useForm({
    initialValues: {
      firstName: '',
      lastName: '',
      email: '',
      role: 'student',
    },
  });

  if (isLoading) return <Loader />;
  if (!user) return <div>User not found</div>;

  if (!form.values.firstName && user) {
    form.setValues({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
    });
  }

  const handleSubmit = async (values: typeof form.values) => {
    await updateUser(id, values);
    mutate();
    notifications.show({ message: 'User updated successfully', color: 'green' });
    router.push('/admin/users');
  };

  return (
    <Paper p="md" withBorder>
      <Title order={3} mb="md">Edit User</Title>
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap="md">
          <TextInput label="First Name" {...form.getInputProps('firstName')} />
          <TextInput label="Last Name" {...form.getInputProps('lastName')} />
          <TextInput label="Email" {...form.getInputProps('email')} />
          <Select
            label="Role"
            data={[
              { value: 'student', label: 'Student' },
              { value: 'mentor', label: 'Mentor' },
              { value: 'admin', label: 'Admin' },
            ]}
            {...form.getInputProps('role')}
          />
          <Button type="submit">Save Changes</Button>
        </Stack>
      </form>
    </Paper>
  );
}
```

- [ ] **Step 3: Create route files**

```typescript
// apps/web/src/app/admin/users/page.tsx
import { UsersPage } from '@/features/admin/ui/users/page';

export default function AdminUsersPage() {
  return <UsersPage />;
}
```

```typescript
// apps/web/src/app/admin/users/[id]/page.tsx
import { UserDetailPage } from '@/features/admin/ui/users/[id]/page';

export default function AdminUserDetailPage() {
  return <UserDetailPage />;
}
```

- [ ] **Step 4: Test users page**

Navigate to: `http://localhost:3000/admin/users`
Expected: Users table with search and filters

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/features/admin/ui/users/ apps/web/src/app/admin/users/
git commit -m "feat(web): add users management pages"
```

---

## Task 9: Frontend — Mentors Management Page

**Covers:** [S4]

**Files:**
- Create: `apps/web/src/features/admin/ui/mentors/page.tsx`
- Create: `apps/web/src/features/admin/ui/mentors/[id]/page.tsx`
- Create: `apps/web/src/app/admin/mentors/page.tsx`
- Create: `apps/web/src/app/admin/mentors/[id]/page.tsx`

- [ ] **Step 1: Create Mentors list page**

```typescript
// apps/web/src/features/admin/ui/mentors/page.tsx
'use client';

import { useState } from 'react';
import {
  Table,
  TextInput,
  Stack,
  Title,
  ActionIcon,
  Loader,
  Badge,
} from '@mantine/core';
import { IconSearch, IconTrash, IconEdit } from '@tabler/icons-react';
import { useAdminMentors, deleteMentor } from '../../api/admin-api';
import { useRouter } from 'next/navigation';
import { modals } from '@mantine/modals';

export function MentorsPage() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const { data: mentors, isLoading, mutate } = useAdminMentors(search || undefined);

  const handleDelete = (id: string) => {
    modals.openConfirmModal({
      title: 'Delete Mentor',
      children: <div>Are you sure you want to delete this mentor?</div>,
      labels: { confirm: 'Delete', cancel: 'Cancel' },
      confirmProps: { color: 'red' },
      onConfirm: async () => {
        await deleteMentor(id);
        mutate();
      },
    });
  };

  if (isLoading) return <Loader />;

  return (
    <Stack gap="md">
      <Title order={2}>Mentors Management</Title>
      
      <TextInput
        placeholder="Search by name..."
        leftSection={<IconSearch size={16} />}
        value={search}
        onChange={(e) => setSearch(e.currentTarget.value)}
      />

      <Table striped highlightOnHover>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Name</Table.Th>
            <Table.Th>Rate</Table.Th>
            <Table.Th>Subjects</Table.Th>
            <Table.Th>Rating</Table.Th>
            <Table.Th>Actions</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {mentors?.map((mentor) => (
            <Table.Tr key={mentor.id}>
              <Table.Td>{mentor.user.firstName} {mentor.user.lastName}</Table.Td>
              <Table.Td>${mentor.hourlyRate}/hr</Table.Td>
              <Table.Td>
                {mentor.subjects.map((s) => (
                  <Badge key={s} mr={4}>{s}</Badge>
                ))}
              </Table.Td>
              <Table.Td>{Number(mentor.averageRating).toFixed(1)}</Table.Td>
              <Table.Td>
                <ActionIcon variant="subtle" color="blue" onClick={() => router.push(`/admin/mentors/${mentor.id}`)}>
                  <IconEdit size={16} />
                </ActionIcon>
                <ActionIcon variant="subtle" color="red" onClick={() => handleDelete(mentor.id)}>
                  <IconTrash size={16} />
                </ActionIcon>
              </Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </Stack>
  );
}
```

- [ ] **Step 2: Create Mentor detail/edit page**

```typescript
// apps/web/src/features/admin/ui/mentors/[id]/page.tsx
'use client';

import { useRouter, useParams } from 'next/navigation';
import {
  Paper,
  Title,
  TextInput,
  NumberInput,
  Textarea,
  Button,
  Stack,
  Loader,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { useAdminMentor, updateMentor } from '../../../api/admin-api';
import { notifications } from '@mantine/notifications';

export function MentorDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const { data: mentor, isLoading, mutate } = useAdminMentor(id);

  const form = useForm({
    initialValues: {
      bio: '',
      hourlyRate: 0,
      subjects: '',
    },
  });

  if (isLoading) return <Loader />;
  if (!mentor) return <div>Mentor not found</div>;

  if (!form.values.bio && mentor) {
    form.setValues({
      bio: mentor.bio || '',
      hourlyRate: mentor.hourlyRate,
      subjects: mentor.subjects.join(', '),
    });
  }

  const handleSubmit = async (values: typeof form.values) => {
    await updateMentor(id, {
      bio: values.bio,
      hourlyRate: values.hourlyRate,
      subjects: values.subjects.split(',').map((s) => s.trim()),
    });
    mutate();
    notifications.show({ message: 'Mentor updated successfully', color: 'green' });
    router.push('/admin/mentors');
  };

  return (
    <Paper p="md" withBorder>
      <Title order={3} mb="md">Edit Mentor</Title>
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap="md">
          <Textarea label="Bio" {...form.getInputProps('bio')} />
          <NumberInput label="Hourly Rate ($)" {...form.getInputProps('hourlyRate')} />
          <TextInput label="Subjects (comma separated)" {...form.getInputProps('subjects')} />
          <Button type="submit">Save Changes</Button>
        </Stack>
      </form>
    </Paper>
  );
}
```

- [ ] **Step 3: Create route files**

```typescript
// apps/web/src/app/admin/mentors/page.tsx
import { MentorsPage } from '@/features/admin/ui/mentors/page';

export default function AdminMentorsPage() {
  return <MentorsPage />;
}
```

```typescript
// apps/web/src/app/admin/mentors/[id]/page.tsx
import { MentorDetailPage } from '@/features/admin/ui/mentors/[id]/page';

export default function AdminMentorDetailPage() {
  return <MentorDetailPage />;
}
```

- [ ] **Step 4: Test mentors page**

Navigate to: `http://localhost:3000/admin/mentors`
Expected: Mentors table with search

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/features/admin/ui/mentors/ apps/web/src/app/admin/mentors/
git commit -m "feat(web): add mentors management pages"
```

---

## Task 10: Frontend — Bookings Management Page

**Covers:** [S4]

**Files:**
- Create: `apps/web/src/features/admin/ui/bookings/page.tsx`
- Create: `apps/web/src/app/admin/bookings/page.tsx`

- [ ] **Step 1: Create Bookings list page**

```typescript
// apps/web/src/features/admin/ui/bookings/page.tsx
'use client';

import { useState } from 'react';
import {
  Table,
  Select,
  Stack,
  Title,
  ActionIcon,
  Loader,
  Badge,
  Button,
} from '@mantine/core';
import { IconX, IconCheck } from '@tabler/icons-react';
import { useAdminBookings, cancelBookingAdmin, updateBookingStatus } from '../../api/admin-api';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';

const statusColors: Record<string, string> = {
  pending: 'yellow',
  confirmed: 'green',
  completed: 'blue',
  cancelled: 'red',
};

export function BookingsPage() {
  const [status, setStatus] = useState<string | null>(null);
  const { data: bookings, isLoading, mutate } = useAdminBookings(status || undefined);

  const handleCancel = (id: string) => {
    modals.openConfirmModal({
      title: 'Cancel Booking',
      children: <div>Are you sure you want to cancel this booking? A refund will be processed.</div>,
      labels: { confirm: 'Cancel Booking', cancel: 'Keep' },
      confirmProps: { color: 'red' },
      onConfirm: async () => {
        await cancelBookingAdmin(id);
        notifications.show({ message: 'Booking cancelled', color: 'green' });
        mutate();
      },
    });
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    await updateBookingStatus(id, newStatus);
    notifications.show({ message: 'Status updated', color: 'green' });
    mutate();
  };

  if (isLoading) return <Loader />;

  return (
    <Stack gap="md">
      <Title order={2}>Bookings Management</Title>
      
      <Select
        placeholder="Filter by status"
        data={[
          { value: 'pending', label: 'Pending' },
          { value: 'confirmed', label: 'Confirmed' },
          { value: 'completed', label: 'Completed' },
          { value: 'cancelled', label: 'Cancelled' },
        ]}
        value={status}
        onChange={setStatus}
        clearable
      />

      <Table striped highlightOnHover>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Student</Table.Th>
            <Table.Th>Mentor</Table.Th>
            <Table.Th>Date</Table.Th>
            <Table.Th>Time</Table.Th>
            <Table.Th>Amount</Table.Th>
            <Table.Th>Status</Table.Th>
            <Table.Th>Actions</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {bookings?.map((booking) => (
            <Table.Tr key={booking.id}>
              <Table.Td>{booking.student.firstName} {booking.student.lastName}</Table.Td>
              <Table.Td>{booking.mentor.user.firstName} {booking.mentor.user.lastName}</Table.Td>
              <Table.Td>{booking.date}</Table.Td>
              <Table.Td>{booking.startTime} - {booking.endTime}</Table.Td>
              <Table.Td>${Number(booking.totalAmount).toFixed(2)}</Table.Td>
              <Table.Td>
                <Badge color={statusColors[booking.status]}>{booking.status}</Badge>
              </Table.Td>
              <Table.Td>
                {booking.status !== 'cancelled' && booking.status !== 'completed' && (
                  <>
                    <ActionIcon variant="subtle" color="green" onClick={() => handleStatusChange(booking.id, 'confirmed')}>
                      <IconCheck size={16} />
                    </ActionIcon>
                    <ActionIcon variant="subtle" color="red" onClick={() => handleCancel(booking.id)}>
                      <IconX size={16} />
                    </ActionIcon>
                  </>
                )}
              </Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </Stack>
  );
}
```

- [ ] **Step 2: Create route file**

```typescript
// apps/web/src/app/admin/bookings/page.tsx
import { BookingsPage } from '@/features/admin/ui/bookings/page';

export default function AdminBookingsPage() {
  return <BookingsPage />;
}
```

- [ ] **Step 3: Test bookings page**

Navigate to: `http://localhost:3000/admin/bookings`
Expected: Bookings table with status filters

- [ ] **Step 4: Commit**

```bash
git add apps/web/src/features/admin/ui/bookings/ apps/web/src/app/admin/bookings/
git commit -m "feat(web): add bookings management page"
```

---

## Task 11: Backend — Test All Admin Endpoints

**Covers:** [S3]

**Files:**
- None (testing only)

- [ ] **Step 1: Create admin user in seed**

```typescript
// apps/api/src/seed.ts (add admin user)
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { UsersService } from './modules/users/users.service';
import { UserRole } from './modules/users/entities/user.entity';
import * as bcrypt from 'bcryptjs';

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const usersService = app.get(UsersService);

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  await usersService.create({
    email: 'admin@mentors.com',
    password: adminPassword,
    firstName: 'Admin',
    lastName: 'User',
    role: UserRole.ADMIN,
  });

  console.log('Admin user created: admin@mentors.com / admin123');
  await app.close();
}

seed();
```

- [ ] **Step 2: Run seed**

Run: `cd apps/api && npm run seed`
Expected: Admin user created

- [ ] **Step 3: Test all admin endpoints**

```bash
# Login as admin
TOKEN=$(curl -s -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@mentors.com","password":"admin123"}' | jq -r '.token')

# Test dashboard
curl -H "Authorization: Bearer $TOKEN" http://localhost:3001/api/admin/dashboard

# Test users list
curl -H "Authorization: Bearer $TOKEN" http://localhost:3001/api/users

# Test mentors list
curl -H "Authorization: Bearer $TOKEN" http://localhost:3001/api/mentors/admin/all

# Test bookings list
curl -H "Authorization: Bearer $TOKEN" http://localhost:3001/api/bookings/admin/all
```

Expected: All endpoints return JSON data

- [ ] **Step 4: Commit**

```bash
git add apps/api/src/seed.ts
git commit -m "feat(api): add admin user to seed data"
```

---

## Task 12: Frontend — Install Dependencies and Final Test

**Covers:** [S4, S6]

**Files:**
- None (dependencies only)

- [ ] **Step 1: Install Mantine notifications if not installed**

Run: `cd apps/web && npm install @mantine/notifications`
Expected: Package installed

- [ ] **Step 2: Add Notifications provider to layout**

```typescript
// apps/web/src/app/layout.tsx (modify)
'use client';

import { MantineProvider } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { ModalsProvider } from '@mantine/modals';
import { AuthProvider } from '@/lib/auth-context';
import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <MantineProvider>
          <Notifications />
          <ModalsProvider>
            <AuthProvider>
              {children}
            </AuthProvider>
          </ModalsProvider>
        </MantineProvider>
      </body>
    </html>
  );
}
```

- [ ] **Step 3: Test full admin flow**

1. Login as admin (admin@mentors.com / admin123)
2. Navigate to /admin
3. Check dashboard statistics
4. Navigate to /admin/users
5. Search and filter users
6. Edit a user
7. Navigate to /admin/mentors
8. Search mentors
9. Edit a mentor
10. Navigate to /admin/bookings
11. Filter bookings by status
12. Cancel a booking

Expected: All pages work correctly

- [ ] **Step 4: Run typecheck**

Run: `cd apps/web && npm run typecheck`
Expected: No TypeScript errors

- [ ] **Step 5: Run lint**

Run: `cd apps/web && npm run lint`
Expected: No lint errors

- [ ] **Step 6: Commit**

```bash
git add .
git commit -m "feat(web): complete admin panel implementation"
```
