import { create } from 'zustand';
import type { Chat, Message } from '../types';

interface ChatState {
  chats: Chat[];
  currentChat: Chat | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setChats: (chats: Chat[]) => void;
  setCurrentChat: (chat: Chat | null) => void;
  addChat: (chat: Chat) => void;
  updateChat: (chat: Chat) => void;
  addMessage: (chatId: string, message: Message) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  deleteChat: (chatId: string) => void;
}

export const useChatStore = create<ChatState>((set) => ({
  chats: [],
  currentChat: null,
  isLoading: false,
  error: null,

  setChats: (chats) => set({ chats }),
  
  setCurrentChat: (chat) => set({ currentChat: chat }),
  
  addChat: (chat) => set((state) => ({ 
    chats: [chat, ...state.chats],
    currentChat: chat,
  })),
  
  updateChat: (chat) => set((state) => ({
    chats: state.chats.map((c) => (c.id === chat.id ? chat : c)),
    currentChat: state.currentChat?.id === chat.id ? chat : state.currentChat,
  })),
  
  addMessage: (chatId, message) => set((state) => {
    const updatedChats = state.chats.map((chat) => {
      if (chat.id === chatId) {
        return {
          ...chat,
          messages: [...chat.messages, message],
          updatedAt: message.createdAt,
        };
      }
      return chat;
    });

    const updatedCurrentChat = state.currentChat?.id === chatId
      ? {
          ...state.currentChat,
          messages: [...state.currentChat.messages, message],
          updatedAt: message.createdAt,
        }
      : state.currentChat;

    return {
      chats: updatedChats,
      currentChat: updatedCurrentChat,
    };
  }),
  
  setLoading: (loading) => set({ isLoading: loading }),
  
  setError: (error) => set({ error }),
  
  deleteChat: (chatId) => set((state) => ({
    chats: state.chats.filter((c) => c.id !== chatId),
    currentChat: state.currentChat?.id === chatId ? null : state.currentChat,
  })),
}));
