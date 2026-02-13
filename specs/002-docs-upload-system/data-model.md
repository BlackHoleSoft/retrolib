# Data Model: Система загрузки и управления документацией

**Feature**: Система загрузки и управления технической документацией  
**Date**: 2026-02-13  
**Status**: Phase 1 Complete

---

## Разделение доступа по сервисам

| Сущность | backend (пользователи) | admin-backend (админы) | Описание |
|----------|------------------------|------------------------|----------|
| **Document** | GET (read-only) | CRUD + Upload | Документы - чтение для всех, управление только админы |
| **Category** | GET (read-only) | CRUD | Категории - чтение для всех, управление только админы |
| **DocumentIndex** | GET (search) | CRUD + Indexing | Индекс - поиск для всех, управление только админы |
| **Chat/Query** | CRUD | - | История чатов только пользователи |
| **User** | GET (profile) | GET (list) | Пользователи - профиль свои, список админам |

**Общая база данных**: SQLite используется обоими backend-сервисами через shared volume.

---

## Entity Relationship Diagram

```
SQLite Database:
┌─────────────────┐       ┌──────────────────┐
│    Category     │       │    Document      │
├─────────────────┤       ├──────────────────┤
│ id: PK          │       │ id: PK           │
│ name: string    │◄──────│ title: string    │
│ description:    │   M:N │ description:     │
│   string        │       │   string         │
│ parentId: FK    │       │ filename: string │
│ sortOrder: int  │       │ filePath: string │
└─────────────────┘       │ fileSize: int    │
                           │ mimeType: string │
┌─────────────────┐       │ pageCount: int?  │
│ DocumentCategory│       │ status: enum     │
├─────────────────┤       │ createdAt: date  │
│ documentId: FK  │       │ updatedAt: date  │
│ categoryId: FK  │       └──────────────────┘
└─────────────────┘                │
                                    │ 1:1
                                    ▼
                           ┌──────────────────┐
                           │ DocumentIndex    │  (FTS5)
                           ├──────────────────┤
                           │ documentId: FK   │
                           │ title: string    │
                           │ content: text    │
                           │ indexedAt: date  │
                           │ version: string  │
                           └──────────────────┘

Qdrant Vector Database:
┌─────────────────────────┐
│  Collection:            │
│  document_chunks        │
├─────────────────────────┤
│ id: UUID                │
│ vector: float[384]      │
│ payload:                │
│   - documentId          │
│   - chunkIndex          │
│   - content             │
│   - pageNumber          │
│   - categoryIds[]       │
└─────────────────────────┘
```

---

## Entities

### 1. Document (Документ)

Представляет загруженный файл технической документации.

**Fields:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | UUID | Yes | Уникальный идентификатор (PK) |
| `title` | VARCHAR(255) | Yes | Название документа |
| `description` | TEXT | No | Описание документа |
| `originalFilename` | VARCHAR(255) | Yes | Оригинальное имя файла |
| `storagePath` | VARCHAR(500) | Yes | Путь к файлу в хранилище (UUID-based) |
| `fileSize` | BIGINT | Yes | Размер файла в байтах |
| `mimeType` | VARCHAR(100) | Yes | MIME-тип файла |
| `extension` | VARCHAR(10) | Yes | Расширение файла (.pdf, .txt, .md) |
| `pageCount` | INTEGER | No | Количество страниц (для PDF) |
| `wordCount` | INTEGER | No | Количество слов |
| `status` | ENUM | Yes | Статус индексации: `pending`, `processing`, `completed`, `error` |
| `errorMessage` | TEXT | No | Сообщение об ошибке индексации |
| `createdAt` | DATETIME | Yes | Дата загрузки |
| `updatedAt` | DATETIME | Yes | Дата последнего обновления |
| `indexedAt` | DATETIME | No | Дата индексации |
| `uploadedBy` | VARCHAR(100) | Yes | ID пользователя, загрузившего документ |

**Validation Rules:**
- `title`: минимум 1 символ, максимум 255
- `fileSize`: максимум 200MB (209715200 байт)
- `extension`: только `.pdf`, `.txt`, `.md`
- `mimeType`: должен соответствовать расширению и magic bytes

**State Transitions:**
```
pending → processing → completed
   ↓          ↓
error ←──────┘
```

---

### 2. Category (Категория)

Иерархическая структура для организации документов.

**Fields:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | UUID | Yes | Уникальный идентификатор (PK) |
| `name` | VARCHAR(100) | Yes | Название категории |
| `description` | TEXT | No | Описание категории |
| `parentId` | UUID | No | ID родительской категории (FK, self-reference) |
| `sortOrder` | INTEGER | Yes | Порядок отображения (default: 0) |
| `color` | VARCHAR(7) | No | Цвет для визуального выделения (#RRGGBB) |
| `createdAt` | DATETIME | Yes | Дата создания |
| `updatedAt` | DATETIME | Yes | Дата обновления |

**Validation Rules:**
- `name`: уникальность в рамках родительской категории
- `parentId`: не может ссылаться на себя или потомков (no cycles)
- Максимальная глубина иерархии: 5 уровней

**Example Hierarchy:**
```
ЗИЛ (parentId: null)
├── ЗИЛ-130 (parentId: <зил_id>)
│   ├── Руководство по ремонту (parentId: <зил-130_id>)
│   └── Каталог запчастей (parentId: <зил-130_id>)
└── ЗИЛ-131 (parentId: <зил_id>)
ГАЗ (parentId: null)
└── ГАЗ-21 (parentId: <газ_id>)
```

---

### 3. DocumentCategory (Связь документ-категория)

Связующая таблица для M:N отношения между документами и категориями.

**Fields:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `documentId` | UUID | Yes | ID документа (FK) |
| `categoryId` | UUID | Yes | ID категории (FK) |
| `assignedAt` | DATETIME | Yes | Дата назначения |
| `assignedBy` | VARCHAR(100) | Yes | ID пользователя, назначившего категорию |

**Constraints:**
- PK: (`documentId`, `categoryId`)
- ON DELETE CASCADE для обеих ссылок

---

### 4. DocumentIndex (Индекс документа)

Извлеченное текстовое содержимое для полнотекстового поиска (SQLite FTS5).

**Примечание**: Данная сущность используется для традиционного полнотекстового поиска. Для семантического поиска используется Qdrant (см. сущность VectorDocumentChunk ниже).

**Fields:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `documentId` | UUID | Yes | ID документа (PK, FK) |
| `title` | VARCHAR(255) | Yes | Название для индексации (копия из Document) |
| `content` | TEXT | Yes | Извлеченный текстовый контент |
| `contentPreview` | VARCHAR(500) | Yes | Первые 500 символов контента |
| `indexedAt` | DATETIME | Yes | Дата индексации |
| `indexVersion` | VARCHAR(20) | Yes | Версия алгоритма индексации (semver) |
| `language` | VARCHAR(10) | No | Определенный язык документа (ru, en) |
| `tokenCount` | INTEGER | No | Количество токенов/слов |

**FTS5 Virtual Table:**
```sql
CREATE VIRTUAL TABLE document_search USING fts5(
  document_id UNINDEXED,
  title,
  content,
  content='DocumentIndex',
  content_rowid='rowid',
  tokenize='porter unicode61 remove_diacritics 1'
);
```

---

## Database Schema (SQLite)

**Примечание**: Все таблицы находятся в одной SQLite БД, доступ к которой осуществляется:
- `backend` (пользовательский API) - только чтение (SELECT) для documents, categories, document_index
- `admin-backend` (админ API) - полный CRUD доступ

```sql
-- Документы
-- backend: SELECT (read-only для пользователей)
-- admin-backend: INSERT, UPDATE, DELETE (CRUD для админов)
CREATE TABLE documents (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    original_filename TEXT NOT NULL,
    storage_path TEXT NOT NULL UNIQUE,
    file_size INTEGER NOT NULL,
    mime_type TEXT NOT NULL,
    extension TEXT NOT NULL,
    page_count INTEGER,
    word_count INTEGER,
    status TEXT NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'processing', 'completed', 'error')),
    error_message TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    indexed_at DATETIME,
    uploaded_by TEXT NOT NULL
);

-- Индексы для документов
CREATE INDEX idx_documents_status ON documents(status);
CREATE INDEX idx_documents_created ON documents(created_at);
CREATE INDEX idx_documents_extension ON documents(extension);

-- Категории (иерархическая структура)
-- backend: SELECT (read-only для построения дерева категорий)
-- admin-backend: INSERT, UPDATE, DELETE (CRUD для админов)
CREATE TABLE categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    parent_id TEXT,
    sort_order INTEGER DEFAULT 0,
    color TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE CASCADE
);

-- Индексы для категорий
CREATE INDEX idx_categories_parent ON categories(parent_id);
CREATE INDEX idx_categories_sort ON categories(sort_order);

-- Связь документов с категориями (M:N)
-- backend: SELECT (read-only для фильтрации)
-- admin-backend: INSERT, DELETE (CRUD для админов)
CREATE TABLE document_categories (
    document_id TEXT NOT NULL,
    category_id TEXT NOT NULL,
    assigned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    assigned_by TEXT NOT NULL,
    PRIMARY KEY (document_id, category_id),
    FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
);

-- Индекс для быстрого поиска документов по категории
CREATE INDEX idx_doc_categories_category ON document_categories(category_id);

-- Индекс документа (для поиска)
-- backend: SELECT (read-only для FTS5 поиска)
-- admin-backend: INSERT, UPDATE, DELETE (CRUD для админов)
CREATE TABLE document_index (
    document_id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    content_preview TEXT NOT NULL,
    indexed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    index_version TEXT NOT NULL,
    language TEXT,
    token_count INTEGER,
    FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE
);

-- FTS5 виртуальная таблица для полнотекстового поиска
CREATE VIRTUAL TABLE document_search USING fts5(
    document_id UNINDEXED,
    title,
    content,
    content='document_index',
    content_rowid='rowid'
);

-- Триггеры для синхронизации FTS5
CREATE TRIGGER document_index_ai AFTER INSERT ON document_index BEGIN
    INSERT INTO document_search(document_id, title, content)
    VALUES (new.document_id, new.title, new.content);
END;

CREATE TRIGGER document_index_ad AFTER DELETE ON document_index BEGIN
    INSERT INTO document_search(document_search, rowid, document_id, title, content)
    VALUES ('delete', old.rowid, old.document_id, old.title, old.content);
END;

CREATE TRIGGER document_index_au AFTER UPDATE ON document_index BEGIN
    INSERT INTO document_search(document_search, rowid, document_id, title, content)
    VALUES ('delete', old.rowid, old.document_id, old.title, old.content);
    INSERT INTO document_search(document_id, title, content)
    VALUES (new.document_id, new.title, new.content);
END;

-- Триггер для автоматического обновления updated_at
CREATE TRIGGER documents_updated_at AFTER UPDATE ON documents BEGIN
    UPDATE documents SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TRIGGER categories_updated_at AFTER UPDATE ON categories BEGIN
    UPDATE categories SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;
```

---

## Vector Database Schema (Qdrant)

**Примечание**: Qdrant используется для семантического поиска документов через векторные эмбеддинги. SQLite (сущность DocumentIndex) используется для традиционного полнотекстового поиска (FTS5).

### Collection: document_chunks

Хранит векторные представления фрагментов текстов документов.

**Collection Configuration:**
```json
{
  "vectors": {
    "size": 384,
    "distance": "Cosine"
  },
  "optimizers_config": {
    "default_segment_number": 2
  }
}
```

**Point Structure:**

| Field | Type | Description |
|-------|------|-------------|
| `id` | UUID | Уникальный идентификатор чанка |
| `vector` | float[384] | Векторное представление текста (эмбеддинг) |
| `payload.documentId` | UUID | Ссылка на документ в SQLite |
| `payload.chunkIndex` | integer | Порядковый номер чанка в документе |
| `payload.content` | string | Текстовое содержимое чанка |
| `payload.pageNumber` | integer | Номер страницы (для PDF) |
| `payload.categoryIds` | string[] | ID категорий документа |
| `payload.createdAt` | timestamp | Дата создания |

---

### 5. VectorDocumentChunk (Векторный чанк документа)

Представляет фрагмент текста документа с его векторным эмбеддингом, хранящимся в Qdrant.

**Fields:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | UUID | Yes | Уникальный идентификатор чанка (PK) |
| `documentId` | UUID | Yes | ID документа в SQLite (FK) |
| `chunkIndex` | INTEGER | Yes | Порядковый номер чанка |
| `content` | TEXT | Yes | Текстовое содержимое фрагмента |
| `vector` | float[384] | Yes | Векторное представление (эмбеддинг) |
| `pageNumber` | INTEGER | No | Номер страницы (для PDF) |
| `categoryIds` | string[] | No | ID категорий для фильтрации |
| `createdAt` | DATETIME | Yes | Дата создания |

**Constraints:**
- Размер чанка: 500-1000 токенов
- Перекрытие между чанками: 100 токенов
- Уникальность: (`documentId`, `chunkIndex`)

**Chunking Strategy:**
```
Документ → Разбиение на чанки → Генерация эмбеддингов → Сохранение в Qdrant
```

**Vector Generation:**
- Модель: all-MiniLM-L6-v2 (384 dimensions) или аналог
- Локальное выполнение через ONNX Runtime
- Батчевая обработка для оптимизации

---

## TypeScript Interfaces

```typescript
// Enums
enum DocumentStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  ERROR = 'error'
}

enum FileExtension {
  PDF = '.pdf',
  TXT = '.txt',
  MD = '.md'
}

// Entities
interface Document {
  id: string;
  title: string;
  description?: string;
  originalFilename: string;
  storagePath: string;
  fileSize: number;
  mimeType: string;
  extension: FileExtension;
  pageCount?: number;
  wordCount?: number;
  status: DocumentStatus;
  errorMessage?: string;
  createdAt: Date;
  updatedAt: Date;
  indexedAt?: Date;
  uploadedBy: string;
}

interface Category {
  id: string;
  name: string;
  description?: string;
  parentId?: string;
  sortOrder: number;
  color?: string;
  createdAt: Date;
  updatedAt: Date;
  children?: Category[]; // Для иерархического представления
}

interface DocumentCategory {
  documentId: string;
  categoryId: string;
  assignedAt: Date;
  assignedBy: string;
}

interface DocumentIndex {
  documentId: string;
  title: string;
  content: string;
  contentPreview: string;
  indexedAt: Date;
  indexVersion: string;
  language?: string;
  tokenCount?: number;
}

// Qdrant Vector Entity
interface VectorDocumentChunk {
  id: string;
  documentId: string;
  chunkIndex: number;
  content: string;
  vector: number[]; // 384 dimensions
  pageNumber?: number;
  categoryIds?: string[];
  createdAt: Date;
}

// DTOs для API
interface CreateDocumentDTO {
  title: string;
  description?: string;
  categoryIds: string[];
}

interface UpdateDocumentDTO {
  title?: string;
  description?: string;
  categoryIds?: string[];
}

interface CreateCategoryDTO {
  name: string;
  description?: string;
  parentId?: string;
  sortOrder?: number;
  color?: string;
}

interface UpdateCategoryDTO {
  name?: string;
  description?: string;
  sortOrder?: number;
  color?: string;
}

// Search
interface SearchResult {
  document: Document;
  relevance: number;
  highlights: string[];
}

interface SearchQuery {
  q: string;
  categoryIds?: string[];
  extensions?: FileExtension[];
  limit?: number;
  offset?: number;
}
```

---

## Constraints & Business Rules

### Document Constraints
1. **Unique storage path**: Каждый файл хранится по уникальному пути
2. **File size limit**: Максимум 200MB (проверка на уровне приложения)
3. **Supported formats**: Только PDF, TXT, MD
4. **Immutable file**: После загрузки файл нельзя изменить, только заменить
5. **Soft delete**: Документы помечаются как удаленные, но остаются в БД

### Category Constraints
1. **No cycles**: Иерархия не может содержать циклов
2. **Max depth**: Максимум 5 уровней вложенности
3. **Unique names**: Название уникально в рамках родительской категории
4. **Protected root**: Корневые категории нельзя удалить если есть дочерние

### Indexing Constraints
1. **Async processing**: Индексация происходит асинхронно после загрузки
2. **Version control**: При изменении алгоритма требуется переиндексация
3. **Partial failure**: Ошибка индексации не удаляет документ

---

## Query Patterns

### Поиск документов по категории
```sql
SELECT d.* 
FROM documents d
JOIN document_categories dc ON d.id = dc.document_id
WHERE dc.category_id = ?
ORDER BY d.created_at DESC;
```

### Полнотекстовый поиск
```sql
SELECT d.*, di.content_preview, rank
FROM document_search ds
JOIN documents d ON ds.document_id = d.id
JOIN document_index di ON d.id = di.document_id
WHERE document_search MATCH ?
ORDER BY rank;
```

### Получение иерархии категорий
```sql
WITH RECURSIVE category_tree AS (
    SELECT *, 0 as level
    FROM categories
    WHERE parent_id IS NULL
    
    UNION ALL
    
    SELECT c.*, ct.level + 1
    FROM categories c
    JOIN category_tree ct ON c.parent_id = ct.id
    WHERE ct.level < 5
)
SELECT * FROM category_tree ORDER BY level, sort_order;
```
