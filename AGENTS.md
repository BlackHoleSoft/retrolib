# Проект RetroLib

## Краткое описание проекта

WEB чат с ИИ агентом для поиска информации по технической документации к ретро автомобилям. Пользователь может задавать вопросы по устройству, ремонту, допускам, моментам затяжки и другой информации, а ИИ ассистент будет отдавать точные ответы. Понравившийся ответ можно сохранить в избранное, чтобы можно было в будущем еще раз посмотреть информацию.

## Дополнительные инструкции для агента

Описывай все спецификации на русском языке. Веди диалог с пользователем на русском языке.

## Active Technologies
- TypeScript (Node.js 20+ для бэкенда, ES2022 для фронтенда) (001-ai-retro-docs)
- React 18+ (фреймворк фронтенда) (001-ai-retro-docs)
- Vite 5+ (сборщик фронтенда) (001-ai-retro-docs)
- Tailwind CSS 3.4+ (стилизация) (001-ai-retro-docs)
- shadcn/ui (UI компоненты на базе Radix UI) (001-ai-retro-docs)
- Fastify 4+ (backend фреймворк) (001-ai-retro-docs)
- Qdrant (векторная БД, self-hosted, оптимизирована под ресурсы <1GB RAM) (001-ai-retro-docs)
- Qwen3 4B (локальная LLM модель с OpenAI-compatible API) (001-ai-retro-docs)
- IndexedDB + Dexie.js (клиентское хранилище) (001-ai-retro-docs)
- TypeScript (Node.js 20+, ES2022) (002-docs-upload-system)
- TypeScript (Node.js 20+ для бэкенда, ES2022 для фронтенда) + Fastify 4+ (backend), React 18+ (frontend), Vite 5+ (сборщик), Tailwind CSS 3.4+ + shadcn/ui (UI) (002-docs-upload-system)
- Файловая система (`/data/documents/`) для хранения файлов, Qdrant (векторная БД) для индексации документов, IndexedDB + Dexie.js (клиентское хранилище) (002-docs-upload-system)

## Recent Changes
- 001-ai-retro-docs: Added React + Vite + Tailwind + shadcn/ui stack
- 001-ai-retro-docs: Added Fastify backend framework
- 001-ai-retro-docs: Added Qdrant + Qwen3 4B (OpenAI-compatible API) для RAG
- 001-ai-retro-docs: Added IndexedDB для клиентского хранилища
