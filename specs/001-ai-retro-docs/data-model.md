# Data Model: ИИ-чат для документации ретро-автомобилей

**Feature**: ИИ-чат для поиска по технической документации ретро-автомобилей  
**Date**: 2026-02-11  
**Status**: ✅ Draft

---

## Overview

Модель данных описывает сущности для системы ИИ-чата по технической документации ретро-автомобилей. Данные хранятся локально в браузере пользователя (IndexedDB) без серверной аутентификации.

---

## Entities

### 1. Chat (Диалог)

Описание: Последовательность сообщений между пользователем и ИИ-ассистентом.

**Fields**:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string (UUID) | ✅ | Уникальный идентификатор диалога |
| `title` | string | ✅ | Заголовок диалога (первые 50 символов первого вопроса) |
| `createdAt` | Date (ISO 8601) | ✅ | Дата создания диалога |
| `updatedAt` | Date (ISO 8601) | ✅ | Дата последнего обновления |
| `messages` | Message[] | ✅ | Массив сообщений в диалоге |
| `isFavorite` | boolean | ✅ | Флаг: диалог сохранен в избранное |

**Constraints**:
- `title`: максимум 100 символов
- `messages`: минимум 1 сообщение при создании

**State Transitions**:
```
[created] → [active] → [archived/deleted]
```

---

### 2. Message (Сообщение)

Описание: Отдельная запись в диалоге - вопрос пользователя или ответ ИИ-ассистента.

**Fields**:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string (UUID) | ✅ | Уникальный идентификатор сообщения |
| `chatId` | string (UUID) | ✅ | ID родительского диалога |
| `role` | enum | ✅ | Тип отправителя: `user` или `assistant` |
| `content` | string | ✅ | Текст сообщения |
| `createdAt` | Date (ISO 8601) | ✅ | Временная метка создания |
| `sources` | Source[] | ❌ | Источники документации (только для ответов assistant) |
| `metadata` | MessageMetadata | ❌ | Дополнительная метаинформация |

**Constraints**:
- `content`: минимум 1 символ, максимум 10000 символов
- `sources`: только для сообщений с `role: 'assistant'`

**MessageMetadata**:

| Field | Type | Description |
|-------|------|-------------|
| `processingTime` | number | Время обработки запроса (мс) |
| `tokensUsed` | number | Количество использованных токенов |
| `model` | string | Название использованной модели |

---

### 3. Source (Источник документации)

Описание: Ссылка на конкретное место в технической документации, использованное для формирования ответа.

**Fields**:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string (UUID) | ✅ | Уникальный идентификатор источника |
| `documentName` | string | ✅ | Название документа (например, "Руководство по ремонту ГАЗ 24") |
| `page` | string | ❌ | Номер страницы или раздела |
| `section` | string | ❌ | Название раздела |
| `relevanceScore` | number | ✅ | Оценка релевантности (0.0 - 1.0) |
| `content` | string | ✅ | Фрагмент текста из документации |

**Constraints**:
- `relevanceScore`: диапазон 0.0 - 1.0
- `documentName`: максимум 200 символов

---

### 4. Favorite (Избранный ответ)

Описание: Сохраненный пользователем ответ ИИ-ассистента для быстрого доступа.

**Fields**:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string (UUID) | ✅ | Уникальный идентификатор записи избранного |
| `chatId` | string (UUID) | ✅ | ID исходного диалога |
| `messageId` | string (UUID) | ✅ | ID сохраненного сообщения (ответа) |
| `question` | string | ✅ | Исходный вопрос пользователя |
| `answer` | string | ✅ | Текст ответа ИИ-ассистента |
| `sources` | Source[] | ❌ | Источники документации |
| `createdAt` | Date (ISO 8601) | ✅ | Дата сохранения в избранное |
| `notes` | string | ❌ | Пользовательские заметки |

**Constraints**:
- `question`: максимум 500 символов
- `answer`: максимум 10000 символов
- `notes`: максимум 1000 символов

---

### 5. Document (Документация) - Backend Only

Описание: Техническое руководство или справочник, загруженное в векторную базу данных.

**Fields**:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string (UUID) | ✅ | Уникальный идентификатор документа |
| `title` | string | ✅ | Название документа |
| `description` | string | ❌ | Описание документа |
| `carModel` | string | ✅ | Модель автомобиля (например, "ГАЗ 24") |
| `carBrand` | string | ✅ | Марка автомобиля (например, "ГАЗ") |
| `year` | number | ❌ | Год выпуска |
| `documentType` | enum | ✅ | Тип: `manual`, `repair_guide`, `parts_catalog` |
| `fileUrl` | string | ❌ | Ссылка на файл документа |
| `totalPages` | number | ❌ | Общее количество страниц |
| `createdAt` | Date (ISO 8601) | ✅ | Дата добавления |
| `updatedAt` | Date (ISO 8601) | ✅ | Дата последнего обновления |

**Constraints**:
- `title`: максимум 200 символов
- `year`: 1900 - текущий год

---

### 6. DocumentChunk (Фрагмент документа) - Backend Only

Описание: Фрагмент текста из документации с векторным эмбеддингом для семантического поиска.

**Fields**:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string (UUID) | ✅ | Уникальный идентификатор фрагмента |
| `documentId` | string (UUID) | ✅ | ID родительского документа |
| `content` | string | ✅ | Текстовое содержимое фрагмента |
| `embedding` | number[] | ✅ | Векторный эмбеддинг (384 или 768 dimensions) |
| `page` | string | ❌ | Номер страницы |
| `section` | string | ❌ | Название раздела |
| `chunkIndex` | number | ✅ | Порядковый номер фрагмента в документе |
| `metadata` | ChunkMetadata | ❌ | Метаданные фрагмента |

**Constraints**:
- `content`: максимум 2000 символов (оптимально для поиска)
- `embedding`: размерность зависит от модели (384 для MiniLM)

**ChunkMetadata**:

| Field | Type | Description |
|-------|------|-------------|
| `keywords` | string[] | Ключевые слова фрагмента |
| `technicalTerms` | string[] | Технические термины |
| `language` | string | Язык фрагмента (ru/en) |

---

## Entity Relationships

```
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│    Chat     │       │   Message   │       │   Source    │
├─────────────┤       ├─────────────┤       ├─────────────┤
│ id          │◄──────┤ chatId      │       │ id          │
│ title       │       │ id          │◄─────┤ messageId   │
│ messages[]  │──────►│ role        │       │ documentName│
│ createdAt   │       │ content     │       │ page        │
│ updatedAt   │       │ sources[]   │──────►│ section     │
│ isFavorite  │       │ createdAt   │       │ relevance   │
└─────────────┘       └─────────────┘       └─────────────┘
        │                                            ▲
        │                                            │
        ▼                                            │
┌─────────────┐                                      │
│   Favorite  │                                      │
├─────────────┤                                      │
│ id          │                                      │
│ chatId      │                                      │
│ messageId   │                                      │
│ question    │                                      │
│ answer      │                                      │
│ sources[]   │──────────────────────────────────────┘
│ createdAt   │
│ notes       │
└─────────────┘

Backend Only:
┌─────────────┐       ┌─────────────┐
│  Document   │       │DocumentChunk│
├─────────────┤       ├─────────────┤
│ id          │◄──────┤ documentId  │
│ title       │       │ id          │
│ carModel    │       │ content     │
│ carBrand    │       │ embedding[] │
│ year        │       │ page        │
│ fileUrl     │       │ section     │
│ chunks[]    │──────►│ chunkIndex  │
└─────────────┘       └─────────────┘
```

---

## Validation Rules

### Chat Validation

```typescript
const chatValidation = {
  title: {
    required: true,
    maxLength: 100,
    pattern: 'non-empty string'
  },
  messages: {
    required: true,
    minLength: 1,
    maxLength: 1000
  }
};
```

### Message Validation

```typescript
const messageValidation = {
  content: {
    required: true,
    minLength: 1,
    maxLength: 10000,
    sanitize: true // XSS protection
  },
  role: {
    required: true,
    enum: ['user', 'assistant']
  }
};
```

### Favorite Validation

```typescript
const favoriteValidation = {
  question: {
    required: true,
    maxLength: 500
  },
  answer: {
    required: true,
    maxLength: 10000
  },
  notes: {
    maxLength: 1000
  }
};
```

---

## Storage Strategy

### Client-side (IndexedDB)

```typescript
// Database schema
const dbSchema = {
  version: 1,
  stores: {
    chats: {
      keyPath: 'id',
      indexes: ['createdAt', 'updatedAt']
    },
    messages: {
      keyPath: 'id',
      indexes: ['chatId', 'createdAt']
    },
    favorites: {
      keyPath: 'id',
      indexes: ['createdAt', 'chatId']
    }
  }
};
```

### Server-side (Qdrant)

```yaml
# Collection configuration
collection_name: "document_chunks"
vector_size: 384  # Для all-MiniLM-L6-v2
distance: "Cosine"
```

---

## Data Flow

### Создание нового диалога

```
1. Пользователь вводит вопрос
2. Frontend создает Chat с title = первые 50 символов вопроса
3. Frontend создает Message (role: 'user')
4. Backend выполняет поиск по документации
5. Backend отправляет запрос к LLM с контекстом
6. LLM генерирует ответ
7. Backend создает Message (role: 'assistant') с sources
8. Frontend сохраняет в IndexedDB
```

### Добавление в избранное

```
1. Пользователь нажимает "Добавить в избранное" на сообщении
2. Frontend создает Favorite с:
   - chatId, messageId (ссылки)
   - question (предыдущее сообщение user)
   - answer (текущее сообщение assistant)
   - sources (копия из сообщения)
3. Frontend сохраняет в IndexedDB
4. Обновляется Chat.isFavorite = true
```

---

## TypeScript Interfaces

```typescript
// Frontend types (shared between client and server)

interface Chat {
  id: string;
  title: string;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
  messages: Message[];
  isFavorite: boolean;
}

interface Message {
  id: string;
  chatId: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  sources?: Source[];
  metadata?: MessageMetadata;
}

interface Source {
  id: string;
  documentName: string;
  page?: string;
  section?: string;
  relevanceScore: number;
  content: string;
}

interface MessageMetadata {
  processingTime: number;
  tokensUsed: number;
  model: string;
}

interface Favorite {
  id: string;
  chatId: string;
  messageId: string;
  question: string;
  answer: string;
  sources?: Source[];
  createdAt: string;
  notes?: string;
}

// Backend-only types

interface Document {
  id: string;
  title: string;
  description?: string;
  carModel: string;
  carBrand: string;
  year?: number;
  documentType: 'manual' | 'repair_guide' | 'parts_catalog';
  fileUrl?: string;
  totalPages?: number;
  createdAt: string;
  updatedAt: string;
}

interface DocumentChunk {
  id: string;
  documentId: string;
  content: string;
  embedding: number[];
  page?: string;
  section?: string;
  chunkIndex: number;
  metadata?: ChunkMetadata;
}

interface ChunkMetadata {
  keywords?: string[];
  technicalTerms?: string[];
  language?: string;
}
```

---

## Constraints & Limits

| Entity | Limit | Reason |
|--------|-------|--------|
| Messages per chat | 1000 | Производительность IndexedDB |
| Chats per user | 100 | Локальное хранилище (~10MB) |
| Favorites per user | 500 | UX - избранное должно быть избранным |
| Message content | 10000 chars | Предотвращение злоупотреблений |
| Document chunks | 2000 chars | Оптимальный размер для embeddings |
| IndexedDB total | ~50MB | Browser limit (with prompt) |

---

**Status**: ✅ Data model complete and ready for implementation.
