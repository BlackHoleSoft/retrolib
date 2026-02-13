import { qdrantClient } from '../config/qdrant.js';
import { config } from '../config/index.js';
import type { SearchRequest, SearchResult } from '../models/search.js';
import { generateEmbedding } from './embeddingService.js';

export async function searchDocuments(request: SearchRequest): Promise<{
  results: SearchResult[];
  total: number;
  processingTime: number;
}> {
  const startTime = Date.now();
  
  try {
    const embedding = await generateEmbedding(request.query);
    
    const filter: Record<string, unknown> = {};
    if (request.carModel) {
      filter.carModel = request.carModel;
    }
    if (request.carBrand) {
      filter.carBrand = request.carBrand;
    }

    const searchResults = await qdrantClient.search(config.qdrant.collection, {
      vector: embedding,
      limit: request.limit || 5,
      filter: Object.keys(filter).length > 0 ? filter : undefined,
      with_payload: true,
    });

    const results: SearchResult[] = searchResults.map((result) => ({
      documentId: (result.payload?.documentId as string) || '',
      documentName: (result.payload?.documentName as string) || '',
      content: (result.payload?.content as string) || '',
      relevanceScore: result.score,
      page: result.payload?.page as string | undefined,
      section: result.payload?.section as string | undefined,
    }));

    return {
      results,
      total: results.length,
      processingTime: Date.now() - startTime,
    };
  } catch (error) {
    console.error('Search failed:', error);
    throw new Error('Document search failed');
  }
}
