# Research: Система загрузки и управления документацией

**Feature**: Система загрузки и управления технической документацией  
**Date**: 2026-02-13  
**Status**: RESOLVED

---

## 1. Хранение метаданных документов

### Decision: SQLite через `better-sqlite3` или нативный `node:sqlite` (Node 22+)

**Rationale:**
- SQLite идеально подходит для MVP с < 1000 документами
- Транзакционная целостность данных (в отличие от JSON файлов)
- Встроенная поддержка полнотекстового поиска (FTS5)
- Нулевая настройка, данные хранятся в одном файле
- Потребление памяти минимально (< 50MB для нашего объема)
- Поддерживает иерархические данные через self-referencing таблицы

**Alternatives considered:**
- **JSON files**: Отклонено из-за отсутствия транзакций, риска повреждения при конкурентном доступе, сложности поиска
- **node-json-db**: Отклонено как промежуточное решение без преимуществ SQLite
- **PostgreSQL**: Overkill для MVP, требует отдельного процесса

**Implementation:**
```typescript
// Используем better-sqlite3 для синхронного API (быстрее для read-heavy операций)
import Database from 'better-sqlite3';

const db = new Database('/data/documents.db');
```

---

## 2. Извлечение текста из PDF

### Decision: `pdf-parse` для MVP, миграция на `pdfjs-dist` при необходимости

**Rationale:**
- `pdf-parse` проще в использовании, минимальная кривая обучения
- Достаточно для извлечения сырого текста из PDF с текстовым слоем
- Легковесный, не требует worker configuration
- Для MVP с ограниченными требованиями к обработке layout - оптимальный выбор

**Alternatives considered:**
- **pdfjs-dist**: Более мощный, поддерживает извлечение с координатами, но сложнее в настройке и тяжелее
- **pdf2json**: Хорош для структурированных данных, но избыточен для нашего случая
- **pdf-text-extract**: Устаревший, меньше поддержки

**Edge cases handling:**
- Сканированные PDF (без OCR): Система должна проверять наличие текста и предупреждать
- Защищенные паролем PDF: Требуется проверка и запрос пароля
- Поврежденные файлы: try/catch с информативным сообщением об ошибке

**Implementation:**
```typescript
import pdf from 'pdf-parse';

async function extractText(buffer: Buffer): Promise<string> {
  const data = await pdf(buffer);
  return data.text;
}
```

---

## 3. Очередь для асинхронной индексации

### Decision: `fastq` для in-memory очереди

**Rationale:**
- Не требует Redis (критично для ограничения RAM < 1GB)
- Очень быстрый (benchmark: 854ms на 1M задач vs 1298ms у async.queue)
- Минимальный footprint (~33KB)
- Поддержка concurrency control
- Простой API с Promise support

**Alternatives considered:**
- **bull**: Требует Redis, overkill для single-node
- **p-queue**: Хорош, но медленнее fastq (хотя удобнее API)
- **async.queue**: Стандартный, но медленнее и тяжелее

**Implementation:**
```typescript
import fastq from 'fastq';

const indexingQueue = fastq.promise(async (task: IndexingTask) => {
  await indexDocument(task.documentId);
}, 2); // concurrency = 2
```

**Persistence consideration:**
- При падении сервера задачи в очереди будут потеряны
- Для MVP приемлемо: документы можно переиндексировать вручную
- При необходимости можно добавить persistent storage через SQLite

---

## 4. Полнотекстовый поиск

### Decision: SQLite FTS5 для серверного поиска + MiniSearch как опция для клиента

**Rationale:**
- SQLite FTS5 встроен, не требует дополнительных зависимостей
- Отличная производительность для < 1000 документов
- Поддержка русского языка, префиксный поиск, ранжирование
- Простая интеграция с existing метаданными

**Alternatives considered:**
- **MiniSearch**: Отличен для клиентского поиска, но для сервера предпочтительнее FTS5
- **flexsearch**: Очень быстрый, но требует дополнительной настройки и зависимостей
- **Elasticsearch/OpenSearch**: Overkill для MVP

**FTS5 Schema:**
```sql
CREATE VIRTUAL TABLE document_search USING fts5(
  document_id UNINDEXED,
  title,
  content,
  tokenize='porter unicode61'
);
```

**Implementation approach:**
- Серверный поиск через FTS5 для точности и безопасности
- При необходимости можно добавить клиентский кеш через MiniSearch

---

## 5. Обработка файлов

### Decision: `@fastify/multipart` для загрузки, streams для обработки

**Rationale:**
- Нативная интеграция с Fastify
- Поддержка streaming для больших файлов (до 200MB)
- Валидация MIME-type и размера на уровне плагина
- Возможность получения файла как buffer или stream

**Implementation:**
```typescript
import multipart from '@fastify/multipart';

app.register(multipart, {
  limits: {
    fileSize: 200 * 1024 * 1024, // 200MB
    files: 10 // максимум 10 файлов одновременно
  }
});
```

---

## 6. Валидация файлов

### Decision: Трехуровневая валидация (extension + MIME-type + magic bytes)

**Rationale:**
- Требование из FR-000b: проверка по MIME-типу, расширению и magic bytes
- Безопасность: предотвращение загрузки исполняемых файлов

**Implementation:**
```typescript
import { fileTypeFromBuffer } from 'file-type';

const ALLOWED_TYPES = ['application/pdf', 'text/plain', 'text/markdown'];
const ALLOWED_EXTENSIONS = ['.pdf', '.txt', '.md'];

async function validateFile(buffer: Buffer, filename: string): Promise<boolean> {
  // 1. Проверка расширения
  const ext = path.extname(filename).toLowerCase();
  if (!ALLOWED_EXTENSIONS.includes(ext)) return false;
  
  // 2. Проверка MIME-type через magic bytes
  const type = await fileTypeFromBuffer(buffer);
  if (type && !ALLOWED_TYPES.includes(type.mime)) return false;
  
  return true;
}
```

---

## 7. Хранение загруженных файлов

### Decision: Файловая система с организацией по UUID

**Rationale:**
- Требование из FR-000b: `/data/documents/`
- Простота резервного копирования
- Нет ограничений на размер файлов (в отличие от БД)
- Организация по UUID предотвращает конфликты имен

**Structure:**
```
/data/documents/
├── aa/
│   └── aa123456-7890-1234-5678-901234567890.pdf
├── bb/
│   └── bb987654-3210-0987-6543-210987654321.txt
└── ...
```

**Organization strategy:**
- Первые 2 символа UUID как подпапка для избежания огромных директорий
- Оригинальное имя файла хранится в БД
- На диске файлы с UUID именами

---

## 8. Логирование

### Decision: Простой текстовый лог-файл через `pino` (требование из FR-011)

**Rationale:**
- Требование: простой текстовый лог-файл
- `pino` - стандарт для Fastify, минимальный overhead
- Структурированный JSON формат, но записывается как текст
- Ротация через `pino-roll` или внешние инструменты

**Implementation:**
```typescript
import pino from 'pino';

const logger = pino({
  transport: {
    target: 'pino-pretty',
    options: { destination: '/data/logs/app.log' }
  }
});
```

---

## 9. Векторная база данных

### Decision: Qdrant для семантического поиска документов

**Rationale:**
- Проект уже использует Qdrant в стеке (AGENTS.md) для RAG системы
- Необходимость семантического поиска по содержимому документов
- Самостоятельный deployment без внешних зависимостей
- Оптимизирован под работу с ограниченными ресурсами (<1GB RAM)
- Поддержка фильтрации по метаданным (категории, тип документа)
- OpenAI-compatible API

**Architecture:**
- Коллекция `document_chunks` в Qdrant
- Векторы размерностью 384-1536 (зависит от модели эмбеддингов)
- Payload содержит: documentId, chunkId, content, categoryIds, metadata
- Хранение чанков текста с перекрытием для лучшего контекста

**Implementation:**
```typescript
// Создание коллекции
await qdrantClient.createCollection('document_chunks', {
  vectors: {
    size: 384,
    distance: 'Cosine'
  }
});

// Добавление векторов
await qdrantClient.upsert('document_chunks', {
  points: chunks.map(chunk => ({
    id: chunk.id,
    vector: chunk.embedding,
    payload: {
      documentId: chunk.documentId,
      content: chunk.content,
      categoryIds: chunk.categoryIds,
      pageNumber: chunk.pageNumber
    }
  }))
});
```

**Search implementation:**
- Конвертация запроса пользователя в эмбеддинг
- Поиск ближайших векторов в Qdrant
- Фильтрация по категориям при необходимости
- Возврат релевантных чанков с контекстом

---

## 10. Генерация эмбеддингов

### Decision: Локальная модель через ONNX Runtime или Transformers.js

**Rationale:**
- Полная автономность системы (нет зависимости от внешних API)
- Конфиденциальность данных (документы не покидают сервер)
- Отсутствие затрат на API calls
- Проект уже использует Qwen3 4B с OpenAI-compatible API

**Model options:**
1. **all-MiniLM-L6-v2** (384 dimensions) - легкая, быстрая, оптимальна для MVP
2. **Xenova/all-MiniLM-L6-v2** через Transformers.js
3. **Qwen3 embeddings** (если доступно через тот же API)

**Chunking strategy:**
- Размер чанка: 500-1000 токенов
- Перекрытие: 100 токенов
- Сохранение структуры заголовков для контекста

---

## Summary of Decisions

| Component | Decision | Key Dependencies |
|-----------|----------|------------------|
| Database | SQLite (better-sqlite3) | `better-sqlite3` |
| Vector DB | Qdrant | `@qdrant/js-client-rest` |
| Embeddings | all-MiniLM-L6-v2 (local) | `onnxruntime-node` или `transformers.js` |
| PDF Parsing | pdf-parse | `pdf-parse` |
| Task Queue | fastq | `fastq` |
| Search | SQLite FTS5 + Qdrant semantic | встроено |
| File Upload | @fastify/multipart | `@fastify/multipart` |
| File Validation | file-type | `file-type` |
| Logging | pino | `pino`, `pino-pretty` |
| Markdown Parsing | marked | `marked` |

**Total Estimated Dependencies:** ~10 основных пакетов для backend

**RAM Usage Estimate:**
- SQLite: ~20-50MB для нашего объема
- Qdrant (self-hosted): ~200-400MB
- Fastify + плагины: ~50-80MB
- Очередь fastq: ~5-10MB
- PDF parsing (пиковое): ~50-100MB на документ
- ONNX Runtime (эмбеддинги): ~100-200MB
- **Итого:** < 1GB для нормальной работы

---

## Риски и Mitigation

| Риск | Вероятность | Impact | Mitigation |
|------|-------------|--------|------------|
| pdf-parse не справляется со сложными PDF | Medium | High | Мониторинг ошибок, fallback к pdfjs-dist |
| Потеря задач в очереди при crash | Medium | Medium | Приемлемо для MVP, можно добавить persistent queue позже |
| SQLite не масштабируется на > 10K документов | Low | Medium | Миграция на PostgreSQL при необходимости |
| Большие PDF потребляют много памяти | Medium | High | Stream processing, ограничение размера очереди |
