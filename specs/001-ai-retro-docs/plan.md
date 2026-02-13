# Implementation Plan: ИИ-чат для поиска по технической документации ретро-автомобилей

**Branch**: `001-ai-retro-docs` | **Date**: 2026-02-11 | **Spec**: [specs/001-ai-retro-docs/spec.md](specs/001-ai-retro-docs/spec.md)
**Input**: Feature specification from `/specs/001-ai-retro-docs/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Создание веб-приложения для общения с ИИ-ассистентом, который отвечает на вопросы по технической документации ретро-автомобилей. Приложение использует RAG-подход с векторным поиском по документации и локальной LLM для генерации ответов. Данные пользователя (история диалогов и избранное) хранятся локально в браузере без необходимости аутентификации.

## Technical Context

**Frontend Stack**:  
- **Framework**: React 18+ с TypeScript (ES2022)
- **Build Tool**: Vite 5+
- **Styling**: Tailwind CSS 3.4+
- **UI Components**: shadcn/ui
- **State Management**: React Context + Hooks (для глобального состояния), Zustand (при необходимости)
- **HTTP Client**: Axios
- **Icons**: Lucide React
- **Storage**: localStorage/IndexedDB (dexie.js для удобной работы с IndexedDB)

**Backend Stack**:  
- **Runtime**: Node.js 20+ LTS
- **Language**: TypeScript 5.3+
- **Framework**: Fastify 4+ (легковесный, высокопроизводительный)
- **AI/LLM**: Qwen3 4B с OpenAI-compatible API (запускается отдельно)
- **LLM Integration**: OpenAI client для подключения к LLM API
- **Vector DB**: Qdrant (self-hosted, оптимизирован под <1GB RAM)
- **Embeddings**: sentence-transformers/all-MiniLM-L6-v2 (через Ollama или отдельный сервис)
- **Validation**: Zod

**Testing**:  
- **Backend**: Vitest (unit и integration тесты)
- **Frontend**: Vitest для unit тестов (критичные функции)
- **E2E**: Playwright (опционально для критичных сценариев)

**DevOps & Infrastructure**:  
- **Containerization**: Docker + Docker Compose
- **Code Quality**: Prettier, ESLint
- **Git**: Conventional commits

**Target Platform**: Web (Chrome, Firefox, Safari последних 2 версий)  
**Project Type**: Web application (frontend + backend)  
**Performance Goals**: 
- Время ответа на вопрос: <30 секунд
- TTFB (Time To First Byte): <200ms
- FCP (First Contentful Paint): <1.5s

**Constraints**: 
- Backend + Vector DB должны работать на сервере с <1GB RAM (LLM запускается отдельно)
- Локальное хранилище браузера: <10MB на пользователя
- Оффлайн-доступ к сохраненным диалогам и избранному

**Scale/Scope**: MVP для одного пользователя, гостевой режим без аутентификации

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Gate | Status | Notes |
|------|--------|-------|
| **G1: Simple MVP architecture** | ✅ PASS | Разделение на frontend/backend с минимальной сложностью, без избыточных абстракций |
| **G2: Frontend stack** | ✅ PASS | React + TypeScript + Vite соответствует конституции (простая альтернатива Next.js) |
| **G3: Backend stack** | ✅ PASS | Node.js + TypeScript + Fastify - легковесное решение |
| **G4: Resource constraints (<1GB RAM)** | ✅ PASS | Qdrant работает в <1GB RAM. LLM (Qwen3 4B) запускается отдельно с ~3GB RAM |
| **G5: Code quality tools** | ✅ PASS | Prettier + ESLint будут настроены |
| **G6: Testing** | ✅ PASS | Vitest для unit/integration тестов backend |
| **G7: Docker** | ✅ PASS | Docker Compose для orchestration всех сервисов |
| **G8: Git workflow** | ✅ PASS | Conventional commits, отдельная ветка `dev` |

**Constitution Compliance**: Все требования конституции соблюдены или будут соблюдены в процессе реализации.

## Project Structure

### Documentation (this feature)

```text
specs/001-ai-retro-docs/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
│   ├── openapi.yaml     # OpenAPI спецификация API
│   └── websocket.md     # Документация WebSocket для стриминга ответов
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

**Structure Decision**: Web application с разделением на frontend и backend (Option 2)

```text
backend/
├── src/
│   ├── config/          # Конфигурация приложения
│   │   ├── index.ts
│   │   ├── qdrant.ts
│   │   └── llm.ts
│   ├── api/             # API routes и controllers
│   │   ├── chat/        # Эндпоинты для чата
│   │   ├── search/      # Эндпоинты для поиска
│   │   └── health/      # Health check
│   ├── services/        # Бизнес-логика
│   │   ├── chatService.ts
│   │   ├── searchService.ts
│   │   ├── llmService.ts
│   │   └── embeddingService.ts
│   ├── models/          # TypeScript interfaces/types
│   │   ├── chat.ts
│   │   ├── message.ts
│   │   ├── document.ts
│   │   └── search.ts
│   ├── utils/           # Утилиты
│   │   ├── logger.ts
│   │   └── errors.ts
│   ├── plugins/         # Fastify plugins
│   │   └── cors.ts
│   └── index.ts         # Точка входа
├── tests/
│   ├── unit/            # Unit тесты
│   ├── integration/     # Integration тесты
│   └── fixtures/        # Тестовые данные
├── Dockerfile
└── package.json

frontend/
├── src/
│   ├── components/      # React компоненты
│   │   ├── ui/          # shadcn/ui компоненты
│   │   ├── chat/        # Компоненты чата
│   │   ├── favorites/   # Компоненты избранного
│   │   ├── history/     # Компоненты истории
│   │   └── layout/      # Layout компоненты
│   ├── pages/           # Страницы приложения
│   │   ├── Home.tsx
│   │   ├── Chat.tsx
│   │   ├── Favorites.tsx
│   │   └── History.tsx
│   ├── hooks/           # Custom React hooks
│   │   ├── useChat.ts
│   │   ├── useLocalStorage.ts
│   │   └── useFavorites.ts
│   ├── services/        # API клиенты
│   │   ├── api.ts
│   │   ├── chatApi.ts
│   │   └── storage.ts
│   ├── stores/          # State management
│   │   ├── chatStore.ts
│   │   └── favoritesStore.ts
│   ├── types/           # TypeScript типы
│   ├── lib/             # Утилиты
│   │   └── utils.ts
│   ├── styles/          # Глобальные стили
│   └── main.tsx         # Точка входа
├── public/              # Статические файлы
├── tests/               # Тесты (unit для критичных функций)
├── index.html
├── Dockerfile
├── vite.config.ts
├── tailwind.config.js
└── package.json

infra/
├── docker-compose.yml   # Основной compose файл
├── qdrant/              # Конфигурация Qdrant
│   └── config.yaml
└── llm/                 # Конфигурация Qwen3 LLM
    └── Dockerfile

docs/                    # Документация для пользователей
├── user-guide.md
└── api-docs.md
```

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| *Нет нарушений* | - | - |

---

## Phase 0: Outline & Research

### Research Tasks

На основе технических решений из Technical Context были выполнены следующие исследования:

#### 1. Выбор UI-библиотеки

**Decision**: shadcn/ui + Tailwind CSS  
**Rationale**: 
- shadcn/ui предоставляет готовые, кастомизируемые компоненты на базе Radix UI
- Полная совместимость с Tailwind CSS
- Не требует установки npm пакета - компоненты копируются в проект (полный контроль)
- Хорошая документация и активное сообщество
- Подходит для небольших проектов (MVP)

**Alternatives considered**:
- Material-UI: Слишком тяжеловесный, сложная кастомизация
- Ant Design: Тяжеловесный, enterprise-ориентированный
- Chakra UI: Хороший выбор, но shadcn/ui предпочтительнее для проектов с Tailwind

#### 2. Выбор backend-фреймворка

**Decision**: Fastify 4+  
**Rationale**:
- Высокая производительность (быстрее Express в 2-3 раза)
- Низкое потребление памяти (критично для <1GB RAM)
- Встроенная валидация с JSON Schema
- Отличная поддержка TypeScript
- Активное развитие

**Alternatives considered**:
- Express: Слишком медленный, устаревшая архитектура
- NestJS: Слишком сложный для MVP, высокое потребление памяти
- Koa: Меньше экосистемы, чем у Fastify

#### 3. Выбор векторной базы данных

**Decision**: Qdrant (self-hosted)  
**Rationale**:
- Оптимизирован для работы с ограниченными ресурсами (<1GB RAM)
- Нативная поддержка Docker
- REST API и GRPC
- Хорошая производительность при небольшом объеме данных
- Не требует дополнительных зависимостей (встроенное хранилище)

**Alternatives considered**:
- Chroma: Проще в настройке, но требует Python runtime
- Weaviate: Более функциональный, но тяжеловесный
- Pinecone: Облачный SaaS, не self-hosted

#### 4. Выбор LLM runtime

**Decision**: Qwen3 4B с OpenAI-compatible API  
**Rationale**:
- Стандартизированный OpenAI-compatible API (/v1/chat/completions)
- Легкая интеграция с backend (используется стандартный OpenAI client)
- Отдельное развертывание - backend не зависит от конкретного LLM runtime
- Гибкость - можно легко заменить endpoint без изменения кода backend
- Возможны разные runtime (vLLM, llama.cpp, TGI) при сохранении единого API

**Alternatives considered**:
- Ollama: Удобный, но менее гибкий API
- llama.cpp: Максимальная производительность, но нужна обертка для HTTP API
- text-generation-webui: Слишком много функций для MVP
- vLLM: Отличный выбор, но требует GPU для оптимальной работы

#### 5. Выбор модели LLM

**Decision**: Qwen3 4B Instruct  
**Rationale**:
- 4B параметров - компактная модель с низким потреблением RAM (~2.5-3GB)
- Отличная поддержка русского языка (критично для документации)
- Высокая скорость генерации на CPU (20-40 токенов/сек)
- OpenAI-compatible API через любой runtime (vLLM, llama.cpp)
- Отличное качество для RAG и QA задач
- Открытая лицензия

**Alternatives considered**:
- GPT-4 (API): Требует интернет и оплату, не локальная
- Llama 3.1 8B: Хорошая модель, но требует больше RAM (~5GB)
- Mistral 7B: Хорошие результаты, но меньше поддержка русского
- Phi-3 mini: Быстрая, но качество ниже для сложных вопросов
- Qwen3 8B: Лучшее качество, но требует больше ресурсов

#### 6. Выбор state management

**Decision**: React Context + Hooks (основной), Zustand (при необходимости)  
**Rationale**:
- Для MVP нет необходимости в сложном state management
- Context достаточно для глобального состояния (тема, пользователь)
- Zustand можно добавить позже, если появится необходимость
- Меньше зависимостей = меньше размер бандла

**Alternatives considered**:
- Redux: Слишком много шаблонного кода для MVP
- MobX: Слишком много возможностей для простого приложения
- Recoil: Экспериментальный статус

---

**Output**: Все вопросы исследованы и решения зафиксированы выше. Необходимости в дополнительных исследованиях (NEEDS CLARIFICATION) нет.

## Phase 1: Design & Contracts

### Generated Artifacts

На основе спецификации функции созданы следующие артефакты:

1. **data-model.md** - Модель данных сущностей приложения
2. **contracts/openapi.yaml** - OpenAPI спецификация REST API
3. **contracts/websocket.md** - Документация WebSocket для стриминга ответов
4. **quickstart.md** - Инструкция по быстрому старту проекта

### Constitution Check (Re-evaluation)

После завершения Phase 1 проведена повторная проверка соответствия конституции:

| Gate | Status | Notes |
|------|--------|-------|
| **G1: Simple MVP architecture** | ✅ PASS | Модель данных минимальна, без избыточных связей |
| **G2: Frontend stack** | ✅ PASS | React + Vite + shadcn/ui подтверждены |
| **G3: Backend stack** | ✅ PASS | Fastify подтвержден как оптимальный выбор |
| **G4: Resource constraints** | ✅ PASS | Qdrant работает в <1GB RAM, Qwen3 4B отдельно с ~3GB |
| **G5: Code quality** | ✅ PASS | Prettier будет настроен в quickstart |
| **G6: Testing** | ✅ PASS | Vitest выбран для backend тестов |
| **G7: Docker** | ✅ PASS | Docker Compose конфигурация в quickstart |
| **G8: Git workflow** | ✅ PASS | conventional commits, ветка dev |

**Phase 1 Complete**: ✅ Все артефакты созданы, конституция соблюдена.
