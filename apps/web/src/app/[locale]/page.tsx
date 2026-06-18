import Link from 'next/link';
import { useTranslations } from 'next-intl';

export default function Home() {
  const t = useTranslations('home');

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-8 text-center">
          {t('title')}
        </h1>
        <p className="text-xl text-gray-600 text-center mb-12">
          {t('subtitle')}
        </p>

        <div className="grid md:grid-cols-2 gap-8">
          <Link
            href="/mentors"
            className="block p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow"
          >
            <h2 className="text-2xl font-semibold mb-4 text-primary-600">
              {t('browseMentors')}
            </h2>
            <p className="text-gray-600">
              {t('browseMentorsDesc')}
            </p>
          </Link>

          <Link
            href="/auth/register"
            className="block p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow"
          >
            <h2 className="text-2xl font-semibold mb-4 text-primary-600">
              {t('becomeMentor')}
            </h2>
            <p className="text-gray-600">
              {t('becomeMentorDesc')}
            </p>
          </Link>
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/mentors"
            className="inline-block px-8 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            {t('getStarted')}
          </Link>
        </div>
      </div>
    </main>
  );
}
