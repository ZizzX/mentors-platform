'use client';

import { useState } from 'react';
import {
  Table,
  Select,
  Stack,
  Title,
  ActionIcon,
  Loader,
  Badge,
} from '@mantine/core';
import { IconX, IconCheck } from '@tabler/icons-react';
import { useTranslations } from 'next-intl';
import { useAdminBookings, cancelBookingAdmin, updateBookingStatus } from '../../api/admin-api';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';

const statusColors: Record<string, string> = {
  pending: 'yellow',
  confirmed: 'green',
  completed: 'blue',
  cancelled: 'red',
};

export function BookingsPage() {
  const t = useTranslations('admin.bookings');
  const tStatus = useTranslations('booking.status');
  const [status, setStatus] = useState<string | null>(null);
  const { data: bookings, isLoading, mutate } = useAdminBookings(status || undefined);

  const handleCancel = (id: string) => {
    modals.openConfirmModal({
      title: t('title'),
      children: <div>Are you sure you want to cancel this booking? A refund will be processed.</div>,
      labels: { confirm: tStatus('cancelled'), cancel: 'Keep' },
      confirmProps: { color: 'red' },
      onConfirm: async () => {
        await cancelBookingAdmin(id);
        notifications.show({ message: 'Booking cancelled', color: 'green' });
        mutate();
      },
    });
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    await updateBookingStatus(id, newStatus);
    notifications.show({ message: 'Status updated', color: 'green' });
    mutate();
  };

  if (isLoading) return <Loader />;

  return (
    <Stack gap="md">
      <Title order={2}>{t('title')}</Title>

      <Select
        placeholder={t('filterStatus')}
        data={[
          { value: 'pending', label: tStatus('pending') },
          { value: 'confirmed', label: tStatus('confirmed') },
          { value: 'completed', label: tStatus('completed') },
          { value: 'cancelled', label: tStatus('cancelled') },
        ]}
        value={status}
        onChange={setStatus}
        clearable
      />

      <Table striped highlightOnHover>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>{t('columns.student')}</Table.Th>
            <Table.Th>{t('columns.mentor')}</Table.Th>
            <Table.Th>{t('columns.date')}</Table.Th>
            <Table.Th>{t('columns.time')}</Table.Th>
            <Table.Th>{t('columns.amount')}</Table.Th>
            <Table.Th>{t('columns.status')}</Table.Th>
            <Table.Th>{t('columns.actions')}</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {bookings?.map((booking) => (
            <Table.Tr key={booking.id}>
              <Table.Td>{booking.student.firstName} {booking.student.lastName}</Table.Td>
              <Table.Td>{booking.mentor.user.firstName} {booking.mentor.user.lastName}</Table.Td>
              <Table.Td>{booking.date}</Table.Td>
              <Table.Td>{booking.startTime} - {booking.endTime}</Table.Td>
              <Table.Td>${Number(booking.totalAmount).toFixed(2)}</Table.Td>
              <Table.Td>
                <Badge color={statusColors[booking.status]}>{booking.status}</Badge>
              </Table.Td>
              <Table.Td>
                {booking.status !== 'cancelled' && booking.status !== 'completed' && (
                  <>
                    <ActionIcon variant="subtle" color="green" onClick={() => handleStatusChange(booking.id, 'confirmed')}>
                      <IconCheck size={16} />
                    </ActionIcon>
                    <ActionIcon variant="subtle" color="red" onClick={() => handleCancel(booking.id)}>
                      <IconX size={16} />
                    </ActionIcon>
                  </>
                )}
              </Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </Stack>
  );
}
