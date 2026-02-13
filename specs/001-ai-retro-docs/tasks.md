# Tasks: ИИ-чат для поиска по технической документации ретро-автомобилей

**Input**: Design documents from `/specs/001-ai-retro-docs/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Tests are OPTIONAL - only include them if explicitly requested in the feature specification.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [X] T001 Create project directory structure (backend/, frontend/, infra/, docs/) per implementation plan
- [X] T002 Initialize backend project with Fastify 4+, TypeScript 5.3+, and dependencies (package.json, tsconfig.json)
- [X] T003 Initialize frontend project with Vite 5+, React 18+, TypeScript (npm create vite@latest frontend -- --template react-ts)
- [X] T004 [P] Configure Tailwind CSS 3.4+ in frontend/tailwind.config.js and postcss.config.js
- [X] T005 [P] Initialize shadcn/ui in frontend (npx shadcn-ui@latest init)
- [X] T006 [P] Configure ESLint and Prettier for backend and frontend
- [X] T007 [P] Setup Docker and Docker Compose configuration in infra/docker-compose.yml
- [X] T008 Create root package.json with workspace configuration and scripts

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

### Backend Infrastructure

- [X] T009 Create backend configuration module in backend/src/config/index.ts with environment variables
- [X] T010 Create backend logger utility in backend/src/utils/logger.ts
- [X] T011 Create backend error handling module in backend/src/utils/errors.ts
- [X] T012 [P] Setup Fastify server with CORS plugin in backend/src/index.ts
- [X] T013 [P] Create TypeScript type definitions in backend/src/models/ (Chat, Message, Source types from data-model.md)
- [X] T014 Configure Qdrant client in backend/src/config/qdrant.ts
- [X] T015 Configure LLM API client (OpenAI-compatible) in backend/src/config/llm.ts
- [X] T016 [P] Create health check endpoint GET /api/health in backend/src/api/health/index.ts

### Frontend Infrastructure

- [X] T017 Setup Dexie.js for IndexedDB in frontend/src/services/storage.ts with Chat, Message, Favorite stores
- [X] T018 [P] Install and configure shadcn/ui base components (button, input, card, scroll-area)
- [X] T019 [P] Install additional frontend dependencies (axios, lucide-react, react-router-dom)
- [X] T020 Create frontend API client configuration in frontend/src/services/api.ts
- [X] T021 [P] Create base layout components in frontend/src/components/layout/
- [X] T022 [P] Create React Context providers in frontend/src/stores/ for global state management

### Infrastructure Services

- [X] T023 Setup Qdrant Docker service in infra/docker-compose.yml with volume configuration
- [X] T024 Create Qdrant collection configuration for document_chunks (vector_size: 384)
- [X] T025 Setup LLM service (Qwen3 4B) Docker configuration in infra/llm/Dockerfile
- [X] T026 Create backend .env.example with all required environment variables
- [X] T027 Create frontend .env.local.example with API URLs

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Базовый диалог с ИИ-ассистентом (Priority: P1) 🎯 MVP

**Goal**: Пользователь заходит в веб-приложение и видит чат-интерфейс. Он задает вопрос о технических характеристиках, ремонте или устройстве ретро-автомобиля, и ИИ-ассистент предоставляет точный ответ на основе технической документации.

**Independent Test**: Отправить вопрос "Какой зазор клапанов на ГАЗ 24 с двигателем 24Д?" и получить релевантный ответ с указанием источника документации.

### Tests for User Story 1 (OPTIONAL)

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [ ] T028 [P] [US1] Create unit test for chatService.createChat in backend/tests/unit/services/chatService.test.ts
- [ ] T029 [P] [US1] Create unit test for searchService.query in backend/tests/unit/services/searchService.test.ts
- [ ] T030 [P] [US1] Create integration test for POST /api/chats endpoint in backend/tests/integration/api/chats.test.ts
- [ ] T031 [P] [US1] Create integration test for POST /api/chats/:id/messages endpoint in backend/tests/integration/api/messages.test.ts

### Backend Implementation for User Story 1

- [X] T032 [P] [US1] Create Document and DocumentChunk interfaces in backend/src/models/document.ts
- [X] T033 [P] [US1] Create SearchRequest and SearchResponse types in backend/src/models/search.ts
- [X] T034 [US1] Implement embeddingService.ts in backend/src/services/ for text embeddings (sentence-transformers/all-MiniLM-L6-v2)
- [X] T035 [US1] Implement searchService.ts in backend/src/services/ for vector search in Qdrant
- [X] T036 [US1] Implement llmService.ts in backend/src/services/ for LLM integration (OpenAI-compatible API)
- [X] T037 [US1] Implement chatService.ts in backend/src/services/ for chat creation and message handling
- [X] T038 [US1] Create POST /api/chats endpoint in backend/src/api/chat/routes.ts for creating new chat
- [X] T039 [US1] Create GET /api/chats/:id endpoint in backend/src/api/chat/routes.ts for retrieving chat
- [X] T040 [US1] Create POST /api/chats/:id/messages endpoint in backend/src/api/chat/routes.ts for sending messages
- [X] T041 [US1] Create POST /api/search endpoint in backend/src/api/search/routes.ts for document search
- [X] T042 [US1] Implement request validation using Zod for all chat endpoints
- [X] T043 [US1] Implement error handling middleware for chat operations

### Frontend Implementation for User Story 1

- [X] T044 [P] [US1] Create TypeScript types in frontend/src/types/ (Chat, Message, Source interfaces from data-model.md)
- [X] T045 [P] [US1] Create chatStore.ts in frontend/src/stores/ with Zustand or Context for chat state management
- [X] T046 [US1] Create chatApi.ts in frontend/src/services/ with API methods (createChat, sendMessage, getChat)
- [X] T047 [US1] Create useChat hook in frontend/src/hooks/useChat.ts for chat logic
- [X] T048 [P] [US1] Create ChatInput component in frontend/src/components/chat/ChatInput.tsx
- [X] T049 [P] [US1] Create ChatMessage component in frontend/src/components/chat/ChatMessage.tsx
- [X] T050 [P] [US1] Create SourceCitation component in frontend/src/components/chat/SourceCitation.tsx for displaying document sources
- [X] T051 [US1] Create ChatContainer component in frontend/src/components/chat/ChatContainer.tsx
- [X] T052 [US1] Create Chat page in frontend/src/pages/Chat.tsx
- [X] T053 [US1] Add chat routes in frontend/src/App.tsx or router configuration
- [X] T054 [US1] Implement IndexedDB persistence for chats and messages using Dexie.js
- [X] T055 [US1] Implement loading states and error handling in chat UI

### Data Seeding (MVP Mock Data)

- [X] T056 [US1] Create mock data generator for ГАЗ 24 documentation in backend/tests/fixtures/mock-data.ts
- [X] T057 [US1] Create seed script backend/src/scripts/seed.ts to load mock documents into Qdrant
- [X] T058 [US1] Add npm run seed script to backend/package.json

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently. Users can create chats, ask questions, and receive AI-generated answers with source citations.

---

## Phase 4: User Story 2 - Сохранение ответов в избранное (Priority: P2)

**Goal**: Пользователь получил полезный ответ от ИИ-ассистента и хочет сохранить его для быстрого доступа в будущем. Он нажимает кнопку "Сохранить в избранное" и ответ добавляется в список избранного.

**Independent Test**: Сохранить любой ответ в избранное, открыть раздел "Избранное" и увидеть сохраненный ответ с исходным вопросом и датой сохранения. Удалить ответ из избранного и проверить, что он исчез из списка.

### Tests for User Story 2 (OPTIONAL)

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [ ] T059 [P] [US2] Create unit test for favoritesService.addFavorite in backend/tests/unit/services/favoritesService.test.ts
- [ ] T060 [P] [US2] Create integration test for favorites endpoints in backend/tests/integration/api/favorites.test.ts

### Backend Implementation for User Story 2

- [ ] T061 [P] [US2] Create Favorite interface in backend/src/models/favorite.ts
- [ ] T062 [US2] Implement favoritesService.ts in backend/src/services/ for CRUD operations
- [ ] T063 [US2] Create GET /api/favorites endpoint in backend/src/api/favorites/routes.ts
- [ ] T064 [US2] Create POST /api/favorites endpoint in backend/src/api/favorites/routes.ts
- [ ] T065 [US2] Create GET /api/favorites/:id endpoint in backend/src/api/favorites/routes.ts
- [ ] T066 [US2] Create PUT /api/favorites/:id endpoint in backend/src/api/favorites/routes.ts (for updating notes)
- [ ] T067 [US2] Create DELETE /api/favorites/:id endpoint in backend/src/api/favorites/routes.ts
- [ ] T068 [US2] Implement validation for favorites (max 500 per user) with error handling

### Frontend Implementation for User Story 2

- [ ] T069 [P] [US2] Create Favorite type in frontend/src/types/favorite.ts
- [ ] T070 [US2] Create favoritesStore.ts in frontend/src/stores/ for favorites state management
- [ ] T071 [US2] Create favoritesApi.ts in frontend/src/services/ with API methods
- [ ] T072 [US2] Create useFavorites hook in frontend/src/hooks/useFavorites.ts
- [ ] T073 [P] [US2] Create AddToFavoriteButton component in frontend/src/components/favorites/AddToFavoriteButton.tsx
- [ ] T074 [P] [US2] Create FavoriteCard component in frontend/src/components/favorites/FavoriteCard.tsx
- [ ] T075 [P] [US2] Create FavoriteList component in frontend/src/components/favorites/FavoriteList.tsx
- [ ] T076 [US2] Create Favorites page in frontend/src/pages/Favorites.tsx
- [ ] T077 [US2] Add favorites route to frontend router
- [ ] T078 [US2] Add favorite button to ChatMessage component (integration with US1)
- [ ] T079 [US2] Implement IndexedDB persistence for favorites using Dexie.js
- [ ] T080 [US2] Implement storage limit warning when favorites reach 500 items
- [ ] T081 [US2] Add notes editing functionality in FavoriteCard component

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently. Users can save answers to favorites, view them, edit notes, and delete them.

---

## Phase 5: User Story 3 - Просмотр истории диалогов (Priority: P3)

**Goal**: Пользователь может просматривать историю своих предыдущих диалогов с ИИ-ассистентом, чтобы найти ранее полученную информацию без необходимости задавать вопрос повторно.

**Independent Test**: Создать несколько диалогов, открыть раздел "История", увидеть список диалогов с датами и первыми вопросами, открыть любой диалог и просмотреть полную переписку. Удалить диалог из истории.

### Tests for User Story 3 (OPTIONAL)

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [ ] T082 [P] [US3] Create unit test for chatService.getChats in backend/tests/unit/services/chatService.test.ts
- [ ] T083 [P] [US3] Create integration test for GET /api/chats endpoint in backend/tests/integration/api/chats.test.ts

### Backend Implementation for User Story 3

- [ ] T084 [US3] Extend chatService.ts with getChats method for retrieving chat list with pagination
- [ ] T085 [US3] Extend chatService.ts with deleteChat method
- [ ] T086 [US3] Ensure GET /api/chats endpoint supports pagination, sorting, and filtering
- [ ] T087 [US3] Verify DELETE /api/chats/:id endpoint is fully implemented
- [ ] T088 [US3] Implement storage limit logic (max 100 chats, FIFO cleanup) in chatService

### Frontend Implementation for User Story 3

- [ ] T089 [US3] Extend chatApi.ts with getChats and deleteChat methods
- [ ] T090 [P] [US3] Create ChatHistoryItem component in frontend/src/components/history/ChatHistoryItem.tsx
- [ ] T091 [P] [US3] Create ChatHistoryList component in frontend/src/components/history/ChatHistoryList.tsx
- [ ] T092 [US3] Create History page in frontend/src/pages/History.tsx
- [ ] T093 [US3] Add history route to frontend router
- [ ] T094 [US3] Add navigation menu (sidebar or header) with links to Chat, History, and Favorites
- [ ] T095 [US3] Implement delete confirmation dialog for chat deletion
- [ ] T096 [US3] Implement pagination or infinite scroll for chat history list
- [ ] T097 [US3] Add search/filter functionality in history page
- [ ] T098 [US3] Implement storage limit handling (FIFO cleanup notification) in history page

**Checkpoint**: All user stories should now be independently functional. Users can chat, save favorites, and browse chat history.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

### UI/UX Polish

- [ ] T099 [P] Create responsive layout that works on mobile and desktop in frontend/src/components/layout/
- [ ] T100 [P] Implement dark/light theme toggle in frontend/src/stores/themeStore.ts
- [ ] T101 [P] Add loading skeletons for chat messages and lists
- [ ] T102 [P] Add empty state illustrations for empty chat, empty favorites, empty history
- [ ] T103 [P] Implement smooth scroll and auto-scroll to latest message in chat
- [ ] T104 [P] Add toast notifications for user actions (save favorite, delete chat, etc.)
- [ ] T105 [P] Implement error boundary component in frontend/src/components/ErrorBoundary.tsx

### Performance & Optimization

- [ ] T106 [P] Implement message virtualization for long chat histories (react-window or similar)
- [ ] T107 [P] Add React.memo and useMemo optimizations for chat components
- [ ] T108 Optimize IndexedDB queries with proper indexing
- [ ] T109 Implement request debouncing for search inputs
- [ ] T110 Add service worker for offline support of saved chats and favorites

### WebSocket Streaming (Enhancement)

- [ ] T111 [P] Implement WebSocket server in backend/src/websocket/ for streaming LLM responses
- [ ] T112 [P] Create WebSocket client service in frontend/src/services/websocket.ts
- [ ] T113 Implement token streaming display in ChatMessage component
- [ ] T114 Add connection status indicator in UI
- [ ] T115 Implement reconnection logic for WebSocket

### Security & Error Handling

- [ ] T116 [P] Implement input sanitization for user messages (XSS protection)
- [ ] T117 [P] Add request timeout handling for LLM calls (30s per SC-001)
- [ ] T118 Implement proper error handling for LLM unavailability (per FR-016)
- [ ] T119 Implement graceful degradation when services are unavailable

### Documentation

- [ ] T121 [P] Create user guide in docs/user-guide.md
- [ ] T122 [P] Create API documentation in docs/api-docs.md
- [ ] T123 Update README.md with project description and setup instructions
- [ ] T124 Add inline code documentation (JSDoc/TSDoc)

### Testing & Quality

- [ ] T125 [P] Add E2E tests with Playwright for critical user journeys (optional)
- [ ] T126 Run full test suite and fix any failures
- [ ] T127 Run ESLint and fix all linting errors
- [ ] T128 Run Prettier to format all code
- [ ] T129 Verify TypeScript compilation with no errors in both backend and frontend
- [ ] T130 Run quickstart.md validation steps to ensure setup works

---

## Dependencies & Execution Order

### Phase Dependencies

```
Phase 1: Setup
    ↓
Phase 2: Foundational (BLOCKS all user stories)
    ↓
Phase 3: User Story 1 (P1) - MVP
    ↓
Phase 4: User Story 2 (P2)
    ↓
Phase 5: User Story 3 (P3)
    ↓
Phase 6: Polish
```

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) - Integrates with US1 chat components but can be tested independently
- **User Story 3 (P3)**: Can start after Foundational (Phase 2) - May reuse US1 chat components but can be tested independently

### Within Each User Story

1. Tests (if included) MUST be written and FAIL before implementation
2. Types/Models before services
3. Services before API endpoints
4. Backend before frontend integration
5. Core implementation before polish

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel (within Phase 2)
- Once Foundational phase completes, all user stories can start in parallel (if team capacity allows)
- Backend and frontend tasks within a user story can often proceed in parallel after types are defined
- All tests for a user story marked [P] can run in parallel

---

## Parallel Execution Examples

### Example 1: Setup Phase (All Parallel)

```bash
# All setup tasks can run simultaneously:
Task: "Create project directory structure"
Task: "Initialize backend project with Fastify"
Task: "Initialize frontend project with Vite"
Task: "Configure Tailwind CSS"
Task: "Initialize shadcn/ui"
Task: "Configure ESLint and Prettier"
Task: "Setup Docker and Docker Compose"
```

### Example 2: User Story 1 - Backend Models (Parallel)

```bash
# After types are defined, models can be created in parallel:
Task: "Create Document and DocumentChunk interfaces"
Task: "Create SearchRequest and SearchResponse types"
```

### Example 3: User Story 1 - Frontend Components (Parallel)

```bash
# After types and store are defined, components can be built in parallel:
Task: "Create ChatInput component"
Task: "Create ChatMessage component"
Task: "Create SourceCitation component"
```

### Example 4: Cross-Team Parallel Development

```bash
# With 3 developers after Foundational phase:
Developer A: User Story 1 (MVP - chat functionality)
Developer B: User Story 2 (favorites)
Developer C: User Story 3 (history)
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (8 tasks)
2. Complete Phase 2: Foundational (16 tasks) - CRITICAL
3. Complete Phase 3: User Story 1 (31 tasks including tests)
4. **STOP and VALIDATE**: Test User Story 1 independently
   - Run: `npm run seed` to load mock data
   - Test: Ask "Какой зазор клапанов на ГАЗ 24?"
   - Verify: Response received with source citation
5. Deploy/demo if ready

### Incremental Delivery

```
Week 1: Setup + Foundational → Foundation ready
Week 2: User Story 1 → MVP Complete (Chat working)
Week 3: User Story 2 → Add Favorites
Week 4: User Story 3 → Add History
Week 5: Polish + Documentation
```

Each story adds value without breaking previous stories.

### Parallel Team Strategy

With multiple developers:

1. All hands: Complete Setup + Foundational together (Week 1)
2. Once Foundational is done:
   - Developer A: User Story 1 (critical path - start first)
   - Developer B: User Story 2 (can start in parallel after US1 types defined)
   - Developer C: User Story 3 (can start in parallel after US1 types defined)
3. Stories complete and integrate independently
4. Final week: All hands on Polish phase

---

## Task Summary

| Phase | Tasks | Description |
|-------|-------|-------------|
| Phase 1: Setup | 8 | Project initialization |
| Phase 2: Foundational | 16 | Core infrastructure |
| Phase 3: US1 (P1) | 31 | Базовый диалог с ИИ-ассистентом |
| Phase 4: US2 (P2) | 23 | Сохранение ответов в избранное |
| Phase 5: US3 (P3) | 17 | Просмотр истории диалогов |
| Phase 6: Polish | 32 | Cross-cutting improvements |
| **Total** | **127** | |

---

## Notes

- [P] tasks = different files, no dependencies - can run in parallel
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Verify tests fail before implementing (TDD approach)
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence
- Storage limits (per spec): 100 chats, 500 favorites, 10MB per user
- All data stored locally in browser (IndexedDB) - no server-side persistence for user data
- LLM and Qdrant are server-side services
