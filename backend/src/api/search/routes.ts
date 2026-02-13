import { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { z } from 'zod';
import { searchDocuments } from '../../services/searchService.js';
import { ValidationError } from '../../utils/errors.js';

const searchSchema = z.object({
  query: z.string().min(1).max(1000),
  limit: z.number().min(1).max(20).optional(),
  carModel: z.string().optional(),
  carBrand: z.string().optional(),
});

export async function searchRoutes(
  fastify: FastifyInstance,
  options: FastifyPluginOptions
) {
  // POST /api/search - Search documents
  fastify.post('/', async (request, reply) => {
    const result = searchSchema.safeParse(request.body);
    if (!result.success) {
      throw new ValidationError(result.error.errors[0].message);
    }

    const searchResults = await searchDocuments(result.data);
    return searchResults;
  });
}
