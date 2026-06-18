'use client';

import { useRouter, useParams } from 'next/navigation';
import {
  Paper,
  Title,
  TextInput,
  NumberInput,
  Textarea,
  Button,
  Stack,
  Loader,
  Group,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { useTranslations } from 'next-intl';
import { useAdminMentor, updateMentor } from '../../../api/admin-api';
import { notifications } from '@mantine/notifications';

export function MentorDetailPage() {
  const t = useTranslations('admin.mentors');
  const tCommon = useTranslations('common');
  const tMentor = useTranslations('dashboard.mentor.profile');
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const { data: mentor, isLoading, mutate } = useAdminMentor(id);

  const form = useForm({
    initialValues: {
      bio: '',
      hourlyRate: 0,
      subjects: '',
    },
  });

  if (isLoading) return <Loader />;
  if (!mentor) return <div>Mentor not found</div>;

  if (!form.values.bio && mentor) {
    form.setValues({
      bio: mentor.bio || '',
      hourlyRate: mentor.hourlyRate,
      subjects: mentor.subjects.join(', '),
    });
  }

  const handleSubmit = async (values: typeof form.values) => {
    await updateMentor(id, {
      bio: values.bio,
      hourlyRate: values.hourlyRate,
      subjects: values.subjects.split(',').map((s) => s.trim()),
    });
    mutate();
    notifications.show({ message: 'Mentor updated successfully', color: 'green' });
    router.push('/admin/mentors');
  };

  return (
    <Paper p="md" withBorder>
      <Title order={3} mb="md">
        Edit Mentor
      </Title>
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap="md">
          <Textarea label={tMentor('bio')} {...form.getInputProps('bio')} />
          <NumberInput label={tMentor('hourlyRate')} {...form.getInputProps('hourlyRate')} />
          <TextInput label={tMentor('subjects')} {...form.getInputProps('subjects')} />
          <Group>
            <Button type="submit">{tCommon('save')}</Button>
            <Button variant="subtle" onClick={() => router.push('/admin/mentors')}>
              {tCommon('cancel')}
            </Button>
          </Group>
        </Stack>
      </form>
    </Paper>
  );
}
