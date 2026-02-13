import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import { config } from './config/index.js';
import { logger } from './utils/logger.js';
import { healthRoutes } from './api/health/index.js';
import { chatRoutes } from './api/chat/routes.js';
import { searchRoutes } from './api/search/routes.js';
import { initializeQdrantCollection } from './config/qdrant.js';
import { AppError } from './utils/errors.js';

const app = Fastify({
  logger: logger,
});

// Error handler
app.setErrorHandler(async (error, request, reply) => {
  if (error instanceof AppError) {
    reply.status(error.statusCode);
    return {
      error: error.code,
      message: error.message,
    };
  }

  logger.error(error);
  reply.status(500);
  return {
    error: 'INTERNAL_ERROR',
    message: 'Internal server error',
  };
});

async function main() {
  try {
    // Initialize Qdrant
    await initializeQdrantCollection();

    // Register plugins
    await app.register(helmet);
    await app.register(cors, {
      origin: config.corsOrigin,
    });
    await app.register(rateLimit, {
      max: config.rateLimitRequests,
      timeWindow: config.rateLimitWindow,
    });

    // Register routes
    await app.register(healthRoutes, { prefix: '/api/health' });
    await app.register(chatRoutes, { prefix: '/api/chats' });
    await app.register(searchRoutes, { prefix: '/api/search' });

    // Start server
    await app.listen({
      port: config.port,
      host: '0.0.0.0',
    });

    logger.info(`Server is running on port ${config.port}`);
  } catch (err) {
    logger.error(err, 'Failed to start server');
    process.exit(1);
  }
}

main();
