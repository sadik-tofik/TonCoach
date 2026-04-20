'use client';

import { AIAction } from '@/types';
import { SwapCard } from '@/components/swap/SwapCard';
import { StakeCard } from '@/components/swap/StakeCard';

interface Props {
  action: AIAction | null;
  onDismiss: () => void;
}

export function ActionPanel({ action, onDismiss }: Props) {
  if (!action) return null;

  return (
    <div className="w-full">
      {action.type === 'swap' && (
        <SwapCard action={action} onDismiss={onDismiss} />
      )}
      {action.type === 'stake' && (
        <StakeCard action={action} onDismiss={onDismiss} />
      )}
    </div>
  );
}
