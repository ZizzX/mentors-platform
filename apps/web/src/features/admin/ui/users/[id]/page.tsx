'use client';

import { useRouter, useParams } from 'next/navigation';
import {
  Paper,
  Title,
  TextInput,
  Select,
  Button,
  Stack,
  Loader,
  Group,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { useAdminUser, updateUser } from '../../../api/admin-api';
import { notifications } from '@mantine/notifications';
import { AdminUser } from '../../../model/types';

export function UserDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const { data: user, isLoading, mutate } = useAdminUser(id);

  const form = useForm({
    initialValues: {
      firstName: '',
      lastName: '',
      email: '',
      role: 'student' as string,
    },
  });

  if (isLoading) return <Loader />;
  if (!user) return <div>User not found</div>;

  if (!form.values.firstName && user) {
    form.setValues({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
    });
  }

  const handleSubmit = async (values: typeof form.values) => {
    await updateUser(id, values as Partial<AdminUser>);
    mutate();
    notifications.show({ message: 'User updated successfully', color: 'green' });
    router.push('/admin/users');
  };

  return (
    <Paper p="md" withBorder>
      <Title order={3} mb="md">Edit User</Title>
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap="md">
          <TextInput label="First Name" {...form.getInputProps('firstName')} />
          <TextInput label="Last Name" {...form.getInputProps('lastName')} />
          <TextInput label="Email" {...form.getInputProps('email')} />
          <Select
            label="Role"
            data={[
              { value: 'student', label: 'Student' },
              { value: 'mentor', label: 'Mentor' },
              { value: 'admin', label: 'Admin' },
            ]}
            {...form.getInputProps('role')}
          />
          <Group>
            <Button type="submit">Save Changes</Button>
            <Button variant="subtle" onClick={() => router.push('/admin/users')}>
              Cancel
            </Button>
          </Group>
        </Stack>
      </form>
    </Paper>
  );
}
