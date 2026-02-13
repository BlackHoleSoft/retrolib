# Quickstart: Система загрузки документации

**Feature**: Система загрузки и управления технической документацией  
**Version**: 1.0.0  
**Date**: 2026-02-13

---

## Prerequisites

- **Node.js**: 20.x или выше
- **pnpm**: 8.x или выше (рекомендуется) или npm/yarn
- **Git**
- **Docker** (для Qdrant vector database)
- **Qdrant**: Векторная база данных для семантического поиска

---

## Development Setup

### 1. Клонирование репозитория

```bash
git clone <repository-url>
cd retrolib
```

### 2. Переключение на feature branch

```bash
git checkout 002-docs-upload-system
```

### 3. Установка зависимостей

```bash
# Основной backend (chat API)
cd backend
pnpm install

# Admin backend (document management)
cd ../admin-backend
pnpm install

# Основной frontend (chat UI)
cd ../frontend
pnpm install

# Admin frontend (document management UI)
cd ../admin-frontend
pnpm install
```

### 4. Настройка окружения

#### Main Backend (`backend/.env`) - Порт 3000

```env
# Server
PORT=3000
HOST=0.0.0.0
NODE_ENV=development

# Database (Qdrant для RAG)
QDRANT_URL=http://localhost:6333
QDRANT_COLLECTION=documents

# LLM
LLM_API_URL=http://localhost:8000/v1
LLM_MODEL=qwen3-4b

# JWT (shared с admin-backend)
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES_IN=1h
REFRESH_TOKEN_EXPIRES_IN=7d

# Admin backend URL
ADMIN_API_URL=http://localhost:3001/api

# Logging
LOG_LEVEL=info
LOG_PATH=./logs
```

#### Admin Backend (`admin-backend/.env`) - Порт 3001

```env
# Server
PORT=3001
HOST=0.0.0.0
NODE_ENV=development

# Database
DATABASE_PATH=./data/documents.db

# Storage
DOCUMENTS_PATH=./data/documents
LOGS_PATH=./data/logs

# JWT (shared с backend)
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES_IN=1h
REFRESH_TOKEN_EXPIRES_IN=7d

# Upload
MAX_FILE_SIZE=209715200
ALLOWED_EXTENSIONS=.pdf,.txt,.md

# Logging
LOG_LEVEL=info
```

#### Main Frontend (`frontend/.env`) - Порт 5173

```env
VITE_API_URL=http://localhost:3000/api
VITE_APP_TITLE=RetroLib Chat
VITE_ADMIN_URL=http://localhost:5174
```

#### Admin Frontend (`admin-frontend/.env`) - Порт 5174

```env
VITE_API_URL=http://localhost:3001/api
VITE_APP_TITLE=RetroLib Admin
VITE_MAIN_APP_URL=http://localhost:5173
```

### 5. Создание директорий для данных

```bash
# Admin backend (основное хранилище документов)
cd admin-backend
mkdir -p data/documents data/logs

# Backend (логи)
cd ../backend
mkdir -p logs
```

### 6. Инициализация базы данных

#### 6.1 SQLite (метаданные документов)

```bash
cd admin-backend
pnpm db:migrate
# или
pnpm db:setup
```

#### 6.2 Qdrant (векторная база данных)

```bash
# Запуск Qdrant через Docker
docker run -d --name qdrant \
  -p 6333:6333 \
  -v $(pwd)/qdrant_storage:/qdrant/storage \
  qdrant/qdrant:latest

# Инициализация коллекции для документов
cd admin-backend
pnpm vector:init
# или
pnpm qdrant:setup
```

**Проверка Qdrant:**
```bash
curl http://localhost:6333/collections
curl http://localhost:6333/collections/document_chunks
```

### 7. Запуск development серверов (4 терминала)

#### Terminal 1 - Main Backend (Chat API)
```bash
cd backend
pnpm dev
# Сервер запустится на http://localhost:3000
```

#### Terminal 2 - Admin Backend (Document API)
```bash
cd admin-backend
pnpm dev
# Сервер запустится на http://localhost:3001
# Swagger UI: http://localhost:3001/documentation
```

#### Terminal 3 - Main Frontend (Chat UI)
```bash
cd frontend
pnpm dev
# Приложение откроется на http://localhost:5173
```

#### Terminal 4 - Admin Frontend
```bash
cd admin-frontend
pnpm dev
# Админка откроется на http://localhost:5174
```

### 8. Создание первого администратора

```bash
cd admin-backend
pnpm seed:user --username=admin --password=admin123
```

---

## Production Deployment

### Использование Docker Compose

```bash
# 1. Сборка образов
docker-compose build

# 2. Запуск всех сервисов
docker-compose up -d

# 3. Проверка статуса
docker-compose ps

# 4. Логи по сервисам
docker-compose logs -f backend
docker-compose logs -f admin-backend
docker-compose logs -f frontend
docker-compose logs -f admin-frontend
```

### Ручное развертывание

#### Main Backend

```bash
cd backend
pnpm install --production
pnpm build
pnpm start
# Production: http://localhost:3000
```

#### Admin Backend

```bash
cd admin-backend
pnpm install --production
pnpm build
pnpm start
# Production: http://localhost:3001
```

#### Frontends

```bash
# Main Frontend
cd frontend
pnpm install
pnpm build
# Разместить dist/ на веб-сервере (Nginx)

# Admin Frontend
cd admin-frontend
pnpm install
pnpm build
# Разместить dist/ на веб-сервере (Nginx)
```

---

## Project Structure

```
retrolib/
├── backend/                 # Основной backend (chat API)
│   ├── src/
│   │   ├── config/
│   │   ├── models/
│   │   ├── services/        # chat, rag, llm services
│   │   ├── routes/          # chat, search, favorites
│   │   └── plugins/
│   ├── tests/
│   ├── logs/
│   └── package.json
│
├── admin-backend/           # Backend для админки (document management)
│   ├── src/
│   │   ├── config/
│   │   ├── models/          # Document, Category, DocumentIndex
│   │   ├── services/        # document, category, indexing, storage
│   │   ├── routes/          # documents, categories, upload
│   │   └── utils/           # fileValidator, textExtractor, logger
│   ├── tests/
│   ├── data/                # SQLite + documents + logs
│   └── package.json
│
├── frontend/                # Основной frontend (chat UI)
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/          # shadcn/ui
│   │   │   └── chat/        # Chat компоненты
│   │   ├── pages/           # ChatPage, FavoritesPage
│   │   └── services/        # API клиенты (backend:3000)
│   └── package.json
│
├── admin-frontend/          # Frontend админки
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/          # shadcn/ui
│   │   │   ├── upload/      # Upload компоненты
│   │   │   ├── documents/   # Document management
│   │   │   └── categories/  # Category management
│   │   ├── pages/           # Login, Upload, Documents, Categories, Dashboard
│   │   └── services/        # API клиенты (admin-backend:3001)
│   └── package.json
│
├── docker-compose.yml       # Все 4 сервиса + Qdrant
├── Dockerfile.backend
├── Dockerfile.admin-backend
├── Dockerfile.frontend
├── Dockerfile.admin-frontend
│
└── specs/002-docs-upload-system/
    ├── plan.md
    ├── research.md
    ├── data-model.md
    ├── quickstart.md
    └── contracts/
        ├── openapi.yaml
        └── api-client.ts
```

---

## Environment Variables

### Main Backend (Port 3000)

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Порт сервера | 3000 |
| `QDRANT_URL` | URL векторной БД | http://localhost:6333 |
| `LLM_API_URL` | URL LLM API | http://localhost:8000/v1 |
| `ADMIN_API_URL` | URL admin backend | http://localhost:3001/api |
| `JWT_SECRET` | Секретный ключ JWT | - |

### Admin Backend (Port 3001)

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Порт сервера | 3001 |
| `DATABASE_PATH` | Путь к SQLite | ./data/documents.db |
| `DOCUMENTS_PATH` | Путь к документам | ./data/documents |
| `JWT_SECRET` | Секретный ключ JWT | - |
| `MAX_FILE_SIZE` | Макс. размер файла | 209715200 |

### Main Frontend (Port 5173)

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_URL` | URL chat API | http://localhost:3000/api |
| `VITE_ADMIN_URL` | URL админки | http://localhost:5174 |

### Admin Frontend (Port 5174)

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_URL` | URL admin API | http://localhost:3001/api |
| `VITE_MAIN_APP_URL` | URL основного приложения | http://localhost:5173 |

---

## Ports Summary

| Сервис | Development | Production | Описание |
|--------|-------------|------------|----------|
| Main Backend | 3000 | 3000 | Chat API, RAG, LLM integration |
| Admin Backend | 3001 | 3001 | Document management API |
| Main Frontend | 5173 | 80/443 | Chat UI для пользователей |
| Admin Frontend | 5174 | 80/443 | Admin UI для управления |
| Qdrant | 6333 | 6333 | Векторная БД (external) |

---

## Testing

### Admin Backend Tests

```bash
cd admin-backend

# Запуск всех тестов
pnpm test

# С coverage
pnpm test:coverage

# Watch mode
pnpm test:watch
```

### Main Backend Tests

```bash
cd backend
pnpm test
```

### Linting и Formatting

```bash
# По всем проектам
pnpm -r lint
pnpm -r format

# Или по отдельности
cd admin-backend && pnpm lint
cd admin-frontend && pnpm lint
```

---

## API Documentation

### Admin Backend API

Swagger UI: http://localhost:3001/documentation

Спецификация: `specs/002-docs-upload-system/contracts/openapi.yaml`

### Main Backend API

Swagger UI: http://localhost:3000/documentation

---

## Common Tasks

### Добавление новой категории (через Admin API)

```bash
curl -X POST http://localhost:3001/api/categories \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "ГАЗ-21",
    "description": "Документация по ГАЗ-21 Волга",
    "parentId": "<parent-uuid>",
    "color": "#2563eb"
  }'
```

### Загрузка документа (через Admin API)

```bash
curl -X POST http://localhost:3001/api/upload \
  -H "Authorization: Bearer <token>" \
  -F "file=@manual.pdf" \
  -F "title=Руководство по ремонту" \
  -F "description=Полное руководство" \
  -F "categoryIds=[\"<category-uuid>\"]"
```

### Поиск документов (через Main API - FTS5)

```bash
curl "http://localhost:3000/api/search?q=момент%20затяжки&limit=10" \
  -H "Authorization: Bearer <token>"
```

### Семантический поиск (через Vector Search)

```bash
curl "http://localhost:3000/api/search/semantic?q=как%20затянуть%20головку&limit=5&minScore=0.7" \
  -H "Authorization: Bearer <token>"
```

---

## Troubleshooting

### Проблема: Порты заняты

```bash
# Найти процессы
lsof -i :3000
lsof -i :3001
lsof -i :5173
lsof -i :5174

# Изменить порты в .env файлах
```

### Проблема: JWT токен не работает между сервисами

Убедитесь, что `JWT_SECRET` одинаков в:
- `backend/.env`
- `admin-backend/.env`

### Проблема: Permission denied для директорий данных

```bash
chmod -R 755 admin-backend/data
```

### Проблема: Database is locked

SQLite не поддерживает параллельную запись. Убедитесь, что:
1. Нет других процессов с открытой БД
2. WAL mode включен

### Проблема: CORS errors

Проверьте CORS настройки в обоих backend'ах. Они должны разрешать запросы с:
- `http://localhost:5173` (main frontend)
- `http://localhost:5174` (admin frontend)

---

## Next Steps

После запуска:

1. **Откройте Admin UI** (http://localhost:5174)
2. **Войдите как администратор** (admin/admin123)
3. **Создайте корневые категории** (марки автомобилей)
4. **Добавьте подкатегории** (модели и типы документов)
5. **Загрузите первые документы** через Admin UI
6. **Проверьте индексацию** (статус в списке документов)
7. **Откройте Chat UI** (http://localhost:5173)
8. **Задайте вопрос** по загруженной документации

---

## Support

- **Admin API Docs**: http://localhost:3001/documentation
- **Chat API Docs**: http://localhost:3000/documentation
- **Feature Spec**: `specs/002-docs-upload-system/spec.md`
- **Data Model**: `specs/002-docs-upload-system/data-model.md`
