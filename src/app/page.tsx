'use client';

import { useEffect, useRef, useState } from 'react';
import { useTonAddress } from '@tonconnect/ui-react';
import { Sidebar } from '@/components/ui/Sidebar';
import { ChatMessage } from '@/components/chat/ChatMessage';
import { TypingIndicator } from '@/components/chat/TypingIndicator';
import { ChatInput } from '@/components/chat/ChatInput';
import { ActionPanel } from '@/components/ui/ActionPanel';
import { WalletPanel } from '@/components/wallet/WalletPanel';
import { AIAction, ChatMessage as ChatMessageType } from '@/types';
import { generateId } from '@/lib/utils';
import { Bot } from 'lucide-react';

const WELCOME: ChatMessageType = {
  id: 'welcome',
  role: 'assistant',
  content: "Hey! I'm TonCoach 👋 Your AI DeFi copilot on TON. I can swap tokens via STON.fi, stake for yield with Tonstakers, or explain DeFi in plain English. What's your goal today?",
  timestamp: new Date(),
};

// All TonConnect hooks are inside this component which only renders
// after <TonConnectUIProvider> is mounted in providers.tsx
function AppContent() {
  const walletAddress = useTonAddress();
  const [messages, setMessages] = useState<ChatMessageType[]>([WELCOME]);
  const [isLoading, setIsLoading] = useState(false);
  const [pendingAction, setPendingAction] = useState<AIAction | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, pendingAction]);

  const sendMessage = async (content: string) => {
    const userMsg: ChatMessageType = {
      id: generateId(),
      role: 'user',
      content,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);
    setPendingAction(null);

    try {
      const history = messages
        .filter(m => m.id !== 'welcome')
        .map(m => ({ role: m.role, content: m.content }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...history, { role: 'user', content }],
          walletAddress: walletAddress || null,
        }),
      });

      const data = await res.json();

      const assistantMsg: ChatMessageType = {
        id: generateId(),
        role: 'assistant',
        content: data.message || "Sorry, I couldn't process that.",
        timestamp: new Date(),
        action: data.action ?? undefined,
      };

      setMessages(prev => [...prev, assistantMsg]);
      if (data.action) setPendingAction(data.action);
    } catch {
      setMessages(prev => [
        ...prev,
        {
          id: generateId(),
          role: 'assistant',
          content: "Oops, something went wrong. Try again!",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative z-10 flex h-screen max-w-6xl mx-auto">
      {/* Sidebar — desktop only */}
      <div className="hidden md:flex w-64 flex-shrink-0 flex-col p-5 border-r border-ton-border bg-ton-darker/60 backdrop-blur-sm">
        <Sidebar onQuickAction={sendMessage} />
      </div>

      {/* Chat column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className="px-4 py-3 border-b border-ton-border bg-ton-darker/70 backdrop-blur-sm flex-shrink-0">
          <div className="flex items-center gap-2 mb-2 md:hidden">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-ton-blue to-ton-purple flex items-center justify-center">
              <Bot size={12} className="text-white" />
            </div>
            <span className="font-display font-bold text-white text-sm">TonCoach</span>
          </div>
          <WalletPanel />
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-5 space-y-5 min-h-0">
          {messages.map(msg => (
            <ChatMessage key={msg.id} message={msg} />
          ))}
          {isLoading && <TypingIndicator />}
          {pendingAction && !isLoading && (
            <div className="pl-11 animate-slide-up">
              <ActionPanel
                action={pendingAction}
                onDismiss={() => setPendingAction(null)}
              />
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="px-4 py-4 border-t border-ton-border bg-ton-darker/70 backdrop-blur-sm flex-shrink-0">
          <ChatInput onSend={sendMessage} disabled={isLoading} />
          <p className="text-center text-xs text-ton-muted mt-2">
            Always verify before confirming any transaction in your wallet.
          </p>
        </div>
      </div>
    </div>
  );
}

// Page just provides the layout shell — no TonConnect hooks here
export default function Home() {
  return (
    <main className="min-h-screen bg-ton-darker mesh-bg relative overflow-hidden">
      <div className="absolute inset-0 grid-overlay opacity-30 pointer-events-none" />
      <AppContent />
    </main>
  );
}
