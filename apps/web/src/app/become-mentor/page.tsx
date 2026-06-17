'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

const SUBJECTS = [
  'JavaScript', 'TypeScript', 'React', 'Next.js', 'Node.js',
  'Python', 'Java', 'C++', 'Go', 'Rust', 'SQL', 'DevOps',
  'Machine Learning', 'Data Science', 'System Design', 'CSS',
  'Docker', 'Kubernetes', 'AWS', 'Figma', 'Algorithms',
];

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

interface TimeSlot {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}

export default function BecomeMentorPage() {
  const { user } = useAuth();
  const router = useRouter();

  const [bio, setBio] = useState('');
  const [hourlyRate, setHourlyRate] = useState('');
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [availability, setAvailability] = useState<TimeSlot[]>([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState(1);

  const toggleSubject = (subject: string) => {
    setSelectedSubjects((prev) =>
      prev.includes(subject)
        ? prev.filter((s) => s !== subject)
        : [...prev, subject]
    );
  };

  const addSlot = () => {
    setAvailability((prev) => [
      ...prev,
      { dayOfWeek: 1, startTime: '09:00', endTime: '17:00' },
    ]);
  };

  const updateSlot = (index: number, field: keyof TimeSlot, value: string | number) => {
    setAvailability((prev) =>
      prev.map((slot, i) => (i === index ? { ...slot, [field]: value } : slot))
    );
  };

  const removeSlot = (index: number) => {
    setAvailability((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!user) return;
    setError('');

    if (selectedSubjects.length === 0) {
      setError('Please select at least one subject');
      return;
    }

    if (!hourlyRate || Number(hourlyRate) < 10) {
      setError('Hourly rate must be at least $10');
      return;
    }

    setIsLoading(true);
    try {
      const response = await api.post('/mentors', {
        bio,
        hourlyRate: Number(hourlyRate),
        subjects: selectedSubjects,
      });

      for (const slot of availability) {
        await api.post('/mentors/me/availability', slot);
      }

      router.push('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create mentor profile');
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    router.push('/auth/login');
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-2xl mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Become a Mentor</h1>
          <p className="mt-2 text-gray-600">
            Share your expertise and earn by helping others learn
          </p>
        </div>

        <div className="flex justify-center mb-8">
          <div className="flex items-center space-x-4">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    step >= s
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {s}
                </div>
                {s < 3 && (
                  <div
                    className={`w-12 h-1 ${
                      step > s ? 'bg-primary-600' : 'bg-gray-200'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-8">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded mb-6">
              {error}
            </div>
          )}

          {step === 1 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">About You</h2>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bio
                </label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={4}
                  placeholder="Tell students about your experience, teaching style, and what makes you a great mentor..."
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                />
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Hourly Rate ($)
                </label>
                <input
                  type="number"
                  value={hourlyRate}
                  onChange={(e) => setHourlyRate(e.target.value)}
                  min="10"
                  placeholder="50"
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                />
                <p className="mt-1 text-sm text-gray-500">Minimum $10/hour</p>
              </div>

              <button
                onClick={() => setStep(2)}
                className="w-full bg-primary-600 text-white py-2 px-4 rounded-md font-medium hover:bg-primary-700"
              >
                Next: Select Subjects
              </button>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">Your Subjects</h2>
              <p className="text-gray-600 mb-4">Select the subjects you can teach</p>

              <div className="flex flex-wrap gap-2 mb-6">
                {SUBJECTS.map((subject) => (
                  <button
                    key={subject}
                    onClick={() => toggleSubject(subject)}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                      selectedSubjects.includes(subject)
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {subject}
                  </button>
                ))}
              </div>

              <p className="text-sm text-gray-500 mb-6">
                Selected: {selectedSubjects.length} subject(s)
              </p>

              <div className="flex space-x-4">
                <button
                  onClick={() => setStep(1)}
                  className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded-md font-medium hover:bg-gray-50"
                >
                  Back
                </button>
                <button
                  onClick={() => setStep(3)}
                  disabled={selectedSubjects.length === 0}
                  className="flex-1 bg-primary-600 text-white py-2 px-4 rounded-md font-medium hover:bg-primary-700 disabled:opacity-50"
                >
                  Next: Set Availability
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">Availability</h2>
              <p className="text-gray-600 mb-4">Set your available time slots</p>

              <div className="space-y-4 mb-6">
                {availability.map((slot, index) => (
                  <div key={index} className="flex items-center space-x-3 bg-gray-50 p-3 rounded-lg">
                    <select
                      value={slot.dayOfWeek}
                      onChange={(e) => updateSlot(index, 'dayOfWeek', Number(e.target.value))}
                      className="border border-gray-300 rounded-md px-3 py-2 text-sm"
                    >
                      {DAYS.map((day, i) => (
                        <option key={i} value={i}>{day}</option>
                      ))}
                    </select>

                    <input
                      type="time"
                      value={slot.startTime}
                      onChange={(e) => updateSlot(index, 'startTime', e.target.value)}
                      className="border border-gray-300 rounded-md px-3 py-2 text-sm"
                    />

                    <span className="text-gray-500">to</span>

                    <input
                      type="time"
                      value={slot.endTime}
                      onChange={(e) => updateSlot(index, 'endTime', e.target.value)}
                      className="border border-gray-300 rounded-md px-3 py-2 text-sm"
                    />

                    <button
                      onClick={() => removeSlot(index)}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>

              <button
                onClick={addSlot}
                className="w-full border-2 border-dashed border-gray-300 rounded-md py-3 text-gray-600 hover:border-primary-500 hover:text-primary-600 mb-6"
              >
                + Add Time Slot
              </button>

              <div className="flex space-x-4">
                <button
                  onClick={() => setStep(2)}
                  className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded-md font-medium hover:bg-gray-50"
                >
                  Back
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={isLoading}
                  className="flex-1 bg-primary-600 text-white py-2 px-4 rounded-md font-medium hover:bg-primary-700 disabled:opacity-50"
                >
                  {isLoading ? 'Creating Profile...' : 'Become a Mentor'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
