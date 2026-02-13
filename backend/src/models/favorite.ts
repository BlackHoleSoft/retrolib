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

export interface Source {
  id: string;
  documentName: string;
  page?: string;
  section?: string;
  relevanceScore: number;
  content: string;
}
