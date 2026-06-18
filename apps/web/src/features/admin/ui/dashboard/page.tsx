'use client';

import { SimpleGrid, Paper, Title, Text, Stack, Loader } from '@mantine/core';
import {
  IconUsers,
  IconSchool,
  IconCalendar,
  IconCurrencyDollar,
} from '@tabler/icons-react';
import { useTranslations } from 'next-intl';
import { useAdminStats, useAdminTrends, useAdminPopularSubjects } from '../../api/admin-api';

function StatCard({ title, value, icon: Icon }: { title: string; value: string | number; icon: any }) {
  return (
    <Paper p="md" withBorder>
      <Stack gap="xs">
        <Icon size={24} color="blue" />
        <Text size="xl" fw={700}>{value}</Text>
        <Text size="sm" c="dimmed">{title}</Text>
      </Stack>
    </Paper>
  );
}

export function DashboardPage() {
  const t = useTranslations('admin.dashboard');
  const { data: stats, isLoading: statsLoading } = useAdminStats();
  const { data: trends, isLoading: trendsLoading } = useAdminTrends();
  const { data: subjects, isLoading: subjectsLoading } = useAdminPopularSubjects();

  if (statsLoading || trendsLoading || subjectsLoading) {
    return <Loader />;
  }

  return (
    <Stack gap="md">
      <Title order={2}>{t('title')}</Title>

      <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }}>
        <StatCard title={t('totalUsers')} value={stats?.totalUsers || 0} icon={IconUsers} />
        <StatCard title={t('totalMentors')} value={stats?.totalMentors || 0} icon={IconSchool} />
        <StatCard title={t('totalBookings')} value={stats?.totalBookings || 0} icon={IconCalendar} />
        <StatCard title={t('totalRevenue')} value={`$${stats?.totalRevenue?.toFixed(2) || '0.00'}`} icon={IconCurrencyDollar} />
      </SimpleGrid>

      <SimpleGrid cols={{ base: 1, lg: 2 }}>
        <Paper p="md" withBorder>
          <Title order={4} mb="md">{t('recentBookings')}</Title>
          {trends?.slice(0, 6).map((trend) => (
            <div key={trend.month}>
              <Text size="sm">{trend.month}: {trend.bookings} bookings, ${trend.revenue.toFixed(2)}</Text>
            </div>
          ))}
        </Paper>

        <Paper p="md" withBorder>
          <Title order={4} mb="md">Popular Subjects</Title>
          {subjects?.map((subject) => (
            <div key={subject.subject}>
              <Text size="sm">{subject.subject}: {subject.count} mentors</Text>
            </div>
          ))}
        </Paper>
      </SimpleGrid>
    </Stack>
  );
}
