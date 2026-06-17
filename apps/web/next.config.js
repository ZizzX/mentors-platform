/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@mentors-platform/shared'],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'avatars.githubusercontent.com',
      },
    ],
  },
};

module.exports = nextConfig;
