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
