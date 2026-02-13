# Research: База данных документации по ретро-автомобилям

**Feature**: 002-retro-docs-db  
**Date**: 2026-02-11

## 1. Выбор векторной базы данных

### Decision: Qdrant (self-hosted)

**Rationale**:
- Оптимизирован для ограниченных ресурсов (<1GB RAM) - критично по constitution
- Self-hosted (не облачный) - нет зависимости от внешних сервисов
- Отличная производительность на небольших датасетах (сотни документов)
- Поддержка фильтрации по метаданным (марка, модель авто)
- REST API и официальный JS клиент
- Docker-образ легковесный (~50MB)

**Alternatives considered**:
- **Pinecone**: Облачный сервис, требует API ключ, не подходит для self-hosted
- **Weaviate**: Тяжелее в развертывании, требует больше RAM
- **Chroma**: Меньше зрелость, проблемы с production-ready

**Configuration for <1GB RAM**:
```yaml
# docker-compose.yml для Qdrant
qdrant:
  image: qdrant/qdrant:v1.7.0
  environment:
    - QDRANT__STORAGE__STORAGE_PATH=/qdrant/storage
    - QDRANT__STORAGE__WAL_CAPACITY_MB=32  # уменьшено для экономии RAM
```

## 2. Подход к эмбеддингам и семантическому поиску

### Decision: LangChain + локальные эмбеддинги через @xenova/transformers

**Rationale**:
- Локальные эмбеддинги без внешних API (OpenAI) - экономия и приватность
- @xenova/transformers работает в Node.js с моделями ONNX
- Модель `Xenova/all-MiniLM-L6-v2` - оптимальный баланс качество/размер (80MB)
- Поддержка русского языка (критично для советских авто)

**Chunking Strategy**:
- Размер чанка: 512 токенов
- Перекрытие: 50 токенов (сохранение контекста)
- Метаданные чанка: позиция в документе, заголовок раздела

**Alternatives considered**:
- **OpenAI API**: Требует интернет, плата за запросы, не подходит для оффлайн
- **Sentence-Transformers (Python)**: Требует Python runtime в контейнере

## 3. Фронтенд стек: Vite vs Next.js

### Decision: React 18 + Vite + Tailwind CSS + shadcn/ui

**Rationale**:
- Vite быстрее в разработке (HMR мгновенный)
- Меньше размер production бандла (~30% меньше чем Next.js)
- Нет необходимости в SSR (админ-панель не требует SEO)
- Tailwind + shadcn/ui - современный подход к UI

**Trade-offs**:
- Нет встроенного роутинга (нужен React Router)
- Нет Image optimization из коробки

**Alternatives considered**:
- **Next.js**: Тяжелее, SSR не нужен для админки, больше RAM

## 4. Бэкенд фреймворк

### Decision: Fastify

**Rationale**:
- Быстрее Express.js (20-30% по бенчмаркам)
- Меньше потребление памяти
- Встроенная валидация через JSON Schema
- Отличная поддержка TypeScript
- Плагин для multipart/form-data (загрузка файлов)

**Alternatives considered**:
- **Express.js**: Более зрелый, но медленнее и менее type-safe
- **NestJS**: Слишком тяжелый для MVP, много boilerplate

## 5. Обработка файлов и парсинг

### Decision: 
- **Markdown**: remark + unified (стандарт)
- **TXT**: Чтение как plain text + he для кодировок
- **Валидация**: file-type для проверки MIME типа

**Encoding handling**:
- Только UTF-8 согласно уточнению
- Использовать `iconv-lite` для детекции, но отклонять не-UTF8 с понятной ошибкой

**File size handling**:
- Стриминг для файлов >10MB
- chunked upload для файлов >50MB

## 6. Версионирование документов

### Decision: Git-like versioning с хранением дельт

**Rationale**:
- SHA-256 хеш содержимого как ID версии
- При обновлении: сохраняем новую версию, храним diff (опционально)
- Последняя версия - active, остальные в history

**Schema**:
```typescript
interface DocumentVersion {
  id: string;           // UUID
  documentId: string;   // ссылка на документ
  hash: string;         // SHA-256
  versionNumber: number;
  createdAt: Date;
  metadata: DocumentMetadata;
  changes?: string;     // JSON diff или описание изменений
}
```

## 7. Поиск и фильтрация

### Decision: Гибридный подход

**Semantic search** (векторный):
- Конвертируем запрос в эмбеддинг
- Ищем ближайшие векторы в Qdrant
- Score threshold: 0.7

**Full-text search**:
- Дополнительная фильтрация по метаданным (марка, модель)
- Keyword matching для точных совпадений

**API Design**:
```typescript
POST /api/search
{
  query: "момент затяжки головки",  // семантический поиск
  filters: {
    brand: "ВАЗ",
    model: "2107"
  },
  limit: 10
}
```

## 8. Технические ограничения и решения

### RAM <1GB

**Оптимизации**:
- Qdrant: WAL capacity 32MB, limited cache
- Node.js: `--max-old-space-size=512` (ограничение heap)
- Embeddings: batch processing (по 5 файлов за раз)
- Не храним файлы в памяти (стриминг)

### Docker Compose структура

```yaml
services:
  qdrant:
    image: qdrant/qdrant:v1.7.0
    mem_limit: 256m
    
  backend:
    build: ./backend
    mem_limit: 512m
    environment:
      - NODE_OPTIONS=--max-old-space-size=400
      
  frontend:
    build: ./frontend
    nginx для статики
```

## 9. Безопасность

### Decision: Базовая защита

**Measures**:
- Валидация MIME типа (только text/plain, text/markdown)
- Лимит размера файла: 100MB
- Rate limiting на upload endpoint (10 файлов/мин)
- Санитизация метаданных (XSS prevention)

**Note**: Аутентификация не требуется согласно уточнению (открытый доступ)

## 10. Сводка решений

| Компонент | Выбор | Обоснование |
|-----------|-------|-------------|
| Векторная БД | Qdrant | Self-hosted, <256MB RAM, фильтрация |
| Эмбеддинги | @xenova/transformers | Локальные, русский язык, 80MB |
| Фронтенд | React + Vite + Tailwind | Быстро, мало RAM, shadcn/ui |
| Бэкенд | Fastify | Быстрый, type-safe, легковесный |
| Парсинг | remark + unified | Стандарт для MD, txt как есть |
| Версионирование | SHA-256 + дельты | Git-like, эффективно |
| Поиск | Векторный + фильтры | Семантический + точный |

## Открытые вопросы (для уточнения)

Все NECESSARY CLARIFICATION из Technical Context решены в ходе исследования выше.
