'use client';

import { useState, useCallback } from 'react';
import { ChatMessage, AIResponse, AIAction } from '@/types';
import { generateId } from '@/lib/utils';

export function useChat(walletAddress?: string) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: "Hey! I'm TonCoach 👋 Your AI DeFi copilot on TON. I can help you swap tokens, stake for yield, or explain anything about DeFi. What's your goal today?",
      timestamp: new Date(),
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [pendingAction, setPendingAction] = useState<AIAction | null>(null);

  const sendMessage = useCallback(async (content: string) => {
    const userMessage: ChatMessage = {
      id: generateId(),
      role: 'user',
      content,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const history = messages
        .filter(m => m.id !== 'welcome')
        .map(m => ({ role: m.role, content: m.content }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...history, { role: 'user', content }],
          walletAddress,
        }),
      });

      const data: AIResponse = await res.json();

      const assistantMessage: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: data.message,
        timestamp: new Date(),
        action: data.action ?? undefined,
      };

      setMessages(prev => [...prev, assistantMessage]);

      if (data.action) {
        setPendingAction(data.action);
      }
    } catch {
      setMessages(prev => [
        ...prev,
        {
          id: generateId(),
          role: 'assistant',
          content: "Sorry, I hit an error. Please try again!",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }, [messages, walletAddress]);

  const clearAction = useCallback(() => setPendingAction(null), []);

  return { messages, isLoading, sendMessage, pendingAction, clearAction };
}
