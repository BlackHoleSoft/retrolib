import { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { z } from 'zod';
import { createChat, sendMessage, getChat, getChats } from '../../services/chatService.js';
import { NotFoundError, ValidationError } from '../../utils/errors.js';

const createChatSchema = z.object({
  content: z.string().min(1).max(10000),
});

const sendMessageSchema = z.object({
  content: z.string().min(1).max(10000),
});

export async function chatRoutes(
  fastify: FastifyInstance,
  options: FastifyPluginOptions
) {
  // POST /api/chats - Create new chat
  fastify.post('/', async (request, reply) => {
    const result = createChatSchema.safeParse(request.body);
    if (!result.success) {
      throw new ValidationError(result.error.errors[0].message);
    }

    const { chat, answer } = await createChat(result.data);
    return { chat, answer };
  });

  // GET /api/chats - Get all chats
  fastify.get('/', async (request, reply) => {
    const chats = getChats();
    return { chats };
  });

  // GET /api/chats/:id - Get chat by ID
  fastify.get('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const chat = getChat(id);
    
    if (!chat) {
      throw new NotFoundError('Chat');
    }

    return { chat };
  });

  // POST /api/chats/:id/messages - Send message to chat
  fastify.post('/:id/messages', async (request, reply) => {
    const { id } = request.params as { id: string };
    const result = sendMessageSchema.safeParse(request.body);
    
    if (!result.success) {
      throw new ValidationError(result.error.errors[0].message);
    }

    const { chat, answer } = await sendMessage({
      chatId: id,
      content: result.data.content,
    });

    return { chat, answer };
  });
}
