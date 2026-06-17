import { Injectable } from '@nestjs/common';

@Injectable()
export class MockPaymentService {
  async createCheckoutSession(params: {
    mentorName: string;
    date: string;
    startTime: string;
    endTime: string;
    amount: number;
    bookingId: string;
    successUrl: string;
    cancelUrl: string;
  }): Promise<{ sessionId: string; url: string }> {
    const sessionId = `mock_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const url = `${params.successUrl}&session_id=${sessionId}`;
    return { sessionId, url };
  }
}
