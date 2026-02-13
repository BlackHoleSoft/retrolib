# Data Model: База данных документации

**Feature**: 002-retro-docs-db  
**Date**: 2026-02-11

## Entity Relationship Diagram

```
+----------------+       +---------------------+       +-------------------+
|   Document     |1     *|  SemanticBlock      |       |  DocumentVersion  |
+----------------+       +---------------------+       +-------------------+
| id (PK)        |<----->| id (PK)             |       | id (PK)           |
| sourceId (FK)  |       | documentId (FK)     |       | documentId (FK)   |
| title          |       | content             |       | hash              |
| brand          |       | embedding[]         |       | versionNumber     |
| model          |       | position            |       | metadata (JSON)   |
| year           |       | sectionTitle        |       | createdAt         |
| tags[]         |       | createdAt           |       | isActive          |
| currentVersion |       +---------------------+       +-------------------+
| createdAt      |              
| updatedAt      |       +---------------------+
+----------------+       |   SourceFile        |
                         +---------------------+
                         | id (PK)             |
                         | hash (unique)       |
                         | filename            |
                         | mimeType            |
                         | size                |
                         | uploadedAt          |
                         +---------------------+
```

## Entities

### 1. Document (Документ)

Единица хранения справочной информации.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| id | UUID | ✅ | Уникальный идентификатор документа |
| sourceId | UUID | ✅ | Ссылка на SourceFile |
| title | string(500) | ✅ | Название документа |
| brand | string(100) | ✅ | Марка автомобиля (ВАЗ, ГАЗ, Москвич) |
| model | string(100) | ✅ | Модель автомобиля (2107, 3110, 2141) |
| year | number | ❌ | Год выпуска или диапазон |
| tags | string[] | ❌ | Тематические теги (двигатель, КПП, электрика) |
| documentType | enum | ✅ | Тип: 'manual', 'reference', 'catalog', 'guide' |
| currentVersion | number | ✅ | Текущий номер версии (начинается с 1) |
| createdAt | datetime | ✅ | Дата создания |
| updatedAt | datetime | ✅ | Дата последнего обновления |

**Indexes**:
- PRIMARY KEY (id)
- INDEX (brand, model) - для фильтрации
- INDEX (tags) - для поиска по тегам
- INDEX (sourceId) - для связи с файлом

**Validation Rules**:
- brand: минимум 2 символа, только буквы/цифры/пробелы
- model: минимум 1 символ
- title: минимум 5 символов
- tags: максимум 10 тегов, каждый до 50 символов

---

### 2. SemanticBlock (Семантический блок)

Логическая часть документа с векторным представлением для поиска.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| id | UUID | ✅ | Уникальный идентификатор блока |
| documentId | UUID | ✅ | Ссылка на Document |
| content | text | ✅ | Текстовое содержимое блока |
| embedding | float[384] | ✅ | Векторное представление (MiniLM-L6-v2) |
| position | number | ✅ | Позиция в документе (порядковый номер) |
| sectionTitle | string(200) | ❌ | Заголовок раздела (если есть) |
| charStart | number | ✅ | Начальная позиция в оригинальном тексте |
| charEnd | number | ✅ | Конечная позиция в оригинальном тексте |
| createdAt | datetime | ✅ | Дата создания |

**Indexes**:
- PRIMARY KEY (id)
- INDEX (documentId) - для получения блоков документа
- VECTOR INDEX (embedding) - для семантического поиска в Qdrant

**Validation Rules**:
- content: минимум 50 символов (фильтруем слишком маленькие блоки)
- embedding: ровно 384 float значений
- charEnd > charStart

**Chunking Strategy**:
- Размер блока: 512 токенов (~2000 символов)
- Перекрытие: 50 токенов между блоками

---

### 3. DocumentVersion (Версия документа)

Историческая запись изменений документа.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| id | UUID | ✅ | Уникальный идентификатор версии |
| documentId | UUID | ✅ | Ссылка на Document |
| hash | string(64) | ✅ | SHA-256 хеш содержимого |
| versionNumber | number | ✅ | Номер версии (1, 2, 3...) |
| metadata | JSON | ✅ | Копия метаданных на момент версии |
| changes | text | ❌ | Описание изменений или JSON diff |
| createdAt | datetime | ✅ | Дата создания версии |
| isActive | boolean | ✅ | Активная ли версия (только одна true) |

**Indexes**:
- PRIMARY KEY (id)
- UNIQUE (documentId, versionNumber)
- INDEX (hash) - для проверки дубликатов
- INDEX (documentId, isActive) - для получения активной версии

**Validation Rules**:
- hash: ровно 64 hex символа
- versionNumber: > 0, уникален в рамках документа
- Только одна isActive=true на документ

**State Transitions**:
```
[Upload v1] -> isActive: true, versionNumber: 1
[Upload v2] -> isActive: true (v1 becomes false), versionNumber: 2
[Rollback to v1] -> isActive: true (v2 becomes false), versionNumber: 1
```

---

### 4. SourceFile (Источник данных)

Оригинальный загруженный файл.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| id | UUID | ✅ | Уникальный идентификатор файла |
| hash | string(64) | ✅ | SHA-256 хеш содержимого файла (уникален) |
| filename | string(255) | ✅ | Оригинальное имя файла |
| mimeType | string(100) | ✅ | MIME тип: 'text/plain', 'text/markdown' |
| size | number | ✅ | Размер в байтах |
| encoding | string(20) | ✅ | Кодировка (всегда 'UTF-8') |
| storagePath | string(500) | ✅ | Путь к файлу в хранилище |
| uploadedAt | datetime | ✅ | Дата загрузки |

**Indexes**:
- PRIMARY KEY (id)
- UNIQUE (hash) - критично для определения дубликатов и версий
- INDEX (uploadedAt) - для сортировки по дате

**Validation Rules**:
- hash: ровно 64 hex символа
- mimeType: только 'text/plain' или 'text/markdown'
- size: > 0 и <= 100MB (104857600 байт)
- encoding: строго 'UTF-8'

**Storage Strategy**:
- Файлы хранятся на диске/Volume: `/data/uploads/{hash:0:2}/{hash:2:4}/{hash}`
- Оригинальное содержимое сохраняется неизменным

---

## Relationships

### One-to-Many
- **SourceFile** 1:N **Document** - один файл может породить один документ (но при дубликации hash - отклоняем)
- **Document** 1:N **SemanticBlock** - документ состоит из множества семантических блоков
- **Document** 1:N **DocumentVersion** - документ имеет историю версий

### Constraint Rules

**On Delete**:
- SourceFile delete: CASCADE delete Document (но проверяем нет ли ссылок из ответов ИИ)
- Document delete: CASCADE delete SemanticBlocks, CASCADE delete Versions
- DocumentVersion delete: RESTRICT (нельзя удалить если это единственная версия)

**On Update**:
- Document.id: CASCADE update в SemanticBlock, DocumentVersion
- Document.currentVersion: обновляется только через VersionService

## Data Flow

### Upload Flow
```
1. Client uploads file
2. Server validates MIME type, encoding (UTF-8)
3. Calculate SHA-256 hash
4. Check hash exists -> if yes: return existing document (или создать версию)
5. Save file to storage
6. Parse content (txt/md)
7. Extract metadata (title, brand, model from content/filename)
8. Create Document entity
9. Split content into SemanticBlocks
10. Generate embeddings for each block
11. Save blocks to Qdrant (vector + metadata)
12. Create initial DocumentVersion
13. Return document ID
```

### Update Flow (Re-upload same file)
```
1. Client uploads file
2. Calculate SHA-256 hash
3. Check hash exists -> different from current: create new version
4. Create DocumentVersion with isActive=true
5. Set previous version isActive=false
6. Update Document.currentVersion
7. Re-parse content, update SemanticBlocks
8. Return new version number
```

### Search Flow
```
1. Client sends query + filters
2. Server generates embedding for query
3. Search Qdrant: vector similarity + metadata filters
4. Return SemanticBlocks with Document info
5. Aggregate by Document, return top N results
```

## Qdrant Collection Schema

```json
{
  "collection_name": "semantic_blocks",
  "vectors": {
    "size": 384,
    "distance": "Cosine"
  },
  "payload_schema": {
    "documentId": "keyword",
    "brand": "keyword",
    "model": "keyword",
    "sectionTitle": "text",
    "position": "integer"
  }
}
```

## TypeScript Interfaces

```typescript
// Document
interface Document {
  id: string;
  sourceId: string;
  title: string;
  brand: string;
  model: string;
  year?: number;
  tags: string[];
  documentType: 'manual' | 'reference' | 'catalog' | 'guide';
  currentVersion: number;
  createdAt: Date;
  updatedAt: Date;
}

// SemanticBlock
interface SemanticBlock {
  id: string;
  documentId: string;
  content: string;
  embedding: number[];
  position: number;
  sectionTitle?: string;
  charStart: number;
  charEnd: number;
  createdAt: Date;
}

// DocumentVersion
interface DocumentVersion {
  id: string;
  documentId: string;
  hash: string;
  versionNumber: number;
  metadata: DocumentMetadata;
  changes?: string;
  createdAt: Date;
  isActive: boolean;
}

// SourceFile
interface SourceFile {
  id: string;
  hash: string;
  filename: string;
  mimeType: 'text/plain' | 'text/markdown';
  size: number;
  encoding: 'UTF-8';
  storagePath: string;
  uploadedAt: Date;
}

// Metadata type
interface DocumentMetadata {
  title: string;
  brand: string;
  model: string;
  year?: number;
  tags: string[];
  documentType: string;
}
```

## Migration Strategy

### Phase 1: Initial Schema
- Create collections/tables
- Add indexes
- Insert test data

### Phase 2: Add Versioning
- Create DocumentVersion table
- Migrate existing documents (create v1 for each)
- Add trigger to auto-create versions

### Phase 3: Optimize Search
- Add vector index in Qdrant
- Tune HNSW parameters для <1GB RAM

## Performance Considerations

- **Batch inserts**: SemanticBlocks вставляются batch'ами по 100 штук
- **Lazy embeddings**: Генерация эмбеддингов асинхронно, не блокирует upload
- **Pagination**: Document list пагинируется (20 items/page)
- **Caching**: Частые поисковые запросы кешируются на 5 минут
