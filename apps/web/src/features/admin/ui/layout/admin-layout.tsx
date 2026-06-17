'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Paper, NavLink, Stack, Title } from '@mantine/core';
import {
  IconDashboard,
  IconUsers,
  IconSchool,
  IconCalendar,
} from '@tabler/icons-react';

const navItems = [
  { label: 'Dashboard', href: '/admin', icon: IconDashboard },
  { label: 'Users', href: '/admin/users', icon: IconUsers },
  { label: 'Mentors', href: '/admin/mentors', icon: IconSchool },
  { label: 'Bookings', href: '/admin/bookings', icon: IconCalendar },
];

interface AdminLayoutProps {
  children: ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const pathname = usePathname();

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Paper w={250} p="md" withBorder>
        <Title order={4} mb="md">Admin Panel</Title>
        <Stack>
          {navItems.map((item) => (
            <NavLink
              key={item.href}
              component={Link}
              href={item.href}
              label={item.label}
              leftSection={<item.icon size={20} />}
              active={pathname === item.href}
            />
          ))}
        </Stack>
      </Paper>
      <main style={{ flex: 1, padding: '1rem' }}>
        {children}
      </main>
    </div>
  );
}
