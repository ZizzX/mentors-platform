export enum UserRole {
  STUDENT = 'student',
  MENTOR = 'mentor',
  ADMIN = 'admin',
}

export enum BookingStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  avatar?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Mentor {
  id: string;
  bio?: string;
  hourlyRate: number;
  subjects: string[];
  totalSessions: number;
  averageRating: number;
  user: User;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Booking {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  status: BookingStatus;
  totalAmount: number;
  student: User;
  studentId: string;
  mentor: Mentor;
  mentorId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Review {
  id: string;
  rating: number;
  comment?: string;
  student: User;
  studentId: string;
  mentor: Mentor;
  mentorId: string;
  createdAt: Date;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
}
