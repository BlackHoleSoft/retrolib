import { FC, useState, useCallback } from 'react';
import { ChatContainer } from '../components/chat/ChatContainer';
import { useChatStore } from '../stores/chatStore';
import { chatApi } from '../services/chatApi';
import { db } from '../services/storage';

export const Chat: FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { currentChat, addChat, updateChat, addMessage, setCurrentChat } = useChatStore();

  const handleSendMessage = useCallback(async (content: string) => {
    if (isLoading) return;

    setIsLoading(true);

    try {
      if (!currentChat) {
        // Create new chat
        const response = await chatApi.createChat({ content });
        addChat(response.chat);
        
        // Save to IndexedDB
        await db.chats.add(response.chat);
      } else {
        // Add user message to existing chat
        const userMessage = {
          id: Date.now().toString(),
          chatId: currentChat.id,
          role: 'user' as const,
          content,
          createdAt: new Date().toISOString(),
        };
        addMessage(currentChat.id, userMessage);

        // Send to API
        const response = await chatApi.sendMessage({
          chatId: currentChat.id,
          content,
        });

        updateChat(response.chat);
        
        // Update in IndexedDB
        await db.chats.put(response.chat);
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      alert('Не удалось отправить сообщение. Попробуйте позже.');
    } finally {
      setIsLoading(false);
    }
  }, [currentChat, isLoading, addChat, updateChat, addMessage]);

  const handleNewChat = () => {
    setCurrentChat(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">
          {currentChat ? currentChat.title : 'Новый диалог'}
        </h2>
        <button
          onClick={handleNewChat}
          className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2"
        >
          Новый диалог
        </button>
      </div>
      <ChatContainer
        chat={currentChat}
        onSendMessage={handleSendMessage}
        isLoading={isLoading}
      />
    </div>
  );
};
