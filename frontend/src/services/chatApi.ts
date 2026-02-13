import { api } from './api';
import type { Chat, Message } from '../types';

export interface CreateChatRequest {
  content: string;
}

export interface CreateChatResponse {
  chat: Chat;
  answer: Message;
}

export interface SendMessageRequest {
  chatId: string;
  content: string;
}

export interface SendMessageResponse {
  chat: Chat;
  answer: Message;
}

export const chatApi = {
  createChat: async (data: CreateChatRequest): Promise<CreateChatResponse> => {
    const response = await api.post<CreateChatResponse>('/chats', data);
    return response.data;
  },

  getChat: async (chatId: string): Promise<Chat> => {
    const response = await api.get<{ chat: Chat }>(`/chats/${chatId}`);
    return response.data.chat;
  },

  getChats: async (): Promise<Chat[]> => {
    const response = await api.get<{ chats: Chat[] }>('/chats');
    return response.data.chats;
  },

  sendMessage: async (data: SendMessageRequest): Promise<SendMessageResponse> => {
    const response = await api.post<SendMessageResponse>(`/chats/${data.chatId}/messages`, {
      content: data.content,
    });
    return response.data;
  },
};
