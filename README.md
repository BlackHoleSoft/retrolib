# RetroLib

ИИ-чат для поиска по технической документации ретро-автомобилей.

## Описание

RetroLib - это веб-приложение, которое позволяет пользователям задавать вопросы по технической документации ретро-автомобилей и получать точные ответы от ИИ-ассистента на основе RAG (Retrieval-Augmented Generation) архитектуры.

## Функциональность

- 🤖 **ИИ-диалог** - Задавайте вопросы о технических характеристиках, ремонте, допусках
- 💾 **Сохранение ответов** - Добавляйте полезные ответы в избранное
- 📜 **История диалогов** - Просматривайте и управляйте историей общения
- 🔍 **Источники** - Все ответы сопровождаются ссылками на документацию

## Технологический стек

### Frontend
- React 18+ + TypeScript
- Vite 5+
- Tailwind CSS 3.4+
- shadcn/ui
- Zustand (state management)
- Dexie.js (IndexedDB)

### Backend
- Fastify 4+ + TypeScript
- Qdrant (векторная база данных)
- Qwen3 4B (LLM с OpenAI-compatible API)
- Zod (валидация)

## Установка

### Требования
- Node.js 20+
- Docker 24+
- 6GB RAM (3GB для LLM + 1GB для Qdrant + 2GB система)

### Быстрый старт

1. **Клонирование репозитория**
```bash
git clone <repository-url>
cd retrolib
```

2. **Установка зависимостей**
```bash
npm install
cd backend && npm install
cd ../frontend && npm install
```

3. **Запуск инфраструктуры**
```bash
npm run infra:up
```

4. **Загрузка тестовых данных**
```bash
cd backend && npm run seed
```

5. **Запуск разработки**
```bash
# Backend
cd backend && npm run dev

# Frontend (в новом терминале)
cd frontend && npm run dev
```

6. **Открытие приложения**
Перейдите на http://localhost:5173

## Разработка

### Скрипты

```bash
# Запуск всего
npm run dev

# Backend
npm run dev:backend

# Frontend
npm run dev:frontend

# Тесты
npm test

# Линтинг
npm run lint

# Форматирование
npm run format

# Проверка типов
npm run typecheck

# Инфраструктура
npm run infra:up
npm run infra:down
npm run infra:logs

# Загрузка данных
npm run seed
```

### Структура проекта

```
retrolib/
├── backend/           # Fastify API
│   ├── src/
│   │   ├── api/      # API routes
│   │   ├── config/   # Конфигурация
│   │   ├── models/   # TypeScript типы
│   │   ├── services/ # Бизнес-логика
│   │   └── utils/    # Утилиты
│   └── tests/
├── frontend/          # React приложение
│   ├── src/
│   │   ├── components/  # Компоненты
│   │   ├── pages/       # Страницы
│   │   ├── services/    # API клиенты
│   │   └── stores/      # State management
│   └── public/
├── infra/            # Docker Compose
├── docs/             # Документация
└── specs/            # Спецификации
```

## Лицензия

MIT
