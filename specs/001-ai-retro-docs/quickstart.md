# Quick Start Guide: RetroLib AI Chat

**Feature**: ИИ-чат для поиска по технической документации ретро-автомобилей  
**Date**: 2026-02-11  
**Status**: ✅ Ready

---

## Prerequisites

### System Requirements

- **OS**: Linux/macOS/Windows с WSL2
- **Node.js**: 20+ LTS
- **Docker**: 24+ с Docker Compose
- **RAM**: Минимум 6GB (3GB для LLM + 1GB для Qdrant + 2GB для системы)
- **Disk**: Минимум 8GB свободного места

### Required Tools

```bash
# Проверка версий
node --version    # v20.x.x или выше
npm --version     # 10.x.x или выше
docker --version  # 24.x.x или выше
docker-compose --version  # 2.x.x или выше
```

---

## Project Structure

```
retrolib/
├── backend/           # Fastify API сервер
├── frontend/          # React + Vite приложение
├── infra/            # Docker Compose и конфигурации
├── docs/             # Документация
└── specs/            # Спецификации
```

---

## Installation

### 1. Clone Repository

```bash
git clone <repository-url>
cd retrolib
```

### 2. Setup Backend

```bash
cd backend

# Установка зависимостей
npm install

# Создание конфигурации
cp .env.example .env

# Редактирование .env (опционально)
# PORT=3001
# QDRANT_URL=http://localhost:6333
# LLM_API_URL=http://localhost:8000/v1
# LLM_API_KEY=your-api-key  # Опционально, если требуется
# LLM_MODEL=Qwen/Qwen3-4B

cd ..
```

### 3. Setup Frontend

```bash
cd frontend

# Установка зависимостей
npm install

# Инициализация shadcn/ui
npx shadcn-ui@latest init

# Установка компонентов shadcn/ui
npx shadcn-ui@latest add button input card scroll-area

# Установка дополнительных зависимостей
npm install dexie react-router-dom lucide-react

cd ..
```

### 4. Setup Infrastructure

```bash
cd infra

# Создание директорий для данных
mkdir -p qdrant/storage

cd ..
```

---

## Development

### Option A: Docker Compose (Recommended)

Запуск всех сервисов одной командой:

```bash
# Запуск всей инфраструктуры
docker-compose -f infra/docker-compose.yml up -d

# Проверка статуса
docker-compose -f infra/docker-compose.yml ps

# Логи
docker-compose -f infra/docker-compose.yml logs -f
```

**Docker Compose включает**:
- Qdrant (векторная БД)
- Backend API
- Frontend dev server
- Qwen3 LLM (в отдельном сервисе с OpenAI-compatible API)

### Option B: Manual Development

#### Step 1: Start Infrastructure

```bash
# Qdrant
docker run -d \
  --name qdrant \
  -p 6333:6333 \
  -v $(pwd)/infra/qdrant/storage:/qdrant/storage \
  qdrant/qdrant:latest
```

#### Step 2: Start Qwen3 LLM with OpenAI-compatible API

**Вариант A: Использование vLLM (рекомендуется)**

```bash
# Запуск Qwen3 4B с vLLM (OpenAI-compatible API)
docker run -d \
  --name qwen3-llm \
  -p 8000:8000 \
  --gpus all \
  -v $(pwd)/infra/models:/models \
  vllm/vllm-openai:latest \
  --model Qwen/Qwen3-4B \
  --dtype half \
  --max-model-len 8192
```

**Вариант B: Использование llama-cpp-python**

```bash
# Скачивание модели (GGUF формат)
wget https://huggingface.co/Qwen/Qwen3-4B-GGUF/resolve/main/qwen3-4b-q4_k_m.gguf \
  -P infra/models/

# Запуск с llama-cpp-python сервером
docker run -d \
  --name qwen3-llm \
  -p 8000:8000 \
  -v $(pwd)/infra/models:/models \
  ghcr.io/abetlen/llama-cpp-python:latest \
  --model /models/qwen3-4b-q4_k_m.gguf \
  --n_gpu_layers 0 \
  --n_ctx 8192
```

**Вариант C: Использование HuggingFace TGI**

```bash
# Запуск с Text Generation Inference
docker run -d \
  --name qwen3-llm \
  -p 8000:80 \
  --gpus all \
  ghcr.io/huggingface/text-generation-inference:2.0 \
  --model-id Qwen/Qwen3-4B \
  --quantize eetq
```

**Проверка работы API**:

```bash
# Проверка health endpoint
curl http://localhost:8000/health

# Тестовый запрос
curl -X POST http://localhost:8000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "Qwen/Qwen3-4B",
    "messages": [{"role": "user", "content": "Привет!"}],
    "max_tokens": 100
  }'
```

#### Step 3: Start Backend

```bash
cd backend

# Development mode
npm run dev

# Или с hot-reload
npm run dev:watch
```

Backend будет доступен на http://localhost:3001

#### Step 4: Start Frontend

```bash
cd frontend

# Development server
npm run dev
```

Frontend будет доступен на http://localhost:5173

---

## Configuration

### Backend Environment Variables

Создайте файл `backend/.env`:

```env
# Server
PORT=3001
NODE_ENV=development

# CORS
CORS_ORIGIN=http://localhost:5173

# Qdrant
QDRANT_URL=http://localhost:6333
QDRANT_COLLECTION=document_chunks
VECTOR_SIZE=384

# LLM API (OpenAI-compatible)
LLM_API_URL=http://localhost:8000/v1
LLM_API_KEY=your-api-key  # Опционально, если API требует ключ
LLM_MODEL=Qwen/Qwen3-4B
LLM_MAX_TOKENS=2048
LLM_TEMPERATURE=0.7

# Embeddings (можно использовать тот же endpoint или отдельный)
EMBEDDING_MODEL=sentence-transformers/all-MiniLM-L6-v2
EMBEDDING_API_URL=http://localhost:8000/v1  # Или отдельный сервис

# Limits
MAX_MESSAGE_LENGTH=10000
MAX_CHAT_HISTORY=1000
RATE_LIMIT_REQUESTS=60
RATE_LIMIT_WINDOW=60000
```

### Frontend Environment Variables

Создайте файл `frontend/.env.local`:

```env
VITE_API_URL=http://localhost:3001/api
VITE_WS_URL=ws://localhost:3001/ws
```

---

## Data Seeding

### Load Mock Documentation

Для MVP используем моковые данные по ГАЗ 24:

```bash
# Запуск скрипта загрузки данных
cd backend
npm run seed

# Или вручную через API
curl -X POST http://localhost:3001/api/admin/seed \
  -H "Content-Type: application/json" \
  -d '{"carModel": "gaz24", "dataType": "mock"}'
```

### Verify Data Loading

```bash
# Проверка коллекции в Qdrant
curl http://localhost:6333/collections/document_chunks

# Поиск тестовый запрос
curl -X POST http://localhost:3001/api/search \
  -H "Content-Type: application/json" \
  -d '{"query": "зазор клапанов ГАЗ 24", "limit": 5}'
```

---

## Testing

### Backend Tests

```bash
cd backend

# Unit tests
npm run test

# Integration tests
npm run test:integration

# Coverage
npm run test:coverage
```

### Frontend Tests

```bash
cd frontend

# Unit tests (критичные функции)
npm run test

# e2e tests (опционально)
npm run test:e2e
```

### Manual Testing

```bash
# Health check
curl http://localhost:3001/api/health

# Создание чата
curl -X POST http://localhost:3001/api/chats \
  -H "Content-Type: application/json" \
  -d '{"content": "Какой зазор клапанов на ГАЗ 24?"}'

# Отправка сообщения
curl -X POST http://localhost:3001/api/chats/{chatId}/messages \
  -H "Content-Type: application/json" \
  -d '{"content": "Какое давление в шинах?"}'
```

---

## Code Quality

### Prettier

```bash
# Форматирование всех файлов
npm run format

# Проверка
npm run format:check
```

### ESLint

```bash
# Backend
cd backend && npm run lint

# Frontend
cd frontend && npm run lint
```

### Type Checking

```bash
# Backend
cd backend && npm run typecheck

# Frontend
cd frontend && npm run typecheck
```

---

## Production Build

### Build Frontend

```bash
cd frontend
npm run build

# Проверка production build
npm run preview
```

### Build Backend

```bash
cd backend
npm run build

# Production start
npm start
```

### Docker Production

```bash
# Build production images
docker-compose -f infra/docker-compose.prod.yml build

# Start production
docker-compose -f infra/docker-compose.prod.yml up -d
```

---

## Troubleshooting

### Qdrant не запускается

```bash
# Проверка логов
docker-compose logs qdrant

# Очистка и перезапуск
rm -rf infra/qdrant/storage/*
docker-compose up -d qdrant
```

### LLM (Qwen3) медленно отвечает

```bash
# Проверка загрузки модели
docker logs qwen3-llm

# Перезапуск сервиса
docker restart qwen3-llm

# Проверка доступности API
curl http://localhost:8000/health

# Оптимизация производительности:
# 1. Убедитесь, что модель загружена в память (warm up)
# 2. Для CPU-only режима используйте llama.cpp с оптимизациями
# 3. Уменьшите max-model-len если не нужны длинные контексты
# 4. Используйте GPU если доступно (--gpus all)
```

### Frontend не подключается к backend

```bash
# Проверка CORS настройки
curl -I http://localhost:3001/api/health

# Проверка переменных окружения
cat frontend/.env.local
```

### Out of Memory

```bash
# Ограничение памяти для Qwen3 LLM
# В docker-compose.yml:
services:
  qwen3-llm:
    deploy:
      resources:
        limits:
          memory: 4G

# Или использование swap
sudo fallocate -l 4G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
```

---

## Development Workflow

### Git Workflow

```bash
# Создание ветки для разработки
git checkout -b dev

# Работа над задачей
git checkout -b feature/chat-component

# Commit с conventional commits
git commit -m "feat(chat): add message input component"
git commit -m "fix(api): handle empty search results"
git commit -m "docs(readme): update installation guide"

# Push и PR
git push origin feature/chat-component
# Создать Pull Request в dev
```

### Commit Convention

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

**Types**:
- `feat`: Новая функциональность
- `fix`: Исправление бага
- `docs`: Изменения документации
- `style`: Форматирование, отступы
- `refactor`: Рефакторинг кода
- `test`: Тесты
- `chore`: Сборка, зависимости

---

## Project Scripts

### Backend Scripts

```bash
npm run dev         # Development с hot-reload
npm run build       # Production build
npm start           # Production start
npm test            # Run tests
npm run lint        # ESLint check
npm run format      # Prettier format
npm run typecheck   # TypeScript check
npm run seed        # Seed mock data
```

### Frontend Scripts

```bash
npm run dev         # Development server
npm run build       # Production build
npm run preview     # Preview production build
npm test            # Run tests
npm run lint        # ESLint check
npm run format      # Prettier format
npm run typecheck   # TypeScript check
```

---

## Next Steps

1. ✅ [Setup complete] - Проект настроен и запущен
2. 🔄 [Implement UI] - Реализовать компоненты интерфейса
3. 🔄 [Implement API] - Реализовать endpoints
4. 🔄 [Integration] - Интеграция frontend и backend
5. 🔄 [Testing] - Написать тесты
6. 🔄 [Documentation] - Документация пользователя

---

**Status**: ✅ Quickstart guide complete. Ready for development.
