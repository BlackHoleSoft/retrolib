import { v4 as uuidv4 } from 'uuid';
import type { Chat, Message } from '../models/chat.js';
import { searchDocuments } from './searchService.js';
import { generateAnswer } from './llmService.js';

const chats: Map<string, Chat> = new Map();

interface CreateChatRequest {
  content: string;
}

interface CreateChatResponse {
  chat: Chat;
  answer: Message;
}

export async function createChat(request: CreateChatRequest): Promise<CreateChatResponse> {
  const chatId = uuidv4();
  const now = new Date().toISOString();
  
  const title = request.content.slice(0, 50) + (request.content.length > 50 ? '...' : '');
  
  const userMessage: Message = {
    id: uuidv4(),
    chatId,
    role: 'user',
    content: request.content,
    createdAt: now,
  };

  const chat: Chat = {
    id: chatId,
    title,
    createdAt: now,
    updatedAt: now,
    messages: [userMessage],
    isFavorite: false,
  };

  const searchResults = await searchDocuments({ query: request.content, limit: 5 });
  
  const answerResult = await generateAnswer({
    question: request.content,
    context: searchResults.results.map(r => ({
      content: r.content,
      documentName: r.documentName,
      page: r.page,
      section: r.section,
    })),
  });

  const assistantMessage: Message = {
    id: uuidv4(),
    chatId,
    role: 'assistant',
    content: answerResult.answer,
    createdAt: new Date().toISOString(),
    sources: answerResult.sources,
    metadata: {
      processingTime: searchResults.processingTime,
      tokensUsed: answerResult.tokensUsed,
      model: answerResult.model,
    },
  };

  chat.messages.push(assistantMessage);
  chat.updatedAt = assistantMessage.createdAt;
  
  chats.set(chatId, chat);

  return { chat, answer: assistantMessage };
}

interface SendMessageRequest {
  chatId: string;
  content: string;
}

interface SendMessageResponse {
  chat: Chat;
  answer: Message;
}

export async function sendMessage(request: SendMessageRequest): Promise<SendMessageResponse> {
  const chat = chats.get(request.chatId);
  if (!chat) {
    throw new Error('Chat not found');
  }

  const now = new Date().toISOString();
  
  const userMessage: Message = {
    id: uuidv4(),
    chatId: request.chatId,
    role: 'user',
    content: request.content,
    createdAt: now,
  };

  const searchResults = await searchDocuments({ query: request.content, limit: 5 });
  
  const answerResult = await generateAnswer({
    question: request.content,
    context: searchResults.results.map(r => ({
      content: r.content,
      documentName: r.documentName,
      page: r.page,
      section: r.section,
    })),
  });

  const assistantMessage: Message = {
    id: uuidv4(),
    chatId: request.chatId,
    role: 'assistant',
    content: answerResult.answer,
    createdAt: new Date().toISOString(),
    sources: answerResult.sources,
    metadata: {
      processingTime: searchResults.processingTime,
      tokensUsed: answerResult.tokensUsed,
      model: answerResult.model,
    },
  };

  chat.messages.push(userMessage, assistantMessage);
  chat.updatedAt = assistantMessage.createdAt;
  
  chats.set(request.chatId, chat);

  return { chat, answer: assistantMessage };
}

export function getChat(chatId: string): Chat | undefined {
  return chats.get(chatId);
}

export function getChats(): Chat[] {
  return Array.from(chats.values()).sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}
