import { config } from '../config/index.js';
import { llmClient } from '../config/llm.js';

export async function generateEmbedding(text: string): Promise<number[]> {
  try {
    const response = await llmClient.embeddings.create({
      model: config.embeddings.model,
      input: text,
      encoding_format: 'float'
    });

    return response.data[0]?.embedding || [];
  } catch (error) {
    console.error('Failed to generate embedding:', error);
    throw new Error('Embedding generation failed');
  }
}
