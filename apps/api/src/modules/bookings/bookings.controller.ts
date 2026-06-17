import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  UseGuards,
  Request,
  Query,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { BookingsService } from './bookings.service';
import { CreateBookingDto, UpdateBookingStatusDto } from './dto/booking.dto';
import { RolesGuard } from '../admin/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('bookings')
@Controller('bookings')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new booking' })
  async create(@Request() req, @Body() createBookingDto: CreateBookingDto) {
    return this.bookingsService.create(req.user.id, createBookingDto);
  }

  @Get('my')
  @ApiOperation({ summary: 'Get current user bookings' })
  async findMyBookings(@Request() req) {
    return this.bookingsService.findByStudent(req.user.id);
  }

  @Get('mentor/:mentorId')
  @ApiOperation({ summary: 'Get bookings for a mentor' })
  async findMentorBookings(@Param('mentorId') mentorId: string) {
    return this.bookingsService.findByMentor(mentorId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get booking by ID' })
  async findOne(@Param('id') id: string) {
    return this.bookingsService.findById(id);
  }

  @Put(':id/status')
  @ApiOperation({ summary: 'Update booking status' })
  async updateStatus(
    @Request() req,
    @Param('id') id: string,
    @Body() updateBookingStatusDto: UpdateBookingStatusDto,
  ) {
    return this.bookingsService.updateStatus(
      id,
      req.user.id,
      updateBookingStatusDto,
    );
  }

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
  async updateStatusAdmin(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('status') status: string,
  ) {
    return this.bookingsService.adminUpdateStatus(id, status);
  }
}
