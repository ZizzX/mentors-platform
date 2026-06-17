import { Module } from '@nestjs/common';
import { MockPaymentService } from './mock-payment.service';
import { PaymentsController } from './payments.controller';
import { BookingsModule } from '../bookings/bookings.module';
import { MentorsModule } from '../mentors/mentors.module';

@Module({
  imports: [BookingsModule, MentorsModule],
  controllers: [PaymentsController],
  providers: [MockPaymentService],
  exports: [MockPaymentService],
})
export class StripeModule {}
