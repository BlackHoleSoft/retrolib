import { qdrantClient } from '../config/qdrant.js';
import { config } from '../config/index.js';
import { llmClient } from '../config/llm.js';
import { gaz24MockData } from '../../tests/fixtures/mock-data.js';

async function generateEmbedding(text: string): Promise<number[]> {
  const response = await llmClient.embeddings.create({
    model: config.embeddings.model,
    input: text,
    encoding_format: 'float'
  });

  console.log('Embeddings:', text, response.data[0]?.embedding);

  return response.data[0]?.embedding || [];
}

async function seedData() {
  console.log('Starting data seeding...');

  try {
    // Check if collection exists
    const collections = await qdrantClient.getCollections();
    const collectionExists = collections.collections.some(
      (c) => c.name === config.qdrant.collection
    );

    if (!collectionExists) {
      console.log(`Creating collection: ${config.qdrant.collection}`);
      await qdrantClient.createCollection(config.qdrant.collection, {
        vectors: {
          size: config.qdrant.vectorSize,
          distance: 'Cosine',
        },
      });
    }

    // Clear existing data
    console.log('Clearing existing data...');
    await qdrantClient.delete(config.qdrant.collection, {
      filter: {},
    });

    // Insert mock data
    console.log('Inserting mock data...');
    for (const doc of gaz24MockData) {
      const embedding = await generateEmbedding(doc.content);
      
      await qdrantClient.upsert(config.qdrant.collection, {
        points: [
          {
            id: doc.id,
            vector: embedding,
            payload: {
              documentId: doc.id,
              documentName: doc.documentName,
              content: doc.content,
              page: doc.page,
              section: doc.section,
              carModel: 'ГАЗ 24',
              carBrand: 'ГАЗ',
            },
          },
        ],
      });
      
      console.log(`Inserted: ${doc.id}`);
    }

    console.log('Data seeding completed successfully!');
    console.log(`Total documents: ${gaz24MockData.length}`);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
}

seedData();
