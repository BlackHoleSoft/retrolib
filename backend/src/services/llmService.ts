import { config } from '../config/index.js';
import { llmClient } from '../config/llm.js';
import type { Source } from '../models/chat.js';

interface GenerateAnswerParams {
  question: string;
  context: Array<{
    content: string;
    documentName: string;
    page?: string;
    section?: string;
  }>;
}

interface GenerateAnswerResult {
  answer: string;
  sources: Source[];
  tokensUsed: number;
  model: string;
}

export async function generateAnswer(
  params: GenerateAnswerParams
): Promise<GenerateAnswerResult> {
  const startTime = Date.now();
  
  const contextText = params.context
    .map((doc, index) => 
      `[${index + 1}] ${doc.content}\nИсточник: ${doc.documentName}${doc.page ? `, стр. ${doc.page}` : ''}${doc.section ? `, раздел: ${doc.section}` : ''}`
    )
    .join('\n\n');

  const systemPrompt = `Ты - технический ассистент по ретро-автомобилям. Отвечай на вопросы пользователя используя предоставленный контекст из технической документации.

Правила:
1. Отвечай только на основе предоставленного контекста
2. Если информации недостаточно, честно скажи об этом
3. Указывай источники в формате [1], [2] и т.д.
4. Будь точным и кратким
5. Используй технические термины корректно`;

  const userPrompt = `Контекст:\n${contextText}\n\nВопрос: ${params.question}\n\nОтветь на вопрос используя контекст выше.`;

  try {
    const response = await llmClient.chat.completions.create({
      model: config.llm.model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      max_tokens: config.llm.maxTokens,
      temperature: config.llm.temperature,
    });

    const answer = response.choices[0]?.message?.content || 'Извините, не удалось сгенерировать ответ.';
    const tokensUsed = response.usage?.total_tokens || 0;

    const sources: Source[] = params.context.map((doc, index) => ({
      id: `${Date.now()}-${index}`,
      documentName: doc.documentName,
      page: doc.page,
      section: doc.section,
      relevanceScore: 0.9 - index * 0.1,
      content: doc.content.substring(0, 200),
    }));

    return {
      answer,
      sources,
      tokensUsed,
      model: config.llm.model,
    };
  } catch (error) {
    console.error('LLM generation failed:', error);
    throw new Error('Failed to generate answer');
  }
}
