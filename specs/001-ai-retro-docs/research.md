# Research: Технические решения для ИИ-чата по документации ретро-автомобилей

**Feature**: ИИ-чат для поиска по технической документации ретро-автомобилей  
**Date**: 2026-02-11  
**Status**: ✅ Complete

---

## 1. Frontend Framework & Build Tools

### Decision: React 18+ + Vite 5+ + TypeScript

**Rationale**:
- Vite обеспечивает мгновенный HMR (Hot Module Replacement) и быструю сборку
- React 18 с Concurrent Features для лучшего UX
- TypeScript для типобезопасности и автодополнения
- Соответствует конституции: простой стек, нет избыточной сложности

**Configuration**:
```bash
# Vite template with React + TypeScript
npm create vite@latest frontend -- --template react-ts
```

---

## 2. UI Components & Styling

### Decision: Tailwind CSS 3.4+ + shadcn/ui

**Rationale**:
- **Tailwind CSS**: Utility-first подход, минимальный CSS bundle, быстрая разработка
- **shadcn/ui**: 
  - Компоненты на базе Radix UI (accessibility out of the box)
  - Не npm-пакет - код копируется в проект (полный контроль)
  - Интеграция с Tailwind
  - Подходит для MVP и небольших проектов

**Installation**:
```bash
# Tailwind
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# shadcn/ui
npx shadcn-ui@latest init
```

**Alternatives considered**:
| Library | Pros | Cons | Decision |
|---------|------|------|----------|
| Material-UI | Много компонентов | Тяжеловесный, сложная кастомизация | ❌ |
| Ant Design | Enterprise-ready | Слишком сложный для MVP | ❌ |
| Chakra UI | Хороший DX | Меньше готовых компонентов | ❌ |
| shadcn/ui | Полный контроль, легкий | Нужно вручную обновлять | ✅ |

---

## 3. Backend Framework

### Decision: Fastify 4+ (Node.js + TypeScript)

**Rationale**:
- **Производительность**: В 2-3 раза быстрее Express
- **Память**: Низкое потребление (критично для <1GB RAM)
- **TypeScript**: Отличная поддержка из коробки
- **Валидация**: Встроенная JSON Schema валидация
- **Экосистема**: Множество плагинов (cors, helmet, rate-limit)

**Performance comparison** (requests/sec, Node.js 20):
- Fastify: ~50,000 req/sec
- Express: ~15,000 req/sec
- Koa: ~35,000 req/sec

**Alternatives considered**:
| Framework | Pros | Cons | Decision |
|-----------|------|------|----------|
| Express | Простой, много tutorials | Медленный, устаревшая архитектура | ❌ |
| NestJS | Полноценный фреймворк | Тяжеловесный, много boilerplate | ❌ |
| Koa | Легкий, async/await | Меньше middleware | ❌ |
| Fastify | Быстрый, низкое RAM | Новее, меньше tutorials | ✅ |

---

## 4. Vector Database

### Decision: Qdrant (self-hosted)

**Rationale**:
- **Ресурсы**: Оптимизирован для <1GB RAM (можно ограничить через Docker)
- **Self-hosted**: Нет зависимости от внешних сервисов
- **API**: REST API и GRPC
- **Хранилище**: Встроенное (не требует PostgreSQL/MongoDB)
- **Docker**: Официальный образ, простая настройка

**Resource requirements**:
- Минимум: 256MB RAM (для небольших коллекций)
- Рекомендуется: 512MB-1GB RAM
- Диск: ~2-3x размер данных

**Alternatives considered**:
| Database | Pros | Cons | Decision |
|----------|------|------|----------|
| Chroma | Простой API | Требует Python runtime | ❌ |
| Weaviate | Мощный | Требует >1GB RAM | ❌ |
| Pinecone | Managed | Платный, не self-hosted | ❌ |
| Milvus | Масштабируемый | Сложный в настройке | ❌ |
| Qdrant | Легкий, эффективный | Меньше features | ✅ |

---

## 5. LLM Runtime

### Decision: Qwen3 4B с OpenAI-compatible API (отдельный сервис)

**Rationale**:
- **OpenAI-compatible API**: Стандартизированный интерфейс (/v1/chat/completions)
- **Легкая интеграция**: Backend использует стандартный OpenAI client
- **Отдельное развертывание**: LLM запускается отдельно от основного backend
- **Производительность**: Оптимизирован для работы на CPU с приемлемой скоростью
- **Гибкость**: Легко заменить на другой OpenAI-compatible endpoint при необходимости

**Resource requirements для Qwen3 4B**:
- RAM: ~3-4GB (quantized 4-bit)
- CPU: 4+ cores рекомендуется
- Диск: ~2.5GB для модели
- API Endpoint: `http://localhost:8000/v1/chat/completions`

**Deployment options**:
- **Docker**: Запуск в отдельном контейнере
- **Local**: Прямой запуск через llama.cpp, vLLM или аналогичный runtime
- **Cloud**: Внешний OpenAI-compatible endpoint (если потребуется)

**Alternatives considered**:
| Runtime | Pros | Cons | Decision |
|---------|------|------|----------|
| Ollama | Простой, все в одном | Менее гибкий API | ❌ |
| llama.cpp | Максимальная производительность | Нужна обертка для HTTP API | ❌ |
| text-generation-webui | GUI, много features | Слишком тяжелый | ❌ |
| vLLM | GPU optimization | Требует GPU | ❌ |
| Qwen3 + OpenAI API | Стандартный API, легкая интеграция | Требует отдельного запуска | ✅ |

---

## 6. LLM Model Selection

### Decision: Qwen3 4B Instruct

**Rationale**:
- **Размер**: 4B параметров - оптимальный баланс для ограниченных ресурсов (<4GB RAM)
- **Качество**: Отличные результаты для RAG и QA задач, сравнимые с более крупными моделями
- **Мультиязычность**: Отличная поддержка русского языка (критично для документации)
- **Скорость**: Быстрее на CPU благодаря меньшему размеру (20-40 токенов/сек)
- **OpenAI-compatible**: Работает с любыми инструментами поддерживающими OpenAI API
- **Лицензия**: Открытая (Tongyi Qianwen License)

**Model comparison** (для задачи QA на технической документации):

| Model | Parameters | Quantized Size | Quality | Speed | Russian | License |
|-------|------------|----------------|---------|-------|---------|---------|
| Qwen3 4B | 4B | ~2.5GB | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | Open |
| Llama 3.1 8B | 8B | ~5GB | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ | Apache 2.0 |
| Mistral 7B | 7B | ~4.5GB | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ | Apache 2.0 |
| Phi-3 mini | 3.8B | ~2.5GB | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐ | MIT |
| Qwen3 8B | 8B | ~5GB | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | Open |

**Recommendation**: **Qwen3 4B** - лучший выбор для данного проекта благодаря:
- Меньшему потреблению ресурсов (~2.5GB RAM)
- Отличной поддержке русского языка
- OpenAI-compatible API для простой интеграции
- Высокой скорости генерации на CPU

---

## 7. State Management

### Decision: React Context + Hooks (основной), Zustand (при необходимости)

**Rationale**:
- Для MVP Context достаточно для глобального состояния
- Меньше зависимостей = меньше bundle size
- Проще в изучении и отладке
- Zustand можно добавить позже при необходимости

**When to use what**:
- **useState**: Локальное состояние компонента
- **React Context**: Глобальное состояние (тема, текущий пользователь)
- **Zustand**: Сложное состояние с множеством actions (если понадобится)

**Alternatives considered**:
| Library | Pros | Cons | Decision |
|---------|------|------|----------|
| Redux | Предсказуемость | Много boilerplate | ❌ |
| MobX | Реактивность | Сложнее для новичков | ❌ |
| Recoil | От Facebook | Экспериментальный | ❌ |
| Zustand | Простой, эффективный | Нужен для сложных случаев | ⚠️ Reserve |
| Context | Встроенный | Prop drilling | ✅ |

---

## 8. Client-side Storage

### Decision: IndexedDB (via Dexie.js) + localStorage (fallback)

**Rationale**:
- **IndexedDB**: 
  - Асинхронный, большие объемы (>5MB)
  - Структурированные данные (диалоги, сообщения)
  - Индексы для поиска
- **localStorage**: Простые настройки, fallback
- **Dexie.js**: Обертка над IndexedDB для удобной работы

**Storage strategy**:
```typescript
// Использование
- IndexedDB: Диалоги, сообщения, избранное
- localStorage: Тема, язык, последний диалог ID
```

**Alternatives considered**:
| Storage | Capacity | Pros | Cons | Use for |
|---------|----------|------|------|---------|
| localStorage | 5-10MB | Простой | Синхронный, блокирует | Настройки |
| IndexedDB | >100MB | Асинхронный, индексы | Сложный API | Данные |
| localForage | >100MB | Простой API | Лишняя зависимость | ❌ |

---

## 9. Testing Strategy

### Decision: Vitest (backend unit + integration), минимум frontend тестов

**Rationale** (согласно конституции):
- Unit тесты для backend (критичные функции)
- UI тесты **не нужны** (по конституции)
- Vitest: Быстрый, совместим с Jest API, встроенный в Vite

**Test structure**:
```
backend/tests/
├── unit/              # Изолированные тесты
│   ├── services/
│   └── utils/
└── integration/       # Интеграция с DB, API
    ├── api/
    └── fixtures/
```

---

## 10. API Communication

### Decision: REST API + WebSocket (для стриминга)

**Rationale**:
- **REST**: Простой, понятный, хорошо документированный
- **WebSocket**: Для стриминга ответов LLM (real-time tokens)
- **HTTP/2**: Fastify поддерживает из коробки

**API Style**:
```typescript
// REST для CRUD операций
GET    /api/chats           # Список диалогов
POST   /api/chats           # Создать диалог
GET    /api/chats/:id       # Получить диалог
POST   /api/chats/:id/message  # Отправить сообщение

// WebSocket для стриминга
WS     /api/stream          # Стриминг ответов LLM
```

**Alternatives considered**:
| Protocol | Pros | Cons | Decision |
|----------|------|------|----------|
| REST | Простой | Нет real-time | ✅ CRUD |
| GraphQL | Гибкий | Сложнее, избыточно | ❌ |
| gRPC | Быстрый | Сложнее интеграция | ❌ |
| WebSocket | Real-time | Только для стриминга | ✅ Streaming |

---

## Summary of Decisions

| Area | Technology | Reason |
|------|------------|--------|
| Frontend | React + Vite + TS | Быстрая разработка, HMR |
| Styling | Tailwind + shadcn/ui | Полный контроль, легкий |
| Backend | Fastify + Node + TS | Производительность, низкое RAM |
| Vector DB | Qdrant (self-hosted) | <1GB RAM, простой |
| LLM Runtime | Qwen3 4B (OpenAI API) | Легкая интеграция, низкое потребление RAM |
| LLM Model | Qwen3 4B Instruct | Отличный русский язык, 4B параметров |
| State | React Context | Достаточно для MVP |
| Storage | IndexedDB | Структурированные данные |
| Testing | Vitest | Быстрый, Jest-compatible |
| API | REST + WebSocket | Простой + real-time |

---

**Status**: ✅ Все технические решения приняты и задокументированы.
