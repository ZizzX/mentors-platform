'use client';

import { useState } from 'react';
import {
  Table,
  TextInput,
  Select,
  Button,
  Stack,
  Title,
  ActionIcon,
  Loader,
  Text,
  Group,
  Badge,
  Pagination,
} from '@mantine/core';
import { IconSearch, IconTrash, IconEdit } from '@tabler/icons-react';
import { useAdminUsers, deleteUser } from '../../api/admin-api';
import { useRouter } from 'next/navigation';
import { modals } from '@mantine/modals';

export function UsersPage() {
  const router = useRouter();
  const [role, setRole] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const { data: users, isLoading, mutate } = useAdminUsers(role || undefined, search || undefined);

  const handleDelete = (id: string) => {
    modals.openConfirmModal({
      title: 'Delete User',
      children: <Text>Are you sure you want to delete this user?</Text>,
      labels: { confirm: 'Delete', cancel: 'Cancel' },
      confirmProps: { color: 'red' },
      onConfirm: async () => {
        await deleteUser(id);
        mutate();
      },
    });
  };

  if (isLoading) return <Loader />;

  return (
    <Stack gap="md">
      <Title order={2}>Users Management</Title>

      <Group>
        <TextInput
          placeholder="Search by name..."
          leftSection={<IconSearch size={16} />}
          value={search}
          onChange={(e) => setSearch(e.currentTarget.value)}
        />
        <Select
          placeholder="Filter by role"
          data={[
            { value: 'student', label: 'Student' },
            { value: 'mentor', label: 'Mentor' },
            { value: 'admin', label: 'Admin' },
          ]}
          value={role}
          onChange={setRole}
          clearable
        />
      </Group>

      <Table striped highlightOnHover>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Name</Table.Th>
            <Table.Th>Email</Table.Th>
            <Table.Th>Role</Table.Th>
            <Table.Th>Created</Table.Th>
            <Table.Th>Actions</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {users?.map((user) => (
            <Table.Tr key={user.id}>
              <Table.Td>{user.firstName} {user.lastName}</Table.Td>
              <Table.Td>{user.email}</Table.Td>
              <Table.Td>
                <Badge
                  color={
                    user.role === 'admin'
                      ? 'red'
                      : user.role === 'mentor'
                      ? 'blue'
                      : 'green'
                  }
                >
                  {user.role}
                </Badge>
              </Table.Td>
              <Table.Td>{new Date(user.createdAt).toLocaleDateString()}</Table.Td>
              <Table.Td>
                <Group gap="xs">
                  <ActionIcon
                    variant="subtle"
                    color="blue"
                    onClick={() => router.push(`/admin/users/${user.id}`)}
                  >
                    <IconEdit size={16} />
                  </ActionIcon>
                  <ActionIcon
                    variant="subtle"
                    color="red"
                    onClick={() => handleDelete(user.id)}
                  >
                    <IconTrash size={16} />
                  </ActionIcon>
                </Group>
              </Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>

      {users && users.length === 0 && (
        <Text c="dimmed" ta="center" py="md">
          No users found
        </Text>
      )}
    </Stack>
  );
}
