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
