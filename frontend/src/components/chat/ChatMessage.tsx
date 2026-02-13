import { FC } from 'react';
import { User, Bot } from 'lucide-react';
import type { Message } from '../../types';
import { SourceCitation } from './SourceCitation';

interface ChatMessageProps {
  message: Message;
}

export const ChatMessage: FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === 'user';

  return (
    <div className={`flex gap-3 p-4 ${isUser ? 'bg-muted/50' : 'bg-background'}`}>
      <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
        isUser ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'
      }`}>
        {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
      </div>
      <div className="flex-1 space-y-2">
        <div className="font-medium text-sm">
          {isUser ? 'Вы' : 'Ассистент'}
        </div>
        <div className="text-sm whitespace-pre-wrap">
          {message.content}
        </div>
        {!isUser && message.sources && message.sources.length > 0 && (
          <SourceCitation sources={message.sources} />
        )}
        {message.metadata && (
          <div className="text-xs text-muted-foreground">
            {message.metadata.processingTime > 0 && (
              <span>Обработка: {message.metadata.processingTime}мс</span>
            )}
            {message.metadata.tokensUsed > 0 && (
              <span className="ml-2">Токены: {message.metadata.tokensUsed}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
