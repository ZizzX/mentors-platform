# Localization (i18n) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use compose:subagent (recommended) or compose:execute to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add internationalization (i18n) support with Russian, English, and Kazakh languages

**Architecture:** next-intl with cookie-based locale detection, static imports, language switcher in Header

**Tech Stack:** next-intl, Next.js App Router, React

---

## File Structure

### Backend
```
apps/web/src/
├── i18n/
│   ├── request.ts
│   ├── routing.ts
│   └── navigation.ts
├── middleware.ts
├── locales/
│   ├── ru.json
│   ├── en.json
│   └── kk.json
├── components/
│   └── LanguageSwitcher.tsx
└── app/
    ├── layout.tsx (MODIFY)
    └── providers.tsx (MODIFY)
```

---

## Task 1: Install next-intl and create i18n config

**Covers:** [S3, S5]

**Files:**
- Create: `apps/web/src/i18n/request.ts`
- Create: `apps/web/src/i18n/routing.ts`
- Create: `apps/web/src/i18n/navigation.ts`

- [ ] **Step 1: Install next-intl**

Run: `cd apps/web && npm install next-intl`
Expected: Package installed

- [ ] **Step 2: Create routing.ts**

```typescript
// apps/web/src/i18n/routing.ts
import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['ru', 'en', 'kk'],
  defaultLocale: 'ru',
});
```

- [ ] **Step 3: Create navigation.ts**

```typescript
// apps/web/src/i18n/navigation.ts
import { createNavigation } from 'next-intl/navigation';
import { routing } from './routing';

export const { Link, redirect, usePathname, useRouter } =
  createNavigation(routing);
```

- [ ] **Step 4: Create request.ts**

```typescript
// apps/web/src/i18n/request.ts
import { getRequestConfig } from 'next-intl/server';
import { cookies } from 'next/headers';
import { routing } from './routing';

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale;

  // Validate that the incoming locale is valid
  if (!locale || !routing.locales.includes(locale as any)) {
    locale = routing.defaultLocale;
  }

  return {
    locale,
    messages: (await import(`../locales/${locale}.json`)).default,
  };
});
```

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/i18n/
git commit -m "feat(web): add i18n config with next-intl"
```

---

## Task 2: Create middleware for locale detection

**Covers:** [S3, S5]

**Files:**
- Create: `apps/web/src/middleware.ts`

- [ ] **Step 1: Create middleware**

```typescript
// apps/web/src/middleware.ts
import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

export default createMiddleware(routing);

export const config = {
  // Match only internationalized pathnames
  matcher: ['/', '/(ru|en|kk)/:path*'],
};
```

- [ ] **Step 2: Update next.config.js**

```javascript
// apps/web/next.config.js
const createNextIntlPlugin = require('next-intl/plugin');

const withNextIntl = createNextIntlPlugin();

/** @type {import('next').NextConfig} */
const nextConfig = {};

module.exports = withNextIntl(nextConfig);
```

- [ ] **Step 3: Commit**

```bash
git add apps/web/src/middleware.ts apps/web/next.config.js
git commit -m "feat(web): add locale detection middleware"
```

---

## Task 3: Create translation files

**Covers:** [S4]

**Files:**
- Create: `apps/web/src/locales/ru.json`
- Create: `apps/web/src/locales/en.json`
- Create: `apps/web/src/locales/kk.json`

- [ ] **Step 1: Create Russian translations**

```json
// apps/web/src/locales/ru.json
{
  "common": {
    "loading": "Загрузка...",
    "save": "Сохранить",
    "cancel": "Отмена",
    "delete": "Удалить",
    "edit": "Редактировать",
    "search": "Поиск",
    "noResults": "Ничего не найдено"
  },
  "nav": {
    "home": "Главная",
    "mentors": "Менторы",
    "dashboard": "Панель управления",
    "login": "Войти",
    "register": "Регистрация",
    "logout": "Выйти",
    "becomeMentor": "Стать ментором"
  },
  "home": {
    "title": "Добро пожаловать на Mentors Platform",
    "subtitle": "Найдите идеального ментора и ускорьте свое обучение",
    "browseMentors": "Найти менторов",
    "browseMentorsDesc": "Откройте для себя опытных менторов по различным предметам",
    "becomeMentor": "Стать ментором",
    "becomeMentorDesc": "Поделитесь своими знаниями, установите расписание и заработайте",
    "getStarted": "Начать"
  },
  "auth": {
    "login": {
      "title": "Вход в аккаунт",
      "email": "Электронная почта",
      "password": "Пароль",
      "submit": "Войти",
      "loading": "Вход...",
      "noAccount": "Нет аккаунта?",
      "createAccount": "Создать аккаунт",
      "error": "Неверные учетные данные"
    },
    "register": {
      "title": "Регистрация",
      "firstName": "Имя",
      "lastName": "Фамилия",
      "email": "Электронная почта",
      "password": "Пароль",
      "submit": "Зарегистрироваться",
      "loading": "Регистрация...",
      "hasAccount": "Уже есть аккаунт?",
      "login": "Войти"
    }
  },
  "mentors": {
    "title": "Наши менторы",
    "search": "Поиск по имени или предмету",
    "filter": {
      "subject": "Предмет",
      "minRate": "Мин. ставка",
      "maxRate": "Макс. ставка"
    },
    "card": {
      "perHour": "/час",
      "sessions": "сессий",
      "rating": "рейтинг",
      "book": "Забронировать"
    }
  },
  "dashboard": {
    "student": {
      "title": "Панель студента",
      "upcomingBookings": "Предстоящие бронирования",
      "pastBookings": "Прошлые бронирования",
      "noBookings": "У вас пока нет бронирований"
    },
    "mentor": {
      "title": "Панель ментора",
      "pendingBookings": "Ожидающие бронирования",
      "completedBookings": "Завершенные сессии",
      "noBookings": "Пока нет бронирований"
    }
  },
  "admin": {
    "dashboard": {
      "title": "Панель администратора",
      "totalUsers": "Всего пользователей",
      "totalMentors": "Всего менторов",
      "totalBookings": "Всего бронирований",
      "totalRevenue": "Общая выручка",
      "recentBookings": "Недавние бронирования"
    },
    "users": {
      "title": "Управление пользователями",
      "search": "Поиск по имени...",
      "filterRole": "Фильтр по роли",
      "columns": {
        "name": "Имя",
        "email": "Email",
        "role": "Роль",
        "created": "Создан",
        "actions": "Действия"
      }
    },
    "mentors": {
      "title": "Управление менторами",
      "search": "Поиск по имени...",
      "columns": {
        "name": "Имя",
        "rate": "Ставка",
        "subjects": "Предметы",
        "rating": "Рейтинг",
        "actions": "Действия"
      }
    },
    "bookings": {
      "title": "Управление бронированиями",
      "filterStatus": "Фильтр по статусу",
      "columns": {
        "student": "Студент",
        "mentor": "Ментор",
        "date": "Дата",
        "time": "Время",
        "amount": "Сумма",
        "status": "Статус",
        "actions": "Действия"
      }
    }
  },
  "booking": {
    "status": {
      "pending": "Ожидает",
      "confirmed": "Подтверждено",
      "completed": "Завершено",
      "cancelled": "Отменено"
    },
    "form": {
      "selectDate": "Выберите дату",
      "selectTime": "Выберите время",
      "total": "Итого",
      "book": "Забронировать"
    }
  },
  "mentor": {
    "bio": "О менторе",
    "subjects": "Предметы",
    "availability": "Расписание",
    "reviews": "Отзывы",
    "noReviews": "Пока нет отзывов"
  }
}
```

- [ ] **Step 2: Create English translations**

```json
// apps/web/src/locales/en.json
{
  "common": {
    "loading": "Loading...",
    "save": "Save",
    "cancel": "Cancel",
    "delete": "Delete",
    "edit": "Edit",
    "search": "Search",
    "noResults": "No results found"
  },
  "nav": {
    "home": "Home",
    "mentors": "Mentors",
    "dashboard": "Dashboard",
    "login": "Login",
    "register": "Register",
    "logout": "Logout",
    "becomeMentor": "Become a Mentor"
  },
  "home": {
    "title": "Welcome to Mentors Platform",
    "subtitle": "Find your perfect mentor and accelerate your learning journey",
    "browseMentors": "Browse Mentors",
    "browseMentorsDesc": "Discover experienced mentors across various subjects",
    "becomeMentor": "Become a Mentor",
    "becomeMentorDesc": "Share your expertise, set your schedule, and earn",
    "getStarted": "Get Started"
  },
  "auth": {
    "login": {
      "title": "Sign in to your account",
      "email": "Email address",
      "password": "Password",
      "submit": "Sign in",
      "loading": "Signing in...",
      "noAccount": "Don't have an account?",
      "createAccount": "Create account",
      "error": "Invalid credentials"
    },
    "register": {
      "title": "Create account",
      "firstName": "First name",
      "lastName": "Last name",
      "email": "Email address",
      "password": "Password",
      "submit": "Register",
      "loading": "Registering...",
      "hasAccount": "Already have an account?",
      "login": "Sign in"
    }
  },
  "mentors": {
    "title": "Our Mentors",
    "search": "Search by name or subject",
    "filter": {
      "subject": "Subject",
      "minRate": "Min rate",
      "maxRate": "Max rate"
    },
    "card": {
      "perHour": "/hour",
      "sessions": "sessions",
      "rating": "rating",
      "book": "Book"
    }
  },
  "dashboard": {
    "student": {
      "title": "Student Dashboard",
      "upcomingBookings": "Upcoming Bookings",
      "pastBookings": "Past Bookings",
      "noBookings": "No bookings yet"
    },
    "mentor": {
      "title": "Mentor Dashboard",
      "pendingBookings": "Pending Bookings",
      "completedBookings": "Completed Sessions",
      "noBookings": "No bookings yet"
    }
  },
  "admin": {
    "dashboard": {
      "title": "Admin Dashboard",
      "totalUsers": "Total Users",
      "totalMentors": "Total Mentors",
      "totalBookings": "Total Bookings",
      "totalRevenue": "Total Revenue",
      "recentBookings": "Recent Bookings"
    },
    "users": {
      "title": "Users Management",
      "search": "Search by name...",
      "filterRole": "Filter by role",
      "columns": {
        "name": "Name",
        "email": "Email",
        "role": "Role",
        "created": "Created",
        "actions": "Actions"
      }
    },
    "mentors": {
      "title": "Mentors Management",
      "search": "Search by name...",
      "columns": {
        "name": "Name",
        "rate": "Rate",
        "subjects": "Subjects",
        "rating": "Rating",
        "actions": "Actions"
      }
    },
    "bookings": {
      "title": "Bookings Management",
      "filterStatus": "Filter by status",
      "columns": {
        "student": "Student",
        "mentor": "Mentor",
        "date": "Date",
        "time": "Time",
        "amount": "Amount",
        "status": "Status",
        "actions": "Actions"
      }
    }
  },
  "booking": {
    "status": {
      "pending": "Pending",
      "confirmed": "Confirmed",
      "completed": "Completed",
      "cancelled": "Cancelled"
    },
    "form": {
      "selectDate": "Select date",
      "selectTime": "Select time",
      "total": "Total",
      "book": "Book"
    }
  },
  "mentor": {
    "bio": "About",
    "subjects": "Subjects",
    "availability": "Availability",
    "reviews": "Reviews",
    "noReviews": "No reviews yet"
  }
}
```

- [ ] **Step 3: Create Kazakh translations**

```json
// apps/web/src/locales/kk.json
{
  "common": {
    "loading": "Жүктелуде...",
    "save": "Сақтау",
    "cancel": "Бас тарту",
    "delete": "Жою",
    "edit": "Өзгерту",
    "search": "Іздеу",
    "noResults": "Нәтиже табылмады"
  },
  "nav": {
    "home": "Басты бет",
    "mentors": "Менторлар",
    "dashboard": "Басқару панелі",
    "login": "Кіру",
    "register": "Тіркелу",
    "logout": "Шығу",
    "becomeMentor": "Ментор болу"
  },
  "home": {
    "title": "Mentors Platform-ға қош келдіңіз",
    "subtitle": "Өзіңізге лайықты менторды тауып, оқуыңызды жылдамдатыңыз",
    "browseMentors": "Менторларды қарау",
    "browseMentorsDesc": "Әр түрлі пәндер бойынша тәжірибелі менторларды табыңыз",
    "becomeMentor": "Ментор болу",
    "becomeMentorDesc": "Біліміңізбен бөлісіңіз, кестеңізді орнатыңыз және табыс табыңыз",
    "getStarted": "Бастау"
  },
  "auth": {
    "login": {
      "title": "Тіркелгіңізге кіру",
      "email": "Электрондық пошта",
      "password": "Құпия сөз",
      "submit": "Кіру",
      "loading": "Кіруде...",
      "noAccount": "Тіркелгіңіз жоқ па?",
      "createAccount": "Тіркелгі жасау",
      "error": "Жaramсыз деректер"
    },
    "register": {
      "title": "Тіркелу",
      "firstName": "Аты",
      "lastName": "Тегі",
      "email": "Электрондық пошта",
      "password": "Құпия сөз",
      "submit": "Тіркелу",
      "loading": "Тіркелуде...",
      "hasAccount": "Тіркелгіңіз бар ма?",
      "login": "Кіру"
    }
  },
  "mentors": {
    "title": "Біздің менторлар",
    "search": "Аты немесе пән бойынша іздеу",
    "filter": {
      "subject": "Пән",
      "minRate": "Мин. баға",
      "maxRate": "Макс. баға"
    },
    "card": {
      "perHour": "/сағат",
      "sessions": "сессия",
      "rating": " рейтинг",
      "book": "Брондау"
    }
  },
  "dashboard": {
    "student": {
      "title": "Студент панелі",
      "upcomingBookings": "Алдағы брондаулар",
      "pastBookings": "Өткен брондаулар",
      "noBookings": "Әлі брондаулар жоқ"
    },
    "mentor": {
      "title": "Ментор панелі",
      "pendingBookings": "Күтудегі брондаулар",
      "completedBookings": "Аяқталған сессиялар",
      "noBookings": "Әлі брондаулар жоқ"
    }
  },
  "admin": {
    "dashboard": {
      "title": "Әкімші панелі",
      "totalUsers": "Барлық пайдаланушылар",
      "totalMentors": "Барлық менторлар",
      "totalBookings": "Барлық брондаулар",
      "totalRevenue": "Жалпы табыс",
      "recentBookings": "Соңғы брондаулар"
    },
    "users": {
      "title": "Пайдаланушыларды басқару",
      "search": "Аты бойынша іздеу...",
      "filterRole": "Рөл бойынша сүзу",
      "columns": {
        "name": "Аты",
        "email": "Email",
        "role": "Рөл",
        "created": "Жасалған",
        "actions": "Әрекеттер"
      }
    },
    "mentors": {
      "title": "Менторларды басқару",
      "search": "Аты бойынша іздеу...",
      "columns": {
        "name": "Аты",
        "rate": "Баға",
        "subjects": "Пәндер",
        "rating": "Рейтинг",
        "actions": "Әрекеттер"
      }
    },
    "bookings": {
      "title": "Брондауларды басқару",
      "filterStatus": "Мәртебе бойынша сүзу",
      "columns": {
        "student": "Студент",
        "mentor": "Ментор",
        "date": "Күні",
        "time": "Уақыты",
        "amount": "Сомасы",
        "status": "Мәртебе",
        "actions": "Әрекеттер"
      }
    }
  },
  "booking": {
    "status": {
      "pending": "Күтуде",
      "confirmed": "Расталған",
      "completed": "Аяқталған",
      "cancelled": "Бас тартылған"
    },
    "form": {
      "selectDate": "Күнді таңдаңыз",
      "selectTime": "Уақытты таңдаңыз",
      "total": "Барлығы",
      "book": "Брондау"
    }
  },
  "mentor": {
    "bio": "Туралы",
    "subjects": "Пәндер",
    "availability": "Кесте",
    "reviews": "Пікірлер",
    "noReviews": "Әлі пікірлер жоқ"
  }
}
```

- [ ] **Step 4: Commit**

```bash
git add apps/web/src/locales/
git commit -m "feat(web): add translation files for RU, EN, KK"
```

---

## Task 4: Update providers with i18n support

**Covers:** [S3, S5]

**Files:**
- Modify: `apps/web/src/app/providers.tsx`
- Modify: `apps/web/src/app/layout.tsx`

- [ ] **Step 1: Update providers.tsx**

```typescript
// apps/web/src/app/providers.tsx
'use client';

import { QueryClient, QueryClientProvider } from 'react-query';
import { MantineProvider } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { ModalsProvider } from '@mantine/modals';
import { NextIntlClientProvider } from 'next-intl';
import { AuthProvider } from '@/lib/auth-context';
import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      refetchOnWindowFocus: false,
    },
  },
});

export function Providers({
  children,
  locale,
  messages,
}: {
  children: React.ReactNode;
  locale: string;
  messages: any;
}) {
  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <MantineProvider>
        <Notifications />
        <ModalsProvider>
          <QueryClientProvider client={queryClient}>
            <AuthProvider>{children}</AuthProvider>
          </QueryClientProvider>
        </ModalsProvider>
      </MantineProvider>
    </NextIntlClientProvider>
  );
}
```

- [ ] **Step 2: Update layout.tsx**

```typescript
// apps/web/src/app/layout.tsx
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';
import Header from '@/components/Header';
import { getMessages } from 'next-intl/server';
import { NextIntlClientProvider } from 'next-intl';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Mentors Platform',
  description: 'Find your perfect mentor and accelerate your learning',
};

export default async function RootLayout({
  children,
  params: { locale },
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  const messages = await getMessages();

  return (
    <html lang={locale}>
      <body className={inter.className}>
        <Providers locale={locale} messages={messages}>
          <Header />
          <main>{children}</main>
        </Providers>
      </body>
    </html>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add apps/web/src/app/providers.tsx apps/web/src/app/layout.tsx
git commit -m "feat(web): update providers with NextIntlClientProvider"
```

---

## Task 5: Create LanguageSwitcher component

**Covers:** [S3, S5]

**Files:**
- Create: `apps/web/src/components/LanguageSwitcher.tsx`
- Modify: `apps/web/src/components/Header.tsx`

- [ ] **Step 1: Create LanguageSwitcher**

```typescript
// apps/web/src/components/LanguageSwitcher.tsx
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
```

- [ ] **Step 2: Update Header to include LanguageSwitcher**

```typescript
// apps/web/src/components/Header.tsx
'use client';

import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { useTranslations } from 'next-intl';
import LanguageSwitcher from './LanguageSwitcher';

export default function Header() {
  const { user, logout } = useAuth();
  const t = useTranslations('nav');

  return (
    <header className="bg-white shadow">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center">
            <span className="text-xl font-bold text-primary-600">Mentors Platform</span>
          </Link>

          <nav className="flex items-center space-x-4">
            <Link
              href="/mentors"
              className="text-gray-600 hover:text-gray-900 px-3 py-2 text-sm font-medium"
            >
              {t('mentors')}
            </Link>

            {user ? (
              <>
                <Link
                  href="/become-mentor"
                  className="text-gray-600 hover:text-gray-900 px-3 py-2 text-sm font-medium"
                >
                  {t('becomeMentor')}
                </Link>
                <Link
                  href={user.role === 'mentor' ? '/mentor-dashboard' : '/dashboard'}
                  className="text-gray-600 hover:text-gray-900 px-3 py-2 text-sm font-medium"
                >
                  {t('dashboard')}
                </Link>
                <div className="flex items-center space-x-3">
                  <span className="text-sm text-gray-600">
                    {user.firstName} {user.lastName}
                  </span>
                  <button
                    onClick={logout}
                    className="text-gray-600 hover:text-gray-900 px-3 py-2 text-sm font-medium"
                  >
                    {t('logout')}
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  className="text-gray-600 hover:text-gray-900 px-3 py-2 text-sm font-medium"
                >
                  {t('login')}
                </Link>
                <Link
                  href="/auth/register"
                  className="bg-primary-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-primary-700"
                >
                  {t('register')}
                </Link>
              </>
            )}
            <LanguageSwitcher />
          </nav>
        </div>
      </div>
    </header>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add apps/web/src/components/LanguageSwitcher.tsx apps/web/src/components/Header.tsx
git commit -m "feat(web): add language switcher to header"
```

---

## Task 6: Update Home page with translations

**Covers:** [S4]

**Files:**
- Modify: `apps/web/src/app/page.tsx`

- [ ] **Step 1: Update Home page**

```typescript
// apps/web/src/app/page.tsx
import Link from 'next/link';
import { useTranslations } from 'next-intl';

export default function Home() {
  const t = useTranslations('home');

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-8 text-center">
          {t('title')}
        </h1>
        <p className="text-xl text-gray-600 text-center mb-12">
          {t('subtitle')}
        </p>

        <div className="grid md:grid-cols-2 gap-8">
          <Link
            href="/mentors"
            className="block p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow"
          >
            <h2 className="text-2xl font-semibold mb-4 text-primary-600">
              {t('browseMentors')}
            </h2>
            <p className="text-gray-600">
              {t('browseMentorsDesc')}
            </p>
          </Link>

          <Link
            href="/auth/register"
            className="block p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow"
          >
            <h2 className="text-2xl font-semibold mb-4 text-primary-600">
              {t('becomeMentor')}
            </h2>
            <p className="text-gray-600">
              {t('becomeMentorDesc')}
            </p>
          </Link>
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/mentors"
            className="inline-block px-8 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            {t('getStarted')}
          </Link>
        </div>
      </div>
    </main>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add apps/web/src/app/page.tsx
git commit -m "feat(web): update home page with translations"
```

---

## Task 7: Update Login page with translations

**Covers:** [S4]

**Files:**
- Modify: `apps/web/src/app/auth/login/page.tsx`

- [ ] **Step 1: Update Login page**

```typescript
// apps/web/src/app/auth/login/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { useTranslations } from 'next-intl';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();
  const t = useTranslations('auth.login');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await login(email, password);
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || t('error'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-lg shadow">
        <div>
          <h2 className="text-3xl font-bold text-center text-gray-900">
            {t('title')}
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            {t('noAccount')}{' '}
            <Link href="/auth/register" className="text-primary-600 hover:text-primary-500">
              {t('createAccount')}
            </Link>
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                {t('email')}
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                {t('password')}
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
          >
            {isLoading ? t('loading') : t('submit')}
          </button>
        </form>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add apps/web/src/app/auth/login/page.tsx
git commit -m "feat(web): update login page with translations"
```

---

## Task 8: Update Register page with translations

**Covers:** [S4]

**Files:**
- Modify: `apps/web/src/app/auth/register/page.tsx`

- [ ] **Step 1: Update Register page**

```typescript
// apps/web/src/app/auth/register/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { useTranslations } from 'next-intl';

export default function RegisterPage() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { register } = useAuth();
  const router = useRouter();
  const t = useTranslations('auth.register');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await register({ firstName, lastName, email, password });
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-lg shadow">
        <div>
          <h2 className="text-3xl font-bold text-center text-gray-900">
            {t('title')}
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            {t('hasAccount')}{' '}
            <Link href="/auth/login" className="text-primary-600 hover:text-primary-500">
              {t('login')}
            </Link>
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label htmlFor="firstName" className="block text-sm font-medium text-gray-700">
                {t('firstName')}
              </label>
              <input
                id="firstName"
                name="firstName"
                type="text"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div>
              <label htmlFor="lastName" className="block text-sm font-medium text-gray-700">
                {t('lastName')}
              </label>
              <input
                id="lastName"
                name="lastName"
                type="text"
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                {t('email')}
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                {t('password')}
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
          >
            {isLoading ? t('loading') : t('submit')}
          </button>
        </form>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add apps/web/src/app/auth/register/page.tsx
git commit -m "feat(web): update register page with translations"
```

---

## Task 9: Update Mentors page with translations

**Covers:** [S4]

**Files:**
- Modify: `apps/web/src/app/mentors/page.tsx`

- [ ] **Step 1: Update Mentors page**

```typescript
// apps/web/src/app/mentors/page.tsx
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { api, Mentor } from '@/lib/api';
import { useTranslations } from 'next-intl';

export default function MentorsPage() {
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const t = useTranslations('mentors');

  useEffect(() => {
    fetchMentors();
  }, []);

  const fetchMentors = async () => {
    try {
      const response = await api.get('/mentors');
      setMentors(response.data);
    } catch (error) {
      console.error('Failed to fetch mentors:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-8">{t('title')}</h1>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {mentors.map((mentor) => (
          <Link
            key={mentor.id}
            href={`/mentors/${mentor.id}`}
            className="block p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                <span className="text-primary-600 font-semibold">
                  {mentor.user.firstName[0]}{mentor.user.lastName[0]}
                </span>
              </div>
              <div className="ml-4">
                <h2 className="text-lg font-semibold">
                  {mentor.user.firstName} {mentor.user.lastName}
                </h2>
                <p className="text-gray-600 text-sm">
                  ${Number(mentor.hourlyRate).toFixed(0)}{t('card.perHour')}
                </p>
              </div>
            </div>

            <div className="mb-4">
              <div className="flex flex-wrap gap-2">
                {mentor.subjects.map((subject) => (
                  <span
                    key={subject}
                    className="px-2 py-1 bg-primary-100 text-primary-700 text-xs rounded-full"
                  >
                    {subject}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center text-sm text-gray-600">
              <span>{Number(mentor.averageRating).toFixed(1)} ★</span>
              <span className="mx-2">·</span>
              <span>{mentor.totalSessions} {t('card.sessions')}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add apps/web/src/app/mentors/page.tsx
git commit -m "feat(web): update mentors page with translations"
```

---

## Task 10: Test i18n functionality

**Covers:** [S6]

**Files:**
- None (testing only)

- [ ] **Step 1: Start dev server**

Run: `cd apps/web && npm run dev`
Expected: Server starts on http://localhost:3000

- [ ] **Step 2: Test language switcher**

1. Navigate to http://localhost:3000
2. Click language switcher in Header
3. Select "English"
4. Verify page text changes to English
5. Select "Қазақша"
6. Verify page text changes to Kazakh
7. Select "Русский"
8. Verify page text changes to Russian

- [ ] **Step 3: Test persistence**

1. Select English language
2. Refresh page
3. Verify language persists (English)

- [ ] **Step 4: Test all pages**

1. Navigate to /mentors — verify translations
2. Navigate to /auth/login — verify translations
3. Navigate to /auth/register — verify translations
4. Navigate to /dashboard — verify translations

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "feat(web): complete i18n implementation"
```
