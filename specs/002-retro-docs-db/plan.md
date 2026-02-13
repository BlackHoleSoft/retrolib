# Implementation Plan: [FEATURE]

**Branch**: `[###-feature-name]` | **Date**: [DATE] | **Spec**: [link]
**Input**: Feature specification from `/specs/[###-feature-name]/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Создание системы управления базой знаний по ретро-автомобилям. Администратор загружает текстовые документы (txt/md), система извлекает метаданные и структурирует содержимое в семантические блоки с векторным представлением для поиска. Поддержка версионирования документов, полнотекстового поиска и навигации по маркам/моделям. Технический стек: React + Vite + Tailwind + shadcn на фронтенде, Node.js + Fastify + Qdrant на бэкенде.

## Technical Context

<!--
  ACTION REQUIRED: Replace the content in this section with the technical details
  for the project. The structure here is presented in advisory capacity to guide
  the iteration process.
-->

**Language/Version**: TypeScript (Node.js 20+ для бэкенда, ES2022 для фронтенда)
**Primary Dependencies**:
  - Бэкенд: Fastify (легковесный веб-фреймворк), @qdrant/js-client (векторная БД), langchain (для обработки текста и эмбеддингов)
  - Фронтенд: React 18 + Vite + Tailwind CSS + shadcn/ui, TanStack Query (для API)
**Storage**: Qdrant (векторная БД, self-hosted, оптимизирована под ресурсы <1GB RAM)
**Testing**: Vitest (фронтенд), Vitest/Node Test Runner (бэкенд unit-тесты)
**Target Platform**: Web-приложение (Docker, Linux сервер)
**Project Type**: web (backend + frontend)
**Performance Goals**: Обработка файлов 50MB за <2 минуты, поисковый ответ <500ms p95, одновременная загрузка до 100 файлов
**Constraints**: RAM <1GB, Docker deployment, UTF-8 только кодировка, только txt/md форматы
**Scale/Scope**: Сотни документов (не миллионы), открытый доступ (без аутентификации)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Gates Checklist

| Gate | Status | Notes |
|------|--------|-------|
| React + TypeScript фронтенд | ✅ PASS | React 18 + TypeScript |
| Node + TypeScript бэкенд | ✅ PASS | Node.js 20+ + TypeScript |
| Prettier используется | ✅ PASS | Настроить в обоих проектах |
| Docker + docker-compose | ✅ PASS | Требуется конфигурация |
| Ресурсы <1GB RAM | ✅ PASS | Qdrant оптимизирован под ограниченные ресурсы |
| Unit-тесты бэкенда | ✅ PASS | Vitest/Node Test Runner |
| Conventional commits | ✅ PASS | Требуется настройка |
| Ветка dev | ✅ PASS | Требуется создание |

### Identified Violations

**VIOLATION**: Constitution требует "React, Next + typescript", но выбран **Vite** вместо Next.js.

**Rationale**: Vite предоставляет более быструю разработку (HMR) и меньший размер бандла, что критично для ограниченных ресурсов сервера (<1GB RAM). Next.js требует больше ресурсов для SSR и не нужен для админ-панели (клиентское приложение без SEO-требований).

**Alternative Rejected**: Next.js отклонен из-за избыточности для админ-интерфейса и большего потребления ресурсов.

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
# Web application (backend + frontend)
backend/
├── src/
│   ├── config/           # Конфигурация (env, БД)
│   ├── models/           # Сущности (Document, SemanticBlock, Version)
│   ├── services/         # Бизнес-логика (parsing, embedding, search)
│   ├── api/              # API routes (Fastify)
│   │   ├── routes/
│   │   └── plugins/
│   └── utils/            # Утилиты (hash, validation)
├── tests/
│   └── unit/             # Unit-тесты критичных функций
├── Dockerfile
├── package.json
└── tsconfig.json

frontend/
├── src/
│   ├── components/       # React компоненты (shadcn/ui + custom)
│   │   ├── ui/          # shadcn компоненты
│   │   └── features/    # Фича-компоненты
│   ├── pages/           # Страницы приложения
│   ├── hooks/           # Custom React hooks
│   ├── services/        # API клиенты (TanStack Query)
│   └── types/           # TypeScript типы
├── public/
├── Dockerfile
├── package.json
├── vite.config.ts
├── tailwind.config.ts
└── tsconfig.json

# Infrastructure
docker-compose.yml       # Docker Compose для всего стека
.env.example            # Пример переменных окружения
```

**Structure Decision**: Выбрана структура веб-приложения с разделением на `backend/` и `frontend/` директории. Backend использует Fastify для минимального потребления ресурсов, frontend - React + Vite для быстрой разработки. Docker-compose объединяет сервисы (app, qdrant).

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Vite вместо Next.js | Быстрая HMR, меньший бандл, меньше RAM | Next.js требует SSR (не нужен для админки), больше ресурсов |
