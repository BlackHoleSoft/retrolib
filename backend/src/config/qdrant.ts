import { QdrantClient } from '@qdrant/js-client-rest';
import { config } from './index.js';

export const qdrantClient = new QdrantClient({
  url: config.qdrant.url,
});

export async function initializeQdrantCollection(): Promise<void> {
  try {
    const collections = await qdrantClient.getCollections();
    const collectionExists = collections.collections.some(
      (c) => c.name === config.qdrant.collection
    );

    if (!collectionExists) {
      await qdrantClient.createCollection(config.qdrant.collection, {
        vectors: {
          size: config.qdrant.vectorSize,
          distance: 'Cosine',
        },
        optimizers_config: {
          default_segment_number: 2,
        },
        replication_factor: 1,
      });
      console.log(`Created Qdrant collection: ${config.qdrant.collection}`);
    }
  } catch (error) {
    console.error('Failed to initialize Qdrant collection:', error);
    throw error;
  }
}
