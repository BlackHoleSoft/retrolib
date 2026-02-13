import Dexie, { Table } from 'dexie';

export interface Chat {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: Message[];
  isFavorite: boolean;
}

export interface Message {
  id: string;
  chatId: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  sources?: Source[];
  metadata?: {
    processingTime?: number;
    tokensUsed?: number;
    model?: string;
  };
}

export interface Source {
  id: string;
  documentName: string;
  page?: string;
  section?: string;
  relevanceScore: number;
  content: string;
}

export interface Favorite {
  id: string;
  chatId: string;
  messageId: string;
  question: string;
  answer: string;
  sources?: Source[];
  createdAt: string;
  notes?: string;
}

export class RetroLibDB extends Dexie {
  chats!: Table<Chat>;
  messages!: Table<Message>;
  favorites!: Table<Favorite>;

  constructor() {
    super('RetroLibDB');
    this.version(1).stores({
      chats: 'id, createdAt, updatedAt',
      messages: 'id, chatId, createdAt',
      favorites: 'id, createdAt, chatId',
    });
  }
}

export const db = new RetroLibDB();
