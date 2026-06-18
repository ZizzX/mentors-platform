'use client';

import { useState } from 'react';
import {
  Table,
  TextInput,
  Stack,
  Title,
  ActionIcon,
  Loader,
  Badge,
  Group,
  Text,
} from '@mantine/core';
import { IconSearch, IconTrash, IconEdit } from '@tabler/icons-react';
import { useTranslations } from 'next-intl';
import { useAdminMentors, deleteMentor } from '../../api/admin-api';
import { useRouter } from 'next/navigation';
import { modals } from '@mantine/modals';

export function MentorsPage() {
  const t = useTranslations('admin.mentors');
  const tCommon = useTranslations('common');
  const router = useRouter();
  const [search, setSearch] = useState('');
  const { data: mentors, isLoading, mutate } = useAdminMentors(search || undefined);

  const handleDelete = (id: string) => {
    modals.openConfirmModal({
      title: tCommon('delete'),
      children: <div>Are you sure you want to delete this mentor?</div>,
      labels: { confirm: tCommon('delete'), cancel: tCommon('cancel') },
      confirmProps: { color: 'red' },
      onConfirm: async () => {
        await deleteMentor(id);
        mutate();
      },
    });
  };

  if (isLoading) return <Loader />;

  return (
    <Stack gap="md">
      <Title order={2}>{t('title')}</Title>

      <TextInput
        placeholder={t('search')}
        leftSection={<IconSearch size={16} />}
        value={search}
        onChange={(e) => setSearch(e.currentTarget.value)}
      />

      <Table striped highlightOnHover>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>{t('columns.name')}</Table.Th>
            <Table.Th>{t('columns.rate')}</Table.Th>
            <Table.Th>{t('columns.subjects')}</Table.Th>
            <Table.Th>{t('columns.rating')}</Table.Th>
            <Table.Th>{t('columns.actions')}</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {mentors?.map((mentor) => (
            <Table.Tr key={mentor.id}>
              <Table.Td>
                {mentor.user.firstName} {mentor.user.lastName}
              </Table.Td>
              <Table.Td>${mentor.hourlyRate}/hr</Table.Td>
              <Table.Td>
                {mentor.subjects.map((s) => (
                  <Badge key={s} mr={4}>
                    {s}
                  </Badge>
                ))}
              </Table.Td>
              <Table.Td>{Number(mentor.averageRating).toFixed(1)}</Table.Td>
              <Table.Td>
                <Group gap="xs">
                  <ActionIcon
                    variant="subtle"
                    color="blue"
                    onClick={() => router.push(`/admin/mentors/${mentor.id}`)}
                  >
                    <IconEdit size={16} />
                  </ActionIcon>
                  <ActionIcon
                    variant="subtle"
                    color="red"
                    onClick={() => handleDelete(mentor.id)}
                  >
                    <IconTrash size={16} />
                  </ActionIcon>
                </Group>
              </Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>

      {mentors && mentors.length === 0 && (
        <Text c="dimmed" ta="center" py="md">
          {tCommon('noResults')}
        </Text>
      )}
    </Stack>
  );
}
