import { FC, useRef, useEffect } from 'react';
import { ChatMessage } from './ChatMessage';
import { ChatInput } from './ChatInput';
import type { Chat } from '../../types';

interface ChatContainerProps {
  chat: Chat | null;
  onSendMessage: (content: string) => void;
  isLoading: boolean;
}

export const ChatContainer: FC<ChatContainerProps> = ({
  chat,
  onSendMessage,
  isLoading,
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chat?.messages]);

  return (
    <div className="flex flex-col h-[calc(100vh-200px)] border rounded-lg">
      <div className="flex-1 overflow-y-auto">
        {chat?.messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <div className="text-center">
              <p className="text-lg font-medium">Начните диалог</p>
              <p className="text-sm mt-1">
                Задайте вопрос о технических характеристиках, ремонте или устройстве ретро-автомобиля
              </p>
            </div>
          </div>
        ) : (
          <div className="divide-y">
            {chat?.messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}
            {isLoading && (
              <div className="flex gap-3 p-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
                  <div className="animate-pulse h-4 w-4 bg-secondary-foreground rounded" />
                </div>
                <div className="flex-1">
                  <div className="font-medium text-sm">Ассистент</div>
                  <div className="text-sm text-muted-foreground mt-1">
                    Думаю...
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>
      <ChatInput
        onSend={onSendMessage}
        disabled={isLoading}
      />
    </div>
  );
};
