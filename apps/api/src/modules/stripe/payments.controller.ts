import {
  Controller,
  Post,
  Body,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { MockPaymentService } from './mock-payment.service';
import { BookingsService } from '../bookings/bookings.service';
import { MentorsService } from '../mentors/mentors.service';
import { BookingStatus } from '../bookings/entities/booking.entity';

@ApiTags('payments')
@Controller('payments')
export class PaymentsController {
  constructor(
    private readonly mockPaymentService: MockPaymentService,
    private readonly bookingsService: BookingsService,
    private readonly mentorsService: MentorsService,
  ) {}

  @Post('checkout')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create mock checkout session' })
  async createCheckout(
    @Request() req,
    @Body() body: { bookingId: string },
  ) {
    const booking = await this.bookingsService.findById(body.bookingId);

    if (booking.studentId !== req.user.id) {
      return { error: 'Unauthorized' };
    }

    const mentor = await this.mentorsService.findById(booking.mentorId);

    const session = await this.mockPaymentService.createCheckoutSession({
      mentorName: `${mentor.user.firstName} ${mentor.user.lastName}`,
      date: booking.date,
      startTime: booking.startTime,
      endTime: booking.endTime,
      amount: Number(booking.totalAmount),
      bookingId: booking.id,
      successUrl: `${process.env.FRONTEND_URL}/dashboard?payment=success&booking=${booking.id}`,
      cancelUrl: `${process.env.FRONTEND_URL}/dashboard?payment=cancelled`,
    });

    return { sessionId: session.sessionId, url: session.url };
  }

  @Post('confirm')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Confirm mock payment' })
  async confirmPayment(
    @Request() req,
    @Body() body: { bookingId: string },
  ) {
    const booking = await this.bookingsService.findById(body.bookingId);

    if (booking.studentId !== req.user.id) {
      return { error: 'Unauthorized' };
    }

    await this.bookingsService.updateStatus(booking.id, req.user.id, {
      status: BookingStatus.CONFIRMED,
    });

    return { success: true, message: 'Payment confirmed' };
  }
}
