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
  metadata?: MessageMetadata;
}

export interface MessageMetadata {
  processingTime: number;
  tokensUsed: number;
  model: string;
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
