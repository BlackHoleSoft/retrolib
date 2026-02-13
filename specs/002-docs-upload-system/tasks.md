# Tasks: Система загрузки и управления технической документацией

**Input**: Design documents from `/specs/002-docs-upload-system/`  
**Feature Branch**: `002-docs-upload-system`  
**Date**: 2026-02-13

**Prerequisites**: plan.md, spec.md, data-model.md, contracts/, research.md, quickstart.md

**Tests**: NOT required per specification (FR-000: no UI tests, unit tests for critical backend functions only)

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [ ] T001 Create project directory structure per implementation plan: `admin-backend/`, `admin-frontend/`, `docker/`, `/data/documents/`
- [ ] T002 [P] Initialize admin-backend Node.js project with Fastify 4+ and TypeScript dependencies in `admin-backend/package.json`
- [ ] T003 [P] Initialize admin-frontend React 18+ project with Vite 5+ in `admin-frontend/package.json`
- [ ] T004 Configure TypeScript for both admin-backend (`admin-backend/tsconfig.json`) and admin-frontend (`admin-frontend/tsconfig.json`)
- [ ] T005 [P] Setup ESLint and Prettier configuration in both projects
- [ ] T006 Configure Docker Compose with Qdrant service in `docker-compose.yml`
- [ ] T007 Create environment configuration files (`.env`) for admin-backend and admin-frontend per quickstart.md

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T008 Setup SQLite database with better-sqlite3 in `admin-backend/src/config/database.ts`
- [ ] T009 Create database migration system and initial schema in `admin-backend/src/db/migrations/001_initial.sql` (documents, categories, document_categories, document_index tables)
- [ ] T010 [P] Setup Qdrant client configuration in `admin-backend/src/config/qdrant.ts`
- [ ] T011 [P] Initialize Qdrant collection `document_chunks` with 384-dimensional vectors in `admin-backend/src/db/init-qdrant.ts`
- [ ] T012 Implement JWT authentication middleware in `admin-backend/src/middleware/auth.ts`
- [ ] T013 [P] Настроить pino logger в `admin-backend/src/utils/logger.ts` (JSON формат, ротация через pino-roll, уровни: debug/info/warn/error)
- [ ] T014 Setup file upload middleware with @fastify/multipart in `admin-backend/src/middleware/upload.ts` (max 200MB, max 10 files)
- [ ] T015 [P] Create file validation utility in `admin-backend/src/utils/fileValidator.ts` (MIME-type + extension + magic bytes)
- [ ] T016 Setup fastq indexing queue in `admin-backend/src/services/indexingQueue.ts` (concurrency = 2)
- [ ] T017 Create base API error handling and response format in `admin-backend/src/utils/errors.ts`
- [ ] T018 [P] Setup shadcn/ui in admin-frontend with Tailwind CSS
- [ ] T019 Create API client configuration in `admin-frontend/src/services/api.ts`
- [ ] T020 Create authentication store in `admin-frontend/src/stores/authStore.ts`

**Checkpoint**: Foundation ready - database, auth, file upload, logging, and queue are operational

---

## Phase 3: User Story 1 - Загрузка документа (Priority: P1) 🎯 MVP

**Goal**: Администратор может загружать PDF, TXT, MD файлы через веб-интерфейс, система извлекает текст и индексирует документ

**Independent Test**: Администратор открывает страницу загрузки, выбирает PDF файл, нажимает "Загрузить" → файл появляется в списке со статусом "completed", текст извлечен и доступен для поиска

### Backend Implementation for User Story 1

- [ ] T021 [P] Create Document model interface in `admin-backend/src/models/Document.ts`
- [ ] T022 [P] Создать FTS5 таблицу DocumentIndex в `admin-backend/src/models/DocumentIndex.ts` (SQLite FTS5 virtual table)
- [ ] T023 Implement DocumentService in `admin-backend/src/services/documentService.ts` (CRUD operations)
- [ ] T024 [P] Implement text extraction service in `admin-backend/src/services/textExtractor.ts` (pdf-parse, txt, md)
- [ ] T025 Реализовать сервис векторной индексации в `admin-backend/src/services/vectorIndexService.ts` (чанкинг, эмбеддинги, Qdrant collection `document_chunks`)
- [ ] T026 Implement document upload route in `admin-backend/src/routes/upload.ts` (POST /api/upload, multipart)
- [ ] T027 [P] Implement batch upload endpoint in `admin-backend/src/routes/upload.ts` (POST /api/upload/batch)
- [ ] T028 Implement documents CRUD routes in `admin-backend/src/routes/documents.ts` (GET, POST, PUT, DELETE /api/documents)
- [ ] T028a Implement document metadata update endpoint in `admin-backend/src/routes/documents.ts` (PUT /api/documents/:id/metadata)
- [ ] T028b [P] Add document metadata validation in `admin-backend/src/utils/documentValidation.ts`
- [ ] T028c Implement document deletion endpoint in `admin-backend/src/routes/documents.ts` (DELETE /api/documents/:id) with soft-delete support
- [ ] T028d [P] Add check for document references in saved responses before deletion in `admin-backend/src/services/documentService.ts`
- [ ] T029 Add document status tracking (pending → processing → completed/error) in `admin-backend/src/services/documentService.ts`
- [ ] T030 [P] Implement file storage service in `admin-backend/src/services/storageService.ts` (UUID-based paths in /data/documents/)
- [ ] T030a Add logging to document upload operations in `admin-backend/src/routes/upload.ts` (success, failure, file validation)
- [ ] T030b [P] Add logging to indexing operations in `admin-backend/src/services/vectorIndexService.ts` (start, complete, errors)
- [ ] T030c Add logging to authentication events in `admin-backend/src/middleware/auth.ts` (login, token validation failures)
- [ ] T030d [P] Configure log rotation for production in `admin-backend/src/config/logger.ts`

### Frontend Implementation for User Story 1

- [ ] T031 [P] Create DocumentUpload component in `admin-frontend/src/components/DocumentUpload/DocumentUpload.tsx` (drag & drop, file selection)
- [ ] T032 [P] Create UploadProgress component in `admin-frontend/src/components/DocumentUpload/UploadProgress.tsx`
- [ ] T033 Create DocumentList component in `admin-frontend/src/components/DocumentList/DocumentList.tsx` (with status indicators)
- [ ] T034 Implement UploadPage in `admin-frontend/src/pages/UploadPage.tsx`
- [ ] T035 Implement DocumentsPage in `admin-frontend/src/pages/DocumentsPage.tsx` (list with pagination)
- [ ] T036 Create document API service in `admin-frontend/src/services/documentApi.ts`
- [ ] T037 Add upload validation (file type, size) in `admin-frontend/src/components/DocumentUpload/validation.ts`
- [ ] T038 [P] Create DocumentStatusBadge component in `admin-frontend/src/components/DocumentList/DocumentStatusBadge.tsx`
- [ ] T038a [P] Create DocumentEditForm component in `admin-frontend/src/components/DocumentList/DocumentEditForm.tsx` (title, description fields)
- [ ] T038b [P] Add metadata edit modal in `admin-frontend/src/components/DocumentList/EditMetadataDialog.tsx`

**Checkpoint**: At this point, User Story 1 should be fully functional - admin can upload documents, they are indexed and appear in the list with correct status

---

## Phase 4: User Story 2 - Управление категориями документов (Priority: P2)

**Goal**: Администратор может создавать иерархические категории и связывать документы с категориями

**Independent Test**: Администратор создает категорию "ЗИЛ", затем подкатегорию "ЗИЛ-130", связывает документ с категорией → документ виден при фильтрации по "ЗИЛ-130"

### Backend Implementation for User Story 2

- [ ] T039 Create Category model in `admin-backend/src/models/Category.ts`
- [ ] T040 Create DocumentCategory junction model in `admin-backend/src/models/DocumentCategory.ts`
- [ ] T041 Implement CategoryService in `admin-backend/src/services/categoryService.ts` (hierarchy, CRUD)
- [ ] T042 [P] Implement category tree query (recursive CTE) in `admin-backend/src/services/categoryService.ts`
- [ ] T043 Implement categories CRUD routes in `admin-backend/src/routes/categories.ts` (GET, POST, PUT, DELETE /api/categories)
- [ ] T044 Add category assignment to document update in `admin-backend/src/routes/documents.ts`
- [ ] T045 [P] Implement category validation (no cycles, max depth 5) in `admin-backend/src/utils/categoryValidation.ts`

### Frontend Implementation for User Story 2

- [ ] T046 [P] Create CategoryTree component in `admin-frontend/src/components/CategoryManager/CategoryTree.tsx` (hierarchical display)
- [ ] T047 [P] Create CategoryForm component in `admin-frontend/src/components/CategoryManager/CategoryForm.tsx` (create/edit)
- [ ] T048 Create CategorySelect component in `admin-frontend/src/components/CategoryManager/CategorySelect.tsx` (multi-select with hierarchy)
- [ ] T049 Implement CategoriesPage in `admin-frontend/src/pages/CategoriesPage.tsx`
- [ ] T050 Add category management to DocumentEdit form in `admin-frontend/src/components/DocumentList/DocumentEditForm.tsx`
- [ ] T051 Create category API service in `admin-frontend/src/services/categoryApi.ts`
- [ ] T052 [P] Create CategoryBadge component in `admin-frontend/src/components/CategoryManager/CategoryBadge.tsx`

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently - categories can be created and documents can be assigned to them

---

## Phase 5: User Story 3 - Просмотр и поиск документов (Priority: P3)

**Goal**: Пользователи могут просматривать список документов, искать по названию/содержимому, фильтровать по категориям

**Independent Test**: Пользователь открывает библиотеку документов, вводит "момент затяжки" в поиск → видит результаты с подсветкой совпадений, может открыть PDF для просмотра

### Backend Implementation for User Story 3

- [ ] T053 [P] Implement FTS5 search service in `admin-backend/src/services/searchService.ts` (SQLite FTS5)
- [ ] T054 [P] Implement semantic search service in `admin-backend/src/services/semanticSearchService.ts` (Qdrant vector search)
- [ ] T055 Implement search routes in `admin-backend/src/routes/search.ts` (GET /api/search, GET /api/search/semantic)
- [ ] T056 Add document preview endpoint in `admin-backend/src/routes/documents.ts` (GET /api/documents/:id/preview)
- [ ] T057 [P] Implement document download endpoint in `admin-backend/src/routes/documents.ts` (GET /api/documents/:id/download)
- [ ] T058 Add pagination and filtering to document list in `admin-backend/src/services/documentService.ts`
- [ ] T059 Implement search result highlighting in `admin-backend/src/utils/searchHighlight.ts`

### Frontend Implementation for User Story 3

- [ ] T060 [P] Create SearchBar component in `admin-frontend/src/components/Search/SearchBar.tsx`
- [ ] T061 [P] Create SearchResults component in `admin-frontend/src/components/Search/SearchResults.tsx` (with highlights)
- [ ] T062 Create DocumentViewer component in `admin-frontend/src/components/DocumentViewer/DocumentViewer.tsx` (PDF preview, text view)
- [ ] T063 Create DocumentFilters component in `admin-frontend/src/components/DocumentList/DocumentFilters.tsx` (category, type filters)
- [ ] T064 Implement LibraryPage in `admin-frontend/src/pages/LibraryPage.tsx` (search + list + filters)
- [ ] T065 Create search API service in `admin-frontend/src/services/searchApi.ts`
- [ ] T066 [P] Add pagination component in `admin-frontend/src/components/ui/Pagination.tsx`
- [ ] T067 [P] Create DocumentCard component in `admin-frontend/src/components/DocumentList/DocumentCard.tsx`

**Checkpoint**: All user stories should now be independently functional - users can search, filter, and view documents

---

## Phase 6: Unit Tests (Critical Functions Only)

**Purpose**: Unit tests for critical backend functions per plan.md requirements

- [ ] T068 [P] Create unit tests for fileValidator in `admin-backend/tests/unit/fileValidator.test.ts`
- [ ] T069 [P] Create unit tests for textExtractor in `admin-backend/tests/unit/textExtractor.test.ts`
- [ ] T070 Create unit tests for documentService in `admin-backend/tests/unit/documentService.test.ts`
- [ ] T071 [P] Create unit tests for categoryService in `admin-backend/tests/unit/categoryService.test.ts`
- [ ] T072 [P] Create unit tests for vectorIndexService in `admin-backend/tests/unit/vectorIndexService.test.ts`
- [ ] T073 Создать unit-тесты для auth middleware в `admin-backend/tests/unit/auth.test.ts`
- [ ] T074 [P] Создать unit-тесты для categoryService в `admin-backend/tests/unit/categoryService.test.ts`
- [ ] T075 [P] Создать unit-тесты для searchService в `admin-backend/tests/unit/searchService.test.ts`
- [ ] T076 Создать интеграционные тесты для upload flow в `admin-backend/tests/integration/upload.test.ts`
- [ ] T077 [P] Создать тесты для file validation edge cases в `admin-backend/tests/unit/fileValidator.edge.test.ts`

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] T073 [P] Add error boundary components in `admin-frontend/src/components/ErrorBoundary.tsx`
- [ ] T074 Implement loading states and skeletons across all pages
- [ ] T075 [P] Add toast notifications for user actions in `admin-frontend/src/components/ui/Toast.tsx`
- [ ] T076 Add input validation and sanitization across all forms
- [ ] T077 [P] Create Admin Dashboard page in `admin-frontend/src/pages/AdminPage.tsx`
- [ ] T078 Implement manual reindexing functionality in `admin-frontend/src/components/DocumentList/ReindexButton.tsx`
- [ ] T079 [P] Add document deletion confirmation dialog in `admin-frontend/src/components/DocumentList/DeleteDocumentDialog.tsx` (depends on T028c)
- [ ] T080 [P] Create responsive mobile layout adjustments
- [ ] T081 Add keyboard shortcuts for common actions
- [ ] T082 [P] Optimize bundle size and lazy loading for routes
- [ ] T083 Run quickstart.md validation - verify all setup steps work
- [ ] T084 [P] Создать endpoint ручного бэкапа в `admin-backend/src/routes/backup.ts` (POST /api/backup)
- [ ] T085 [P] Реализовать сервис бэкапа в `admin-backend/src/services/backupService.ts` (архивация /data/documents/ + SQLite)
- [ ] T086 Создать страницу бэкапа в `admin-frontend/src/pages/BackupPage.tsx` (кнопка "Создать бэкап", список бэкапов)
- [ ] T087 [P] Добавить cron-задачу для очистки старых бэкапов (хранить последние 10)
- [ ] T088 Реализовать восстановление из бэкапа в `admin-backend/src/routes/backup.ts` (POST /api/backup/:id/restore)

---

## Dependencies & Execution Order

### Phase Dependencies

| Phase | Depends On | Description |
|-------|------------|-------------|
| Phase 1: Setup | None | Project initialization - can start immediately |
| Phase 2: Foundational | Phase 1 | Database, auth, upload, logging - BLOCKS all user stories |
| Phase 3: US1 | Phase 2 | Document upload and indexing - MVP |
| Phase 4: US2 | Phase 2 | Categories - parallel with US1 after foundation |
| Phase 5: US3 | Phase 2 | Search - parallel with US1/US2 after foundation |
| Phase 6: Tests | Phase 3-5 | Unit tests for critical functions |
| Phase 7: Polish | Phase 3-5 | Improvements across all stories |

### User Story Dependencies

```
┌─────────────────────────────────────────────────────────────┐
│                    Phase 2: Foundational                    │
│         (Must complete before ANY user story)               │
└──────────────────┬──────────────────┬───────────────────────┘
                   │                  │
                   ▼                  ▼
      ┌──────────────────┐  ┌──────────────────┐
      │   US1: Upload    │  │   US2: Categories│
      │    (Priority P1) │  │    (Priority P2) │
      │     MVP Target   │  │                  │
      └────────┬─────────┘  └────────┬─────────┘
               │                     │
               ▼                     ▼
      ┌──────────────────┐  ┌──────────────────┐
      │   US3: Search    │  │   US2: Categories│
      │    (Priority P3) │  │    (continued)   │
      └──────────────────┘  └──────────────────┘
```

- **User Story 1 (P1)**: Can start after Phase 2. No dependencies on other stories. MVP target.
- **User Story 2 (P2)**: Can start after Phase 2. Independent of US1 but integrates with it for document categorization.
- **User Story 3 (P3)**: Can start after Phase 2. Uses documents from US1 and categories from US2 but can use mock data for testing.

### Within Each User Story

1. Backend models first
2. Backend services (depends on models)
3. Backend routes (depends on services)
4. Frontend components (can parallel with backend after API contract defined)
5. Frontend pages (depends on components)
6. Integration testing

### Parallel Opportunities

#### Phase 1 (Setup) - All [P] tasks can run in parallel:
- T002, T003: Initialize backend and frontend projects
- T005: Configure linting/formatting
- T006: Docker Compose setup

#### Phase 2 (Foundational) - Parallel tasks:
- T010, T011: Qdrant setup tasks
- T013, T015: Logger and file validator
- T018, T019, T020: Frontend setup tasks

#### Within User Story 1:
- T021, T022: Document and DocumentIndex models
- T024, T025: Text extraction and vector indexing services
- T031, T032: Upload components
- T037, T038: Validation and status badge

#### Within User Story 2:
- T039, T040: Category models
- T042, T045: Category tree query and validation
- T046, T047, T052: Category UI components

#### Within User Story 3:
- T053, T054: FTS5 and semantic search services
- T060, T061, T067: Search UI components
- T066, T071: Pagination and tests

#### Across User Stories (with team):
- Developer A: US1 backend (T023-T030)
- Developer B: US1 frontend (T031-T038) + US2 frontend (T046-T052)
- Developer C: US2 backend (T039-T045) + US3 backend (T053-T059)
- Developer D: US3 frontend (T060-T067)

---

## Parallel Execution Examples

### Example 1: Launch User Story 1 Backend in Parallel

```bash
# Terminal 1: Models
Task: "Create Document model in admin-backend/src/models/Document.ts"
Task: "Create DocumentIndex model in admin-backend/src/models/DocumentIndex.ts"

# Terminal 2: Services (after models complete)
Task: "Implement text extraction service in admin-backend/src/services/textExtractor.ts"
Task: "Implement vector indexing service in admin-backend/src/services/vectorIndexService.ts"

# Terminal 3: Routes (after services complete)
Task: "Implement document upload route in admin-backend/src/routes/upload.ts"
Task: "Implement batch upload endpoint in admin-backend/src/routes/upload.ts"
```

### Example 2: Launch User Story 1 Frontend in Parallel

```bash
# Terminal 1: Core Components
Task: "Create DocumentUpload component in admin-frontend/src/components/DocumentUpload/DocumentUpload.tsx"
Task: "Create UploadProgress component in admin-frontend/src/components/DocumentUpload/UploadProgress.tsx"

# Terminal 2: List Components
Task: "Create DocumentList component in admin-frontend/src/components/DocumentList/DocumentList.tsx"
Task: "Create DocumentStatusBadge component in admin-frontend/src/components/DocumentList/DocumentStatusBadge.tsx"

# Terminal 3: Pages
Task: "Implement UploadPage in admin-frontend/src/pages/UploadPage.tsx"
Task: "Implement DocumentsPage in admin-frontend/src/pages/DocumentsPage.tsx"
```

### Example 3: Full Team Parallel Execution

```bash
# Developer A - US1 Backend
cd admin-backend
Tasks: T021, T022, T023, T024, T025, T026, T027, T028, T029, T030

# Developer B - US1 Frontend + US2 Frontend
cd admin-frontend
Tasks: T031-T038 (US1), T046-T052 (US2)

# Developer C - US2 Backend + US3 Backend
cd admin-backend
Tasks: T039-T045 (US2), T053-T059 (US3)

# Developer D - US3 Frontend
cd admin-frontend
Tasks: T060-T067 (US3)
```

---

## Implementation Strategy

### MVP First (User Story 1 Only) - RECOMMENDED

1. **Phase 1**: Setup (T001-T007)
2. **Phase 2**: Foundational (T008-T020) - CRITICAL, must be complete
3. **Phase 3**: User Story 1 (T021-T038) - Document upload and indexing
4. **STOP and VALIDATE**: Test US1 independently
   - Upload PDF file
   - Verify text extraction
   - Check Qdrant indexing
   - Verify document appears in list with status
5. **Deploy/demo if ready** - MVP complete!

### Incremental Delivery

1. Complete Phase 1 + Phase 2 → Foundation ready
2. Add User Story 1 → Test independently → Deploy/Demo (MVP!)
3. Add User Story 2 → Test independently → Deploy/Demo
4. Add User Story 3 → Test independently → Deploy/Demo
5. Add Phase 6 (Tests) → Validate critical functions
6. Add Phase 7 (Polish) → Final improvements
7. Each story adds value without breaking previous stories

### Parallel Team Strategy

With 2+ developers:

1. Team completes Phase 1 + Phase 2 together
2. Once Phase 2 is complete:
   - **2 developers**: Split US1 backend/frontend
   - **3 developers**: Add US2 (can parallel with US1)
   - **4 developers**: Add US3 (can parallel with US1/US2)
3. Stories complete and integrate independently
4. Merge together at checkpoints

### Suggested MVP Scope

**MVP = User Story 1 only** (T001-T038):
- Project setup and foundation
- Document upload (single + batch)
- Text extraction from PDF/TXT/MD
- Vector indexing in Qdrant
- Document list with status
- Basic admin UI for upload and viewing

**Out of MVP scope** (can add later):
- Categories (US2)
- Advanced search (US3)
- Document preview/viewer
- Unit tests (Phase 6)
- Polish features (Phase 7)

---

## Task Summary

| Phase | Task Count | Story |
|-------|------------|-------|
| Phase 1: Setup | 7 | - |
| Phase 2: Foundational | 13 | - |
| Phase 3: US1 - Upload | 22 | P1 (MVP) |
| Phase 4: US2 - Categories | 14 | P2 |
| Phase 5: US3 - Search | 15 | P3 |
| Phase 6: Unit Tests | 10 | - |
| Phase 7: Polish | 16 | - |
| **TOTAL** | **92** | - |

### Tasks per User Story

- **US1 (Upload)**: 18 tasks (backend: 10, frontend: 8)
- **US2 (Categories)**: 14 tasks (backend: 7, frontend: 7)
- **US3 (Search)**: 15 tasks (backend: 7, frontend: 8)

### Parallel Opportunities Identified

- **Phase 1**: 5 tasks can run in parallel
- **Phase 2**: 6 tasks can run in parallel
- **US1**: 10 tasks can run in parallel (5 backend, 5 frontend)
- **US2**: 8 tasks can run in parallel (4 backend, 4 frontend)
- **US3**: 8 tasks can run in parallel (4 backend, 4 frontend)
- **Phase 6**: 5 test tasks can run in parallel
- **Phase 7**: 5 tasks can run in parallel

### Independent Test Criteria

| Story | Test Criteria |
|-------|---------------|
| **US1** | Admin uploads PDF → appears in list with "completed" status → text searchable in Qdrant |
| **US2** | Admin creates category hierarchy → assigns document to category → filter by category shows document |
| **US3** | User searches "момент затяжки" → results appear with highlights → can open and view document |

---

## Notes

- [P] tasks = different files, no dependencies - safe to run in parallel
- [Story] label maps task to specific user story for traceability
- Each user story is independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Backend and frontend of same story can often progress in parallel after API contracts are defined
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence
- All file paths follow structure defined in plan.md
- Tests are minimal per specification (only critical backend functions)
