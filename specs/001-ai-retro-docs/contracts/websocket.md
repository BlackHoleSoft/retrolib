# WebSocket API Documentation

**Feature**: ИИ-чат для поиска по технической документации ретро-автомобилей  
**Date**: 2026-02-11  
**Status**: ✅ Draft

---

## Overview

WebSocket используется для real-time стриминга ответов от ИИ-ассистента. Позволяет получать токены ответа по мере их генерации LLM, обеспечивая лучший пользовательский опыт.

## Connection

### URL

```
ws://localhost:3001/ws
```

### Protocol

- **Subprotocol**: `chat-protocol`
- **Encoding**: JSON для control сообщений, text для токенов

### Connection Lifecycle

```
1. Client -> Server: WebSocket handshake
2. Server -> Client: Connection accepted
3. [Optional] Client -> Server: Authentication/Session (в гостевом режиме не требуется)
4. Client <-> Server: Message exchange
5. Client/Server -> Other: Connection close
```

---

## Message Types

### Client -> Server

#### 1. Subscribe to Chat Stream

Подписывается на стриминг ответов для конкретного диалога.

```json
{
  "type": "subscribe",
  "chatId": "uuid-string",
  "requestId": "unique-request-id"
}
```

**Fields**:
- `type`: `"subscribe"` (обязательное)
- `chatId`: ID диалога (обязательное)
- `requestId`: Уникальный ID запроса для сопоставления ответов (обязательное)

#### 2. Send Message (with streaming)

Отправляет сообщение и инициирует стриминг ответа.

```json
{
  "type": "send_message",
  "chatId": "uuid-string",
  "requestId": "unique-request-id",
  "payload": {
    "content": "Какой зазор клапанов на ГАЗ 24?"
  }
}
```

**Fields**:
- `type`: `"send_message"` (обязательное)
- `chatId`: ID диалога (обязательное)
- `requestId`: Уникальный ID запроса (обязательное)
- `payload.content`: Текст сообщения (обязательное, max 10000 chars)

#### 3. Ping

Проверка соединения.

```json
{
  "type": "ping",
  "timestamp": 1707667200000
}
```

---

### Server -> Client

#### 1. Connection Acknowledged

Подтверждение установки соединения.

```json
{
  "type": "connected",
  "connectionId": "ws-connection-id",
  "timestamp": "2026-02-11T10:00:00Z"
}
```

#### 2. Token Stream

Отдельный токен ответа LLM.

```json
{
  "type": "token",
  "requestId": "unique-request-id",
  "chatId": "uuid-string",
  "token": "токен",
  "timestamp": "2026-02-11T10:00:01Z"
}
```

**Fields**:
- `type`: `"token"` (обязательное)
- `requestId`: ID запроса для сопоставления (обязательное)
- `chatId`: ID диалога (обязательное)
- `token`: Текстовый токен (обязательное)
- `timestamp`: Временная метка (обязательное)

#### 3. Stream Complete

Сигнал о завершении стрима с финальным сообщением.

```json
{
  "type": "complete",
  "requestId": "unique-request-id",
  "chatId": "uuid-string",
  "message": {
    "id": "message-uuid",
    "chatId": "chat-uuid",
    "role": "assistant",
    "content": "Полный текст ответа...",
    "createdAt": "2026-02-11T10:00:05Z",
    "sources": [
      {
        "id": "source-uuid",
        "documentName": "Руководство по ремонту ГАЗ 24",
        "page": "45",
        "section": "Двигатель 24Д",
        "relevanceScore": 0.95,
        "content": "Зазор клапанов..."
      }
    ],
    "metadata": {
      "processingTime": 3200,
      "tokensUsed": 156,
      "model": "llama3.1:8b"
    }
  },
  "timestamp": "2026-02-11T10:00:05Z"
}
```

#### 4. Error

Сообщение об ошибке.

```json
{
  "type": "error",
  "requestId": "unique-request-id",
  "chatId": "uuid-string",
  "error": {
    "code": "LLM_TIMEOUT",
    "message": "Превышено время ожидания ответа от модели",
    "details": {
      "timeout": 30000
    }
  },
  "timestamp": "2026-02-11T10:00:30Z"
}
```

**Error Codes**:
- `INVALID_MESSAGE`: Неверный формат сообщения
- `CHAT_NOT_FOUND`: Диалог не найден
- `LLM_UNAVAILABLE`: LLM сервис недоступен
- `LLM_TIMEOUT`: Превышено время ожидания
- `RATE_LIMITED`: Слишком много запросов
- `INTERNAL_ERROR`: Внутренняя ошибка сервера

#### 5. Pong

Ответ на ping.

```json
{
  "type": "pong",
  "timestamp": 1707667200000,
  "serverTime": 1707667200050
}
```

#### 6. Subscription Confirmed

Подтверждение подписки на диалог.

```json
{
  "type": "subscribed",
  "chatId": "uuid-string",
  "requestId": "unique-request-id",
  "timestamp": "2026-02-11T10:00:00Z"
}
```

---

## Usage Example

### JavaScript/TypeScript Client

```typescript
class ChatWebSocket {
  private ws: WebSocket;
  private requestId: number = 0;
  private pendingRequests: Map<string, {
    onToken: (token: string) => void;
    onComplete: (message: Message) => void;
    onError: (error: Error) => void;
  }> = new Map();

  constructor(url: string) {
    this.ws = new WebSocket(url, 'chat-protocol');
    this.setupHandlers();
  }

  private setupHandlers() {
    this.ws.onopen = () => {
      console.log('WebSocket connected');
    };

    this.ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      this.handleMessage(data);
    };

    this.ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    this.ws.onclose = () => {
      console.log('WebSocket closed');
    };
  }

  private handleMessage(data: any) {
    switch (data.type) {
      case 'token':
        this.handleToken(data);
        break;
      case 'complete':
        this.handleComplete(data);
        break;
      case 'error':
        this.handleError(data);
        break;
      case 'pong':
        console.log('Pong received, latency:', Date.now() - data.timestamp);
        break;
    }
  }

  private handleToken(data: { requestId: string; token: string }) {
    const request = this.pendingRequests.get(data.requestId);
    if (request) {
      request.onToken(data.token);
    }
  }

  private handleComplete(data: { requestId: string; message: Message }) {
    const request = this.pendingRequests.get(data.requestId);
    if (request) {
      request.onComplete(data.message);
      this.pendingRequests.delete(data.requestId);
    }
  }

  private handleError(data: { requestId: string; error: ErrorDetail }) {
    const request = this.pendingRequests.get(data.requestId);
    if (request) {
      request.onError(new Error(data.error.message));
      this.pendingRequests.delete(data.requestId);
    }
  }

  sendMessage(
    chatId: string,
    content: string,
    handlers: {
      onToken: (token: string) => void;
      onComplete: (message: Message) => void;
      onError: (error: Error) => void;
    }
  ): void {
    const requestId = `req_${++this.requestId}`;
    
    this.pendingRequests.set(requestId, handlers);
    
    this.ws.send(JSON.stringify({
      type: 'send_message',
      chatId,
      requestId,
      payload: { content }
    }));
  }

  close(): void {
    this.ws.close();
  }
}

// Использование
const ws = new ChatWebSocket('ws://localhost:3001/ws');

ws.sendMessage(
  'chat-uuid-123',
  'Какой зазор клапанов на ГАЗ 24?',
  {
    onToken: (token) => {
      // Добавляем токен к UI
      console.log('Token:', token);
    },
    onComplete: (message) => {
      // Финальное сообщение с источниками
      console.log('Complete:', message);
    },
    onError: (error) => {
      console.error('Error:', error);
    }
  }
);
```

---

## Connection Management

### Reconnection Strategy

```typescript
class ResilientWebSocket {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000; // ms

  connect(url: string) {
    this.ws = new WebSocket(url, 'chat-protocol');
    
    this.ws.onclose = () => {
      if (this.reconnectAttempts < this.maxReconnectAttempts) {
        setTimeout(() => {
          this.reconnectAttempts++;
          this.connect(url);
        }, this.reconnectDelay * Math.pow(2, this.reconnectAttempts));
      }
    };

    this.ws.onopen = () => {
      this.reconnectAttempts = 0;
    };
  }
}
```

### Heartbeat

```typescript
// Ping каждые 30 секунд
setInterval(() => {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify({
      type: 'ping',
      timestamp: Date.now()
    }));
  }
}, 30000);
```

---

## Rate Limiting

- **Max connections per IP**: 5
- **Max messages per minute**: 60
- **Max concurrent streams per connection**: 3

При превышении лимитов сервер отправляет ошибку `RATE_LIMITED` и может закрыть соединение.

---

## Error Handling

### Client-side

```typescript
interface WebSocketError {
  code: string;
  message: string;
  details?: Record<string, any>;
  recoverable: boolean;
}

const errorHandlers: Record<string, (error: WebSocketError) => void> = {
  'CHAT_NOT_FOUND': (error) => {
    // Показать сообщение пользователю
    showNotification('Диалог не найден');
  },
  'LLM_UNAVAILABLE': (error) => {
    // Предложить повторить позже
    showNotification('ИИ-ассистент временно недоступен');
  },
  'LLM_TIMEOUT': (error) => {
    // Предложить упростить вопрос
    showNotification('Вопрос слишком сложный, попробуйте разбить его');
  },
  'RATE_LIMITED': (error) => {
    // Показать таймер
    showNotification('Слишком много запросов, подождите...');
  }
};
```

---

## Security Considerations

1. **Input Validation**: Все сообщения валидируются на сервере
2. **Message Size Limits**: Максимальный размер сообщения - 10KB
3. **Connection Limits**: Ограничение на количество соединений с одного IP
4. **No Authentication**: В гостевом режиме безопасность обеспечивается на уровне инфраструктуры

---

**Status**: ✅ WebSocket API specification complete.
