export interface SearchRequest {
  query: string;
  limit?: number;
  carModel?: string;
  carBrand?: string;
}

export interface SearchResponse {
  results: SearchResult[];
  total: number;
  query: string;
  processingTime: number;
}

export interface SearchResult {
  documentId: string;
  documentName: string;
  content: string;
  relevanceScore: number;
  page?: string;
  section?: string;
}
