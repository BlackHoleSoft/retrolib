import OpenAI from 'openai';
import { config } from './index.js';

export const llmClient = new OpenAI({
  baseURL: config.llm.apiUrl,
  apiKey: config.llm.apiKey || 'sk-no-key-required',
});

export async function generateChatCompletion(
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>,
  options: {
    maxTokens?: number;
    temperature?: number;
  } = {}
): Promise<string> {
  const response = await llmClient.chat.completions.create({
    model: config.llm.model,
    messages,
    max_tokens: options.maxTokens || config.llm.maxTokens,
    temperature: options.temperature || config.llm.temperature,
  });

  return response.choices[0]?.message?.content || '';
}
