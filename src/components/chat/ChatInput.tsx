'use client';

import { useState, KeyboardEvent, useRef, useEffect } from 'react';
import { Send } from 'lucide-react';
import { cn } from '@/lib/utils';

const SUGGESTIONS = [
  "Swap 1 TON to USDT",
  "Stake my TON for yield",
  "Best strategy with 10 TON?",
  "Explain impermanent loss",
];

interface Props {
  onSend: (message: string) => void;
  disabled?: boolean;
}

export function ChatInput({ onSend, disabled }: Props) {
  const [value, setValue] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(true);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [value]);

  const handleSend = () => {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    setShowSuggestions(false);
    onSend(trimmed);
    setValue('');
  };

  const handleKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSuggestion = (s: string) => {
    setShowSuggestions(false);
    onSend(s);
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Suggestions */}
      {showSuggestions && (
        <div className="flex flex-wrap gap-2 px-1">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => handleSuggestion(s)}
              disabled={disabled}
              className="text-sm px-3 py-1.5 rounded-full border border-ton-border bg-ton-card text-ton-muted hover:border-ton-blue/50 hover:text-ton-lightblue transition-all duration-200 disabled:opacity-40"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input row */}
      <div className="flex items-end gap-3 p-3 rounded-2xl bg-ton-card border border-ton-border focus-within:border-ton-blue/50 transition-colors duration-200">
        <textarea
          ref={textareaRef}
          id="chat-input"
          name="chat-input"
          value={value}
          onChange={e => setValue(e.target.value)}
          onKeyDown={handleKey}
          disabled={disabled}
          placeholder="Ask TonCoach anything… e.g. 'Swap 2 TON to USDT'"
          rows={1}
          autoComplete="off"
          className={cn(
            'flex-1 bg-transparent text-base text-gray-200 placeholder:text-ton-muted resize-none outline-none',
            'min-h-[28px] max-h-[120px] leading-7 py-0',
            disabled && 'opacity-50 cursor-not-allowed'
          )}
        />
        <button
          onClick={handleSend}
          disabled={!value.trim() || disabled}
          className={cn(
            'p-2.5 rounded-xl transition-all duration-200 flex-shrink-0',
            value.trim() && !disabled
              ? 'bg-gradient-to-br from-ton-blue to-ton-purple text-white shadow-glow-blue hover:scale-105 active:scale-95'
              : 'bg-ton-border text-ton-muted cursor-not-allowed opacity-50'
          )}
        >
          <Send size={17} />
        </button>
      </div>
    </div>
  );
}
