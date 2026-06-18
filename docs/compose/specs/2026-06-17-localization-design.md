# Localization (i18n) Design

## [S1] Problem

All UI text is hardcoded in English. Need to support Russian (default), English, and Kazakh languages.

## [S2] Solution overview

**next-intl with cookie-based locale detection:**
1. **Middleware** — определяет язык из cookie, устанавливает `NEXT_LOCALE`
2. **Translation files** — `locales/ru.json`, `locales/en.json`, `locales/kk.json`
3. **Components** — используют `useTranslations()` хук для получения текстов
4. **Language switcher** — в Header для переключения языка

## [S3] File structure

```
apps/web/
├── src/
│   ├── i18n/
│   │   ├── request.ts          # next-intl request config
│   │   ├── routing.ts          # Routing config with locales
│   │   └── navigation.ts       # Localized navigation helpers
│   ├── middleware.ts            # Locale detection middleware
│   ├── locales/
│   │   ├── ru.json             # Russian translations
│   │   ├── en.json             # English translations
│   │   └── kk.json             # Kazakh translations
│   ├── components/
│   │   └── LanguageSwitcher.tsx # Language switcher component
│   └── app/
│       ├── layout.tsx          # Root layout with NextIntlClientProvider
│       └── providers.tsx       # Updated with i18n provider
```

## [S4] Translation structure

```json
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

## [S5] Implementation approach

1. **Install next-intl** — `npm install next-intl`
2. **Create i18n config** — `request.ts` (определяет locale из cookie `NEXT_LOCALE`), `routing.ts` (список locales: ru, en, kk), `navigation.ts` (хелперы для.localized paths)
3. **Create middleware** — `middleware.ts` использует `createMiddleware` from `next-intl/middleware`, определяет язык из cookie `NEXT_LOCALE`, fallback на `Accept-Language` заголовок, default `ru`
4. **Create translation files** — `locales/ru.json`, `locales/en.json`, `locales/kk.json` (структура в [S4])
5. **Update providers** — `providers.tsx` оборачивает приложение в `NextIntlClientProvider` с messages для текущего locale
6. **Update components** — заменить hardcoded тексты на `useTranslations('namespace')` хук
7. **Add LanguageSwitcher** — выпадающий список в Header с флагами (🇷🇺 🇬🇧 🇰🇿), при выборе устанавливает cookie `NEXT_LOCALE` и перезагружает страницу

## [S6] Testing

- **Manual testing** — проверка переключения языка на всех страницах
- **Fallback** — если перевод отсутствует, показывать ключ
- **Default locale** — Russian (ru)
