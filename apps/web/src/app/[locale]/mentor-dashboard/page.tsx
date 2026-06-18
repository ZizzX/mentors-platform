'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { api, Booking, Mentor } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-green-100 text-green-800',
  completed: 'bg-blue-100 text-blue-800',
  cancelled: 'bg-red-100 text-red-800',
};

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function MentorDashboardPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const t = useTranslations('dashboard.mentor');
  const [mentor, setMentor] = useState<Mentor | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'bookings' | 'availability' | 'profile'>('bookings');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    try {
      const mentorRes = await api.get<Mentor>('/mentors/me');
      setMentor(mentorRes.data);

      const bookingsRes = await api.get<Booking[]>(`/bookings/mentor/${mentorRes.data.id}`);
      setBookings(bookingsRes.data);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBookingStatus = async (bookingId: string, status: 'confirmed' | 'cancelled') => {
    try {
      await api.put(`/bookings/${bookingId}/status`, { status });
      fetchData();
    } catch (error) {
      console.error('Failed to update booking:', error);
    }
  };

  const handleCompleteBooking = async (bookingId: string) => {
    try {
      await api.put(`/bookings/${bookingId}/status`, { status: 'completed' });
      fetchData();
    } catch (error) {
      console.error('Failed to complete booking:', error);
    }
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!user || !mentor) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">{t('noMentorProfile')}</p>
          <a href="/become-mentor" className="text-primary-600 hover:text-primary-500">
            {t('becomeMentor')}
          </a>
        </div>
      </div>
    );
  }

  const pendingBookings = bookings.filter((b) => b.status === 'pending');
  const confirmedBookings = bookings.filter((b) => b.status === 'confirmed');
  const completedBookings = bookings.filter((b) => b.status === 'completed');
  const totalEarnings = completedBookings.reduce((sum, b) => sum + Number(b.totalAmount), 0);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{t('title')}</h1>
            <p className="mt-1 text-gray-600">{t('welcome', { name: user.firstName })}</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-primary-600">${totalEarnings}</p>
            <p className="text-sm text-gray-500">{t('totalEarnings')}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm text-gray-500">{t('pending')}</p>
            <p className="text-2xl font-bold text-yellow-600">{pendingBookings.length}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm text-gray-500">{t('upcoming')}</p>
            <p className="text-2xl font-bold text-green-600">{confirmedBookings.length}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm text-gray-500">{t('completed')}</p>
            <p className="text-2xl font-bold text-blue-600">{completedBookings.length}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm text-gray-500">{t('rating')}</p>
            <p className="text-2xl font-bold text-gray-900">
              ★ {Number(mentor.averageRating).toFixed(1)}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow mb-8">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {(['bookings', 'availability', 'profile'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm capitalize ${
                    activeTab === tab
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {tab}
                  {tab === 'bookings' && pendingBookings.length > 0 && (
                    <span className="ml-2 bg-yellow-100 text-yellow-800 text-xs px-2 py-0.5 rounded-full">
                      {pendingBookings.length}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'bookings' && (
              <div>
                <h2 className="text-lg font-semibold mb-4">{t('bookings.title')}</h2>

                {bookings.length === 0 ? (
                  <p className="text-gray-500">{t('bookings.noBookings')}</p>
                ) : (
                  <div className="space-y-4">
                    {bookings.map((booking) => (
                      <div key={booking.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="flex items-center space-x-3">
                              <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                                <span className="text-primary-600 font-medium text-sm">
                                  {booking.student.firstName[0]}{booking.student.lastName[0]}
                                </span>
                              </div>
                              <div>
                                <p className="font-medium text-gray-900">
                                  {booking.student.firstName} {booking.student.lastName}
                                </p>
                                <p className="text-sm text-gray-500">{booking.student.email}</p>
                              </div>
                            </div>
                            <div className="mt-3 ml-13">
                              <p className="text-sm text-gray-600">
                                <span className="font-medium">{t('bookings.date')}</span> {booking.date}
                              </p>
                              <p className="text-sm text-gray-600">
                                <span className="font-medium">{t('bookings.time')}</span> {booking.startTime} - {booking.endTime}
                              </p>
                              <p className="text-sm text-gray-600">
                                <span className="font-medium">{t('bookings.amount')}</span> ${booking.totalAmount}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center space-x-2">
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${STATUS_COLORS[booking.status]}`}>
                              {booking.status}
                            </span>
                          </div>
                        </div>

                        {booking.status === 'pending' && (
                          <div className="mt-4 flex space-x-2">
                            <button
                              onClick={() => handleBookingStatus(booking.id, 'confirmed')}
                              className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700"
                            >
                              {t('bookings.accept')}
                            </button>
                            <button
                              onClick={() => handleBookingStatus(booking.id, 'cancelled')}
                              className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-md hover:bg-red-700"
                            >
                              {t('bookings.decline')}
                            </button>
                          </div>
                        )}

                        {booking.status === 'confirmed' && (
                          <div className="mt-4">
                            <button
                              onClick={() => handleCompleteBooking(booking.id)}
                              className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700"
                            >
                              {t('bookings.markCompleted')}
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'availability' && (
              <div>
                <h2 className="text-lg font-semibold mb-4">{t('availability.title')}</h2>

                {mentor.availability.length === 0 ? (
                  <p className="text-gray-500">{t('availability.noSlots')}</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {mentor.availability.map((slot) => (
                      <div key={slot.id} className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
                        <div>
                          <p className="font-medium text-gray-900">{DAYS[slot.dayOfWeek]}</p>
                          <p className="text-sm text-gray-600">{slot.startTime} - {slot.endTime}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-800">
                    {t('availability.contactSupport')}
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'profile' && (
              <div>
                <h2 className="text-lg font-semibold mb-4">{t('profile.title')}</h2>

                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">{t('profile.bio')}</label>
                    <p className="mt-1 text-gray-900">{mentor.bio || t('profile.noBio')}</p>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-500">{t('profile.hourlyRate')}</label>
                    <p className="mt-1 text-gray-900">${Number(mentor.hourlyRate)}/hour</p>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-500">{t('profile.subjects')}</label>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {mentor.subjects.map((subject) => (
                        <span key={subject} className="px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-sm">
                          {subject}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-500">{t('profile.stats')}</label>
                    <div className="mt-2 grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-2xl font-bold text-gray-900">{mentor.totalSessions}</p>
                        <p className="text-sm text-gray-500">{t('profile.totalSessions')}</p>
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-gray-900">★ {Number(mentor.averageRating).toFixed(1)}</p>
                        <p className="text-sm text-gray-500">{t('profile.averageRating')}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
