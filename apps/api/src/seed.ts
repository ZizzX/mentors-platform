import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User, UserRole } from './modules/users/entities/user.entity';
import { Mentor } from './modules/mentors/entities/mentor.entity';
import { Availability } from './modules/mentors/entities/availability.entity';
import { Booking } from './modules/bookings/entities/booking.entity';
import { Review } from './modules/reviews/entities/review.entity';

const dataSource = new DataSource({
  type: 'postgres',
  host: 'localhost',
  port: 5433,
  username: 'postgres',
  password: 'postgres',
  database: 'mentors_platform',
  entities: [User, Mentor, Availability, Booking, Review],
  synchronize: true,
});

const MENTORS_DATA = [
  {
    user: { email: 'alice@mentors.com', firstName: 'Alice', lastName: 'Johnson' },
    mentor: {
      bio: 'Senior Frontend Engineer with 8 years of experience in React, TypeScript, and Next.js. Former tech lead at a Series B startup. Passionate about teaching clean code and architecture patterns.',
      hourlyRate: 75,
      subjects: ['React', 'TypeScript', 'Next.js', 'System Design'],
    },
    availability: [
      { dayOfWeek: 1, startTime: '09:00', endTime: '17:00' },
      { dayOfWeek: 3, startTime: '09:00', endTime: '17:00' },
      { dayOfWeek: 5, startTime: '09:00', endTime: '13:00' },
    ],
  },
  {
    user: { email: 'bob@mentors.com', firstName: 'Bob', lastName: 'Williams' },
    mentor: {
      bio: 'Full-stack developer specializing in Node.js and PostgreSQL. 10+ years building scalable APIs and microservices. AWS Certified Solutions Architect.',
      hourlyRate: 85,
      subjects: ['Node.js', 'PostgreSQL', 'AWS', 'Docker', 'Microservices'],
    },
    availability: [
      { dayOfWeek: 2, startTime: '10:00', endTime: '18:00' },
      { dayOfWeek: 4, startTime: '10:00', endTime: '18:00' },
      { dayOfWeek: 6, startTime: '10:00', endTime: '14:00' },
    ],
  },
  {
    user: { email: 'carol@mentors.com', firstName: 'Carol', lastName: 'Davis' },
    mentor: {
      bio: 'ML Engineer and Python expert. Worked at FAANG companies on recommendation systems. I can help you get from zero to production-ready ML projects.',
      hourlyRate: 95,
      subjects: ['Python', 'Machine Learning', 'Data Science', 'TensorFlow'],
    },
    availability: [
      { dayOfWeek: 1, startTime: '14:00', endTime: '20:00' },
      { dayOfWeek: 3, startTime: '14:00', endTime: '20:00' },
      { dayOfWeek: 5, startTime: '14:00', endTime: '18:00' },
    ],
  },
  {
    user: { email: 'david@mentors.com', firstName: 'David', lastName: 'Martinez' },
    mentor: {
      bio: 'DevOps and Platform Engineer. Kubernetes contributor. I teach CI/CD, infrastructure as code, and cloud-native development.',
      hourlyRate: 90,
      subjects: ['DevOps', 'Kubernetes', 'CI/CD', 'Terraform', 'Go'],
    },
    availability: [
      { dayOfWeek: 2, startTime: '08:00', endTime: '16:00' },
      { dayOfWeek: 4, startTime: '08:00', endTime: '16:00' },
    ],
  },
  {
    user: { email: 'emma@mentors.com', firstName: 'Emma', lastName: 'Brown' },
    mentor: {
      bio: 'UI/UX Designer turned Frontend Developer. I bridge the gap between design and code. Expert in CSS, animations, and design systems.',
      hourlyRate: 65,
      subjects: ['CSS', 'JavaScript', 'React', 'Figma', 'Design Systems'],
    },
    availability: [
      { dayOfWeek: 1, startTime: '10:00', endTime: '18:00' },
      { dayOfWeek: 3, startTime: '10:00', endTime: '18:00' },
      { dayOfWeek: 5, startTime: '10:00', endTime: '16:00' },
    ],
  },
  {
    user: { email: 'frank@mentors.com', firstName: 'Frank', lastName: 'Garcia' },
    mentor: {
      bio: 'Systems programmer with deep C++ and Rust expertise. Worked on high-frequency trading systems. Love teaching algorithms and performance optimization.',
      hourlyRate: 110,
      subjects: ['C++', 'Rust', 'Algorithms', 'System Design', 'Performance'],
    },
    availability: [
      { dayOfWeek: 2, startTime: '12:00', endTime: '20:00' },
      { dayOfWeek: 4, startTime: '12:00', endTime: '20:00' },
      { dayOfWeek: 6, startTime: '10:00', endTime: '16:00' },
    ],
  },
];

async function seed() {
  await dataSource.initialize();
  console.log('Database connected');

  const userRepo = dataSource.getRepository(User);
  const mentorRepo = dataSource.getRepository(Mentor);
  const availRepo = dataSource.getRepository(Availability);

  const password = await bcrypt.hash('mentor123', 10);

  // Create admin user
  const existingAdmin = await userRepo.findOne({ where: { email: 'admin@mentors.com' } });
  if (!existingAdmin) {
    const adminPassword = await bcrypt.hash('admin123', 10);
    const admin = userRepo.create({
      email: 'admin@mentors.com',
      password: adminPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: UserRole.ADMIN,
    });
    await userRepo.save(admin);
    console.log('Admin user created: admin@mentors.com / admin123');
  } else {
    console.log('Skipping admin@mentors.com (already exists)');
  }

  for (const data of MENTORS_DATA) {
    const existingUser = await userRepo.findOne({ where: { email: data.user.email } });
    if (existingUser) {
      console.log(`Skipping ${data.user.email} (already exists)`);
      continue;
    }

    const user = userRepo.create({
      ...data.user,
      password,
      role: UserRole.MENTOR,
    });
    await userRepo.save(user);

    const mentor = mentorRepo.create({
      ...data.mentor,
      userId: user.id,
    });
    await mentorRepo.save(mentor);

    const availabilities = data.availability.map((a) =>
      availRepo.create({ ...a, mentorId: mentor.id }),
    );
    await availRepo.save(availabilities);

    console.log(`Created mentor: ${data.user.firstName} ${data.user.lastName}`);
  }

  console.log('Seed complete!');
  await dataSource.destroy();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
