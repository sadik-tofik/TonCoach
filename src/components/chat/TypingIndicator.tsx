'use client';

import { Bot } from 'lucide-react';

export function TypingIndicator() {
  return (
    <div className="flex gap-3 message-enter">
      <div className="flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center bg-gradient-to-br from-ton-blue/30 to-ton-purple/30 border border-ton-border">
        <Bot size={14} className="text-ton-lightblue" />
      </div>
      <div className="bg-ton-card border border-ton-border rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1.5">
        <span className="typing-dot w-1.5 h-1.5 rounded-full bg-ton-muted inline-block" />
        <span className="typing-dot w-1.5 h-1.5 rounded-full bg-ton-muted inline-block" />
        <span className="typing-dot w-1.5 h-1.5 rounded-full bg-ton-muted inline-block" />
      </div>
    </div>
  );
}
