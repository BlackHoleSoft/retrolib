export const config = {
  port: parseInt(process.env.PORT || '3001', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  
  qdrant: {
    url: process.env.QDRANT_URL || 'http://localhost:6333',
    collection: process.env.QDRANT_COLLECTION || 'document_chunks',
    vectorSize: parseInt(process.env.VECTOR_SIZE || '384', 10),
  },
  
  llm: {
    apiUrl: process.env.LLM_API_URL || 'http://127.0.0.1:1234/v1',
    apiKey: process.env.LLM_API_KEY || '',
    model: process.env.LLM_MODEL || 'qwen/qwen3-4b-2507',
    maxTokens: parseInt(process.env.LLM_MAX_TOKENS || '2048', 10),
    temperature: parseFloat(process.env.LLM_TEMPERATURE || '0.7'),
  },
  
  embeddings: {
    model: process.env.EMBEDDING_MODEL || 'text-embedding-all-minilm-l6-v2-embedding',
    apiUrl: process.env.EMBEDDING_API_URL || 'http://127.0.0.1:1234/v1',
  },
  
  limits: {
    maxMessageLength: parseInt(process.env.MAX_MESSAGE_LENGTH || '10000', 10),
    maxChatHistory: parseInt(process.env.MAX_CHAT_HISTORY || '1000', 10),
  },
  
  rateLimitRequests: parseInt(process.env.RATE_LIMIT_REQUESTS || '60', 10),
  rateLimitWindow: parseInt(process.env.RATE_LIMIT_WINDOW || '60000', 10),
};
