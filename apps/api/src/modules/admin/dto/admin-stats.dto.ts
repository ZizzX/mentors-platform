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
