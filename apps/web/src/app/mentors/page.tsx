'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { api, Mentor } from '@/lib/api';
import { useTranslations } from 'next-intl';

const SUBJECTS = [
  'JavaScript', 'TypeScript', 'React', 'Node.js', 'Python',
  'Java', 'C++', 'Go', 'Rust', 'SQL', 'DevOps', 'System Design',
];

export default function MentorsPage() {
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const t = useTranslations('mentors');

  useEffect(() => {
    fetchMentors();
  }, [selectedSubject, maxPrice]);

  const fetchMentors = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedSubject) params.append('subject', selectedSubject);
      if (maxPrice) params.append('maxPrice', maxPrice);

      const response = await api.get<Mentor[]>(`/mentors?${params.toString()}`);
      setMentors(response.data);
    } catch (error) {
      console.error('Failed to fetch mentors:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">{t('title')}</h1>

        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('filter.subject')}
              </label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="">All subjects</option>
                {SUBJECTS.map((subject) => (
                  <option key={subject} value={subject}>
                    {subject}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('filter.maxRate')}
              </label>
              <input
                type="number"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="No limit"
                min="0"
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div className="flex items-end">
              <button
                onClick={fetchMentors}
                className="w-full bg-primary-600 text-white px-4 py-2 rounded-md font-medium hover:bg-primary-700"
              >
                Search
              </button>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading mentors...</p>
          </div>
        ) : mentors.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <p className="text-gray-600">No mentors found matching your criteria.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {mentors.map((mentor) => (
              <Link
                key={mentor.id}
                href={`/mentors/${mentor.id}`}
                className="block bg-white rounded-lg shadow hover:shadow-lg transition-shadow p-6"
              >
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                    <span className="text-primary-600 font-semibold text-lg">
                      {mentor.user.firstName[0]}{mentor.user.lastName[0]}
                    </span>
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {mentor.user.firstName} {mentor.user.lastName}
                    </h3>
                    <div className="flex items-center text-sm text-gray-500">
                      <span className="text-yellow-500">★</span>
                      <span className="ml-1">{Number(mentor.averageRating).toFixed(1)}</span>
                      <span className="mx-1">·</span>
                      <span>{mentor.totalSessions} {t('card.sessions')}</span>
                    </div>
                  </div>
                </div>

                {mentor.bio && (
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">{mentor.bio}</p>
                )}

                <div className="flex flex-wrap gap-2 mb-4">
                  {mentor.subjects.slice(0, 3).map((subject) => (
                    <span
                      key={subject}
                      className="px-2 py-1 bg-primary-50 text-primary-700 text-xs rounded-full"
                    >
                      {subject}
                    </span>
                  ))}
                  {mentor.subjects.length > 3 && (
                    <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                      +{mentor.subjects.length - 3}
                    </span>
                  )}
                </div>

                <div className="text-lg font-semibold text-primary-600">
                  ${Number(mentor.hourlyRate)}{t('card.perHour')}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
