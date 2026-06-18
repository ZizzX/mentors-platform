'use client';

import { useLocale } from 'next-intl';
import { useRouter, usePathname } from '@/i18n/navigation';
import { Select } from '@mantine/core';

const languages = [
  { value: 'ru', label: '🇷🇺 Русский' },
  { value: 'en', label: '🇬🇧 English' },
  { value: 'kk', label: '🇰🇿 Қазақша' },
];

export default function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const handleChange = (value: string | null) => {
    if (value) {
      router.replace(pathname, { locale: value });
    }
  };

  return (
    <Select
      data={languages}
      value={locale}
      onChange={handleChange}
      size="xs"
      w={120}
      styles={{
        input: {
          border: 'none',
          background: 'transparent',
        },
      }}
    />
  );
}
