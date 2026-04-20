'use client';

import { useEffect, useRef } from 'react';
import { useTonAddress } from '@tonconnect/ui-react';
import { ChatMessage } from '@/components/chat/ChatMessage';
import { TypingIndicator } from '@/components/chat/TypingIndicator';
import { ChatInput } from '@/components/chat/ChatInput';
import { ActionPanel } from '@/components/ui/ActionPanel';
import { WalletPanel } from '@/components/wallet/WalletPanel';
import { useChat } from '@/hooks/useChat';

export function ChatPanel() {
  const walletAddress = useTonAddress();
  const { messages, isLoading, sendMessage, pendingAction, clearAction } = useChat(walletAddress);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, pendingAction]);

  return (
    <div className="flex flex-col h-full">
      {/* Wallet bar */}
      <div className="px-4 py-3 border-b border-ton-border bg-ton-darker/50 backdrop-blur-sm">
        <WalletPanel />
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 min-h-0">
        {messages.map(msg => (
          <ChatMessage key={msg.id} message={msg} />
        ))}

        {isLoading && <TypingIndicator />}

        {/* Action card appears inline in chat flow */}
        {pendingAction && !isLoading && (
          <div className="pl-11">
            <ActionPanel action={pendingAction} onDismiss={clearAction} />
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-4 py-4 border-t border-ton-border bg-ton-darker/50 backdrop-blur-sm">
        <ChatInput onSend={sendMessage} disabled={isLoading} />
      </div>
    </div>
  );
}
