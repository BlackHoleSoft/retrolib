# Quick Start: RetroDocs

Быстрый старт разработки системы управления базой знаний по ретро-автомобилям.

## Требования

- Node.js 20+
- Docker и Docker Compose
- Git
- 2GB RAM (минимум 1GB)

## Структура проекта

```
retrolib/
├── backend/          # Node.js + Fastify API
├── frontend/         # React + Vite + Tailwind
├── docker-compose.yml
└── specs/           # Документация
    └── 002-retro-docs-db/
```

## Установка

### 1. Клонирование и переключение на ветку

```bash
git clone <repository>
cd retrolib
git checkout 002-retro-docs-db
```

### 2. Запуск инфраструктуры (Docker)

```bash
# Создаем .env файл
cp .env.example .env

# Запускаем Qdrant и другие сервисы
docker-compose up -d qdrant

# Проверка статуса
docker-compose ps
```

### 3. Настройка бэкенда

```bash
cd backend

# Установка зависимостей
npm install

# Создание .env
cat > .env << EOF
NODE_ENV=development
PORT=3000
QDRANT_URL=http://localhost:6333
QDRANT_COLLECTION=semantic_blocks
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=104857600
EOF

# Генерация клиента для работы с БД (если используется ORM)
# npm run db:generate

# Запуск в режиме разработки
npm run dev
```

Бэкенд доступен по адресу: http://localhost:3000

### 4. Настройка фронтенда

```bash
cd frontend

# Установка зависимостей
npm install

# Инициализация shadcn/ui
npx shadcn-ui@latest init

# Установка компонентов shadcn
npx shadcn-ui@latest add button
npx shadcn-ui@latest add input
npx shadcn-ui@latest add table
npx shadcn-ui@latest add dialog
npx shadcn-ui@latest add dropdown-menu
npx shadcn-ui@latest add toast

# Создание .env
cat > .env << EOF
VITE_API_URL=http://localhost:3000/api
EOF

# Запуск dev сервера
npm run dev
```

Фронтенд доступен по адресу: http://localhost:5173

## Разработка

### Рабочий процесс

1. Создайте ветку от `dev`:
```bash
git checkout dev
git pull origin dev
git checkout -b feature/ваша-фича
```

2. Внесите изменения и сделайте коммит:
```bash
git add .
git commit -m "feat: описание изменений"
```

3. Отправьте в репозиторий:
```bash
git push origin feature/ваша-фича
```

### Конвенции коммитов

Используем Conventional Commits:

- `feat:` - новая функциональность
- `fix:` - исправление бага
- `docs:` - документация
- `style:` - форматирование, без изменения логики
- `refactor:` - рефакторинг кода
- `test:` - тесты
- `chore:` - обслуживание (зависимости, конфиги)

Примеры:
```
feat(api): добавить endpoint для загрузки файлов
fix(parser): исправить обработку markdown таблиц
docs: обновить README с примерами API
```

## Тестирование

### Бэкенд (Unit тесты)

```bash
cd backend

# Запуск всех тестов
npm test

# Запуск с coverage
npm run test:coverage

# Запуск конкретного файла
npm test -- src/services/parser.test.ts

# Режим watch
npm run test:watch
```

### Важные тесты (согласно Constitution)

Необходимо покрыть unit-тестами:
- Сервис парсинга файлов
- Генерация эмбеддингов
- Векторный поиск
- Версионирование документов
- Валидация метаданных

### Ручное тестирование API

```bash
# Проверка health check
curl http://localhost:3000/api/health

# Загрузка файла
curl -X POST http://localhost:3000/api/upload \
  -F "files=@test.txt" \
  -F 'metadata={"brand":"ВАЗ","model":"2107"}'

# Поиск
curl -X POST http://localhost:3000/api/search \
  -H "Content-Type: application/json" \
  -d '{"query":"момент затяжки","filters":{"brand":"ВАЗ"}}'
```

## Работа с Qdrant

### Проверка коллекции

```bash
# Список коллекций
curl http://localhost:6333/collections

# Информация о коллекции
curl http://localhost:6333/collections/semantic_blocks

# Количество точек
curl http://localhost:6333/collections/semantic_blocks/points/count
```

### Создание коллекции (вручную)

```bash
curl -X PUT http://localhost:6333/collections/semantic_blocks \
  -H "Content-Type: application/json" \
  -d '{
    "vectors": {
      "size": 384,
      "distance": "Cosine"
    },
    "optimizers_config": {
      "memmap_threshold": 20000
    }
  }'
```

## Решение проблем

### Ошибка: "Cannot connect to Qdrant"

```bash
# Проверьте что контейнер запущен
docker-compose ps

# Перезапустите Qdrant
docker-compose restart qdrant

# Проверьте логи
docker-compose logs qdrant
```

### Ошибка: "Out of memory" при генерации эмбеддингов

```bash
# Уменьшите размер batch'а в .env
EMBEDDING_BATCH_SIZE=3

# Или ограничьте память Node.js
export NODE_OPTIONS="--max-old-space-size=512"
```

### Ошибка кодировки файла

Система принимает только UTF-8. Для конвертации:

```bash
# Linux/Mac
iconv -f WINDOWS-1251 -t UTF-8 input.txt > output.txt

# Windows (PowerShell)
Get-Content input.txt -Encoding Windows-1251 | Set-Content output.txt -Encoding UTF8
```

## Деплой

### Production сборка

```bash
# Сборка образов
docker-compose -f docker-compose.yml -f docker-compose.prod.yml build

# Запуск
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

### Оптимизации для <1GB RAM

1. **Qdrant**: WAL capacity 32MB, отключить неиспользуемые фичи
2. **Node.js**: --max-old-space-size=400
3. **Nginx**: worker_processes 1, worker_connections 512

## Полезные команды

```bash
# Логи всех сервисов
docker-compose logs -f

# Логи конкретного сервиса
docker-compose logs -f backend

# Пересборка конкретного сервиса
docker-compose up -d --build backend

# Очистка Docker
docker system prune -a

# Очистка uploads
rm -rf backend/uploads/*
```

## Документация API

OpenAPI спецификация доступна в:
- Файл: `specs/002-retro-docs-db/contracts/openapi.yaml`
- UI: http://localhost:3000/documentation (после реализации)

## Ссылки

- [Спецификация функции](../spec.md)
- [Исследование технологий](../research.md)
- [Модель данных](../data-model.md)
- [API контракты](./openapi.yaml)

## Поддержка

По вопросам обращайтесь к:
- Constitution: `.specify/memory/constitution.md`
- Plan: `specs/002-retro-docs-db/plan.md`
