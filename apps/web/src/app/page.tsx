import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-8 text-center">
          Welcome to Mentors Platform
        </h1>
        <p className="text-xl text-gray-600 text-center mb-12">
          Find your perfect mentor and accelerate your learning journey
        </p>

        <div className="grid md:grid-cols-2 gap-8">
          <Link
            href="/mentors"
            className="block p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow"
          >
            <h2 className="text-2xl font-semibold mb-4 text-primary-600">
              Browse Mentors
            </h2>
            <p className="text-gray-600">
              Discover experienced mentors across various subjects and schedule
              your first session.
            </p>
          </Link>

          <Link
            href="/auth/register"
            className="block p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow"
          >
            <h2 className="text-2xl font-semibold mb-4 text-primary-600">
              Become a Mentor
            </h2>
            <p className="text-gray-600">
              Share your expertise, set your schedule, and earn by helping others
              learn.
            </p>
          </Link>
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/mentors"
            className="inline-block px-8 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            Get Started
          </Link>
        </div>
      </div>
    </main>
  );
}
