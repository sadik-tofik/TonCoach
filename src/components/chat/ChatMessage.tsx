'use client';

import { ChatMessage as ChatMessageType } from '@/types';
import { cn } from '@/lib/utils';
import { Bot, User, Zap, TrendingUp, Wallet } from 'lucide-react';

interface Props {
  message: ChatMessageType;
}

const actionLabels = {
  swap: { icon: Zap, label: 'Swap Ready', color: 'text-ton-blue' },
  stake: { icon: TrendingUp, label: 'Stake Ready', color: 'text-ton-purple' },
  portfolio: { icon: Wallet, label: 'Portfolio', color: 'text-ton-lightblue' },
};

export function ChatMessage({ message }: Props) {
  const isUser = message.role === 'user';
  const action = message.action;
  const ActionInfo = action ? actionLabels[action.type] : null;

  return (
    <div className={cn('flex gap-3 message-enter', isUser ? 'flex-row-reverse' : 'flex-row')}>
      {/* Avatar */}
      <div className={cn(
        'flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center',
        isUser
          ? 'bg-ton-blue/20 border border-ton-blue/30'
          : 'bg-gradient-to-br from-ton-blue/30 to-ton-purple/30 border border-ton-border'
      )}>
        {isUser
          ? <User size={16} className="text-ton-lightblue" />
          : <Bot size={16} className="text-ton-lightblue" />
        }
      </div>

      {/* Bubble */}
      <div className={cn('max-w-[78%] flex flex-col gap-2', isUser ? 'items-end' : 'items-start')}>
        <div className={cn(
          'px-4 py-3 rounded-2xl text-base leading-relaxed',
          isUser
            ? 'bg-gradient-to-br from-ton-blue to-ton-purple text-white rounded-tr-sm'
            : 'bg-ton-card border border-ton-border text-gray-200 rounded-tl-sm'
        )}>
          {message.content}
        </div>

        {/* Action badge */}
        {ActionInfo && (
          <div className={cn(
            'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium',
            'bg-ton-card border border-ton-border',
            ActionInfo.color
          )}>
            <ActionInfo.icon size={13} />
            <span>{ActionInfo.label} — scroll down to confirm</span>
          </div>
        )}

        <span className="text-xs text-ton-muted px-1">
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    </div>
  );
}
