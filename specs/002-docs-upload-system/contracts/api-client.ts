/**
 * Auto-generated API client types
 * Generated from: specs/002-docs-upload-system/contracts/openapi.yaml
 * 
 * Этот файл содержит TypeScript типы, соответствующие API контракту.
 * Используйте его для типизации запросов и ответов в клиентском коде.
 */

// ============================================================================
// Enums
// ============================================================================

export enum DocumentStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  ERROR = 'error'
}

export enum FileExtension {
  PDF = 'pdf',
  TXT = 'txt',
  MD = 'md'
}

// ============================================================================
// Authentication
// ============================================================================

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: {
    id: string;
    username: string;
  };
}

// ============================================================================
// Documents
// ============================================================================

export interface Document {
  id: string;
  title: string;
  description?: string;
  originalFilename: string;
  fileSize: number;
  mimeType: string;
  extension: FileExtension;
  pageCount?: number;
  wordCount?: number;
  status: DocumentStatus;
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
  indexedAt?: string;
  uploadedBy: string;
}

export interface DocumentWithCategories extends Document {
  categories: Category[];
}

export interface CreateDocumentRequest {
  title: string;
  description?: string;
  categoryIds: string[];
}

export interface UpdateDocumentRequest {
  title?: string;
  description?: string;
  categoryIds?: string[];
}

export interface DocumentPreview {
  content: string;
  truncated: boolean;
  totalLength: number;
}

export interface PaginatedDocuments {
  data: Document[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface DocumentListParams {
  page?: number;
  limit?: number;
  status?: DocumentStatus;
  extension?: FileExtension;
  categoryId?: string;
  search?: string;
}

// ============================================================================
// Categories
// ============================================================================

export interface Category {
  id: string;
  name: string;
  description?: string;
  parentId?: string;
  sortOrder: number;
  color?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryTree extends Category {
  children: CategoryTree[];
  documentCount: number;
}

export interface CategoryWithChildren extends Category {
  children: Category[];
  documents: Document[];
}

export interface CreateCategoryRequest {
  name: string;
  description?: string;
  parentId?: string;
  sortOrder?: number;
  color?: string;
}

export interface UpdateCategoryRequest {
  name?: string;
  description?: string;
  sortOrder?: number;
  color?: string;
}

export interface CategoryListParams {
  parentId?: string;
  includeDocuments?: boolean;
}

// ============================================================================
// Search
// ============================================================================

export interface SearchResult {
  document: Document;
  relevance: number;
  highlights: string[];
}

export interface SearchResults {
  query: string;
  results: SearchResult[];
  pagination: {
    limit: number;
    offset: number;
    total: number;
  };
}

export interface SearchParams {
  q: string;
  categoryIds?: string;
  extensions?: string;
  limit?: number;
  offset?: number;
}

// ============================================================================
// Upload
// ============================================================================

export interface UploadDocumentRequest {
  file: File;
  title?: string;
  description?: string;
  categoryIds?: string; // JSON string array
}

export interface BatchUploadRequest {
  files: File[];
  defaultCategoryIds?: string; // JSON string array
}

export interface BatchUploadResponse {
  successful: Document[];
  failed: {
    filename: string;
    error: string;
  }[];
}

// ============================================================================
// Error
// ============================================================================

export interface ApiError {
  statusCode: number;
  error: string;
  message: string;
  details?: Record<string, unknown>;
}

// ============================================================================
// API Client Interface
// ============================================================================

export interface DocumentApiClient {
  // Auth
  login(credentials: LoginRequest): Promise<LoginResponse>;
  refreshToken(token: string): Promise<LoginResponse>;

  // Documents
  getDocuments(params?: DocumentListParams): Promise<PaginatedDocuments>;
  getDocument(id: string): Promise<DocumentWithCategories>;
  createDocument(data: CreateDocumentRequest): Promise<Document>;
  updateDocument(id: string, data: UpdateDocumentRequest): Promise<Document>;
  deleteDocument(id: string): Promise<void>;
  downloadDocument(id: string): Promise<Blob>;
  previewDocument(id: string, maxLength?: number): Promise<DocumentPreview>;
  reindexDocument(id: string): Promise<Document>;

  // Categories
  getCategories(params?: CategoryListParams): Promise<CategoryTree[]>;
  getCategory(id: string): Promise<CategoryWithChildren>;
  createCategory(data: CreateCategoryRequest): Promise<Category>;
  updateCategory(id: string, data: UpdateCategoryRequest): Promise<Category>;
  deleteCategory(id: string, moveToCategoryId?: string): Promise<void>;

  // Search
  search(params: SearchParams): Promise<SearchResults>;

  // Upload
  uploadDocument(data: UploadDocumentRequest): Promise<Document>;
  batchUpload(data: BatchUploadRequest): Promise<BatchUploadResponse>;
}
