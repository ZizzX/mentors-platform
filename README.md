# Mentors Platform

A full-stack platform for connecting students with mentors for personalized learning sessions.

## Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript, Tailwind CSS, React Query
- **Backend**: NestJS, TypeORM, JWT, Swagger
- **Database**: PostgreSQL 15, Redis 7
- **Payments**: Stripe
- **Infrastructure**: Docker, Turborepo

## Getting Started

### Prerequisites

- Node.js 18+
- Docker & Docker Compose
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd mentors-platform
```

2. Install dependencies:
```bash
npm install
```

3. Start the database:
```bash
docker-compose up -d
```

4. Set up environment variables:
```bash
cp apps/api/.env.example apps/api/.env
# Edit .env with your configuration
```

5. Start the development server:
```bash
npm run dev
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- API Documentation: http://localhost:3001/api/docs

## Features

### For Students
- Browse and search mentors by subject, price, and rating
- View mentor profiles and availability
- Book tutoring sessions
- Leave reviews and ratings
- View booking history

### For Mentors
- Create and manage mentor profile
- Set hourly rates and subjects
- Manage availability schedule
- View and accept bookings
- Track earnings and reviews

### For Admins
- Manage users and mentors
- View platform statistics
- Moderate reviews

## Project Structure

```
mentors-platform/
├── apps/
│   ├── web/                  # Next.js frontend
│   └── api/                  # NestJS backend
├── packages/
│   └── shared/               # Shared types and utilities
├── docker-compose.yml
├── turbo.json
└── package.json
```

## API Documentation

Once the backend is running, visit http://localhost:3001/api/docs for Swagger documentation.

## Development

### Available Scripts

- `npm run dev` - Start both frontend and backend in development mode
- `npm run build` - Build all packages
- `npm run lint` - Lint all packages
- `npm run db:migrate` - Run database migrations
- `npm run db:generate` - Generate new migration

### Code Style

This project uses ESLint and Prettier for code formatting. Run `npm run lint` to check for issues.

## License

MIT
