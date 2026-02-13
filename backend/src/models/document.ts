export interface Document {
  id: string;
  title: string;
  description?: string;
  carModel: string;
  carBrand: string;
  year?: number;
  documentType: 'manual' | 'repair_guide' | 'parts_catalog';
  fileUrl?: string;
  totalPages?: number;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentChunk {
  id: string;
  documentId: string;
  content: string;
  embedding: number[];
  page?: string;
  section?: string;
  chunkIndex: number;
  metadata?: ChunkMetadata;
}

export interface ChunkMetadata {
  keywords?: string[];
  technicalTerms?: string[];
  language?: string;
}
