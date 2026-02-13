# Implementation Plan: Система загрузки и управления технической документацией

**Branch**: `002-docs-upload-system` | **Date**: 2026-02-13 | **Spec**: [specs/002-docs-upload-system/spec.md](../specs/002-docs-upload-system/spec.md)
**Input**: Система для загрузки и управления технической документацией по ретро автомобилям с индексацией в векторную базу данных

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Разработка системы для загрузки и управления технической документацией по ретро автомобилям. Система позволяет администраторам загружать PDF, TXT и MD файлы, автоматически извлекать текстовое содержимое и индексировать его в векторной базе данных Qdrant для последующего семантического поиска. Пользователи могут просматривать документы, искать по содержимому и фильтровать по категориям (марка, модель, тип документа).

## Technical Context

<!--
  ACTION REQUIRED: Replace the content in this section with the technical details
  for the project. The structure here is presented in advisory capacity to guide
  the iteration process.
-->

**Language/Version**: TypeScript (Node.js 20+ для бэкенда, ES2022 для фронтенда)  
**Primary Dependencies**: Fastify 4+ (backend), React 18+ (frontend), Vite 5+ (сборщик), Tailwind CSS 3.4+ + shadcn/ui (UI)  
**Storage**: Файловая система (`/data/documents/`) для хранения файлов, Qdrant (векторная БД) для индексации документов, IndexedDB + Dexie.js (клиентское хранилище)  
**Testing**: Jest/Vitest (unit-тесты для бэкенда, критичные функции)  
**Target Platform**: Linux server, современные браузеры (Chrome, Firefox, Safari)
**Project Type**: Web application (backend + frontend)  
**Performance Goals**: Загрузка документа до 50MB - подтверждение в течение 10 секунд, поиск по документам - результаты в течение 2 секунд для базы до 1000 документов  
**Constraints**: Backend RAM <1GB (исключая внешние сервисы типа LLM), файлы до 200MB, поддержка форматов: PDF, TXT, MD  
**Scale/Scope**: До 1000 документов, одновременная загрузка до 10 документов

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Принцип | Статус | Комментарий |
|---------|--------|-------------|
| Простая организация для MVP | ✅ PASS | Используем Fastify + React, без избыточной архитектуры |
| React + TypeScript frontend | ✅ PASS | React 18+, TypeScript, Vite 5+ |
| Node + TypeScript backend | ✅ PASS | Fastify 4+, Node.js 20+ |
| Prettier | ✅ PASS | Будет настроен в проекте |
| RAM <1GB для backend | ✅ PASS | Qdrant оптимизирован под <1GB RAM |
| Docker/docker-compose | ✅ PASS | Все сервисы будут контейнеризированы |
| SOLID, DRY, KISS | ✅ PASS | Применяются при разработке |
| camelCase для компонентов | ✅ PASS | Следуем стандарту |
| Русские комментарии | ✅ PASS | Будут использоваться |
| Unit-тесты для backend | ✅ PASS | Планируем тестирование критичных функций |
| Без UI тестов | ✅ PASS | UI тесты не требуются |
| Conventional commits | ✅ PASS | Один коммит на задачу |

**Результат**: Все принципы соблюдены. Можно продолжать.

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)
<!--
  ACTION REQUIRED: Replace the placeholder tree below with the concrete layout
  for this feature. Delete unused options and expand the chosen structure with
  real paths (e.g., apps/admin, packages/something). The delivered plan must
  not include Option labels.
-->

```text
admin-backend/
├── src/
│   ├── config/
│   │   └── qdrant.ts              # Конфигурация подключения к Qdrant
│   ├── models/
│   │   ├── Document.ts            # Модель документа
│   │   ├── Category.ts            # Модель категории
│   │   └── DocumentIndex.ts       # Модель индекса документа
│   ├── services/
│   │   ├── documentService.ts     # Сервис управления документами
│   │   ├── textExtractor.ts       # Извлечение текста из PDF/TXT/MD
│   │   ├── vectorIndexService.ts  # Работа с векторной БД Qdrant
│   │   └── categoryService.ts     # Сервис управления категориями
│   ├── api/
│   │   ├── routes/
│   │   │   ├── documents.ts       # REST API для документов
│   │   │   └── categories.ts      # REST API для категорий
│   │   └── middleware/
│   │       ├── auth.ts            # JWT аутентификация
│   │       └── upload.ts          # Middleware для загрузки файлов
│   └── app.ts                     # Точка входа Fastify
├── tests/
│   └── unit/
│       ├── documentService.test.ts
│       ├── textExtractor.test.ts
│       └── vectorIndexService.test.ts
└── package.json

admin-frontend/
├── src/
│   ├── components/
│   │   ├── DocumentUpload/        # Компонент загрузки документов
│   │   ├── DocumentList/          # Список документов
│   │   ├── DocumentViewer/        # Просмотр документа
│   │   └── CategoryManager/       # Управление категориями
│   ├── pages/
│   │   ├── UploadPage.tsx         # Страница загрузки
│   │   ├── DocumentsPage.tsx      # Страница списка документов
│   │   └── AdminPage.tsx          # Админ-панель
│   ├── services/
│   │   ├── api.ts                 # API клиент
│   │   └── documentApi.ts         # API для документов
│   └── stores/
│       └── documentStore.ts       # Хранилище документов (IndexedDB)
└── package.json

docker/
├── docker-compose.yml             # Docker Compose с Qdrant
├── Dockerfile.backend
├── Dockerfile.frontend            # Мульти-стейдж сборка фронтенда
└── nginx.conf                     # Конфигурация nginx для фронтенда

/data/documents/                   # Локальное хранилище файлов
/data/backups/                     # Хранилище резервных копий
```

**Structure Decision**: Выбрана структура Web application (Option 2) с разделением на backend (Fastify) и frontend (React + Vite). Документы хранятся в файловой системе сервера (`/data/documents/`), а их векторные представления — в Qdrant. Используется Docker для оркестрации сервисов.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Dockerfile.frontend added | Constitution requires docker for all services | Single Dockerfile for backend only - frontend needs separate build stage with nginx |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |
