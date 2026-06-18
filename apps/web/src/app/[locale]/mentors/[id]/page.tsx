'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { api, Mentor, Review, Booking } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function MentorProfilePage() {
  const params = useParams();
  const { user } = useAuth();
  const t = useTranslations('mentor');
  const [mentor, setMentor] = useState<Mentor | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState<{ startTime: string; endTime: string } | null>(null);
  const [bookingError, setBookingError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(false);

  useEffect(() => {
    fetchMentor();
  }, [params.id]);

  const fetchMentor = async () => {
    try {
      const response = await api.get<Mentor>(`/mentors/${params.id}`);
      setMentor(response.data);
    } catch (error) {
      console.error('Failed to fetch mentor:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBookSession = async () => {
    if (!selectedDate || !selectedSlot || !mentor || !user) return;

    setBookingError('');
    try {
      await api.post('/bookings', {
        mentorId: mentor.id,
        date: selectedDate,
        startTime: selectedSlot.startTime,
        endTime: selectedSlot.endTime,
      });
      setBookingSuccess(true);
      setSelectedDate('');
      setSelectedSlot(null);
    } catch (err: any) {
      setBookingError(err.response?.data?.message || t('errorGeneric'));
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!mentor) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">{t('notFound')}</p>
      </div>
    );
  }

  const availabilityByDay = mentor.availability.reduce((acc, slot) => {
    if (!acc[slot.dayOfWeek]) acc[slot.dayOfWeek] = [];
    acc[slot.dayOfWeek].push(slot);
    return acc;
  }, {} as Record<number, typeof mentor.availability>);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow p-8 mb-8">
          <div className="flex items-start">
            <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center">
              <span className="text-primary-600 font-semibold text-2xl">
                {mentor.user.firstName[0]}{mentor.user.lastName[0]}
              </span>
            </div>
            <div className="ml-6 flex-1">
              <h1 className="text-3xl font-bold text-gray-900">
                {mentor.user.firstName} {mentor.user.lastName}
              </h1>
              <div className="flex items-center mt-2 text-gray-600">
                <span className="text-yellow-500 text-lg">★</span>
                <span className="ml-1 font-medium">{Number(mentor.averageRating).toFixed(1)}</span>
                <span className="mx-2">·</span>
                <span>{mentor.totalSessions} {t('sessionsCompleted')}</span>
              </div>
              <p className="text-2xl font-bold text-primary-600 mt-2">
                ${Number(mentor.hourlyRate)}{t('perHour')}
              </p>
            </div>
          </div>

          {mentor.bio && (
            <div className="mt-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-2">{t('bio')}</h2>
              <p className="text-gray-600">{mentor.bio}</p>
            </div>
          )}

          <div className="mt-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">{t('subjects')}</h2>
            <div className="flex flex-wrap gap-2">
              {mentor.subjects.map((subject) => (
                <span
                  key={subject}
                  className="px-3 py-1 bg-primary-50 text-primary-700 rounded-full"
                >
                  {subject}
                </span>
              ))}
            </div>
          </div>
        </div>

        {user && user.id !== mentor.userId && (
          <div className="bg-white rounded-lg shadow p-8 mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">{t('bookSession')}</h2>

            {bookingSuccess && (
              <div className="bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded mb-4">
                {t('bookSessionSuccess')}
              </div>
            )}

            {bookingError && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded mb-4">
                {bookingError}
              </div>
            )}

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('selectDate')}
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  setSelectedSlot(null);
                }}
                min={new Date().toISOString().split('T')[0]}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
              />
            </div>

            {selectedDate && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('availableSlots')}
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {Object.entries(availabilityByDay).map(([day, slots]) => (
                    <div key={day}>
                      <p className="text-sm text-gray-500 mb-1">{DAYS[Number(day)]}</p>
                      {slots.map((slot) => (
                        <button
                          key={slot.id}
                          onClick={() => setSelectedSlot({ startTime: slot.startTime, endTime: slot.endTime })}
                          className={`w-full px-3 py-2 text-sm rounded-md mb-1 ${
                            selectedSlot?.startTime === slot.startTime
                              ? 'bg-primary-600 text-white'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          {slot.startTime} - {slot.endTime}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedDate && selectedSlot && (
              <button
                onClick={handleBookSession}
                className="w-full bg-primary-600 text-white py-3 rounded-md font-medium hover:bg-primary-700"
              >
                {t('bookFor')} - ${Number(mentor.hourlyRate)}
              </button>
            )}
          </div>
        )}

        <div className="bg-white rounded-lg shadow p-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            {t('reviewsTitle')} ({mentor.reviews?.length || 0})
          </h2>

          {!mentor.reviews || mentor.reviews.length === 0 ? (
            <p className="text-gray-500">{t('noReviews')}</p>
          ) : (
            <div className="space-y-4">
              {mentor.reviews.map((review) => (
                <div key={review.id} className="border-b border-gray-100 pb-4 last:border-0">
                  <div className="flex items-center mb-2">
                    <span className="text-yellow-500">{'★'.repeat(review.rating)}</span>
                    <span className="ml-2 text-sm text-gray-500">
                      {t('reviewedBy')} {review.student.firstName}
                    </span>
                  </div>
                  {review.comment && (
                    <p className="text-gray-600">{review.comment}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
