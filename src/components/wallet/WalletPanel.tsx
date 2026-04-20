'use client';

import { TonConnectButton, useTonAddress } from '@tonconnect/ui-react';
import { shortAddress } from '@/lib/utils';
import { Wallet, Copy, Check } from 'lucide-react';
import { useState } from 'react';

export function WalletPanel() {
  const address = useTonAddress();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!address) return;
    navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        {address ? (
          <>
            <div className="w-2.5 h-2.5 rounded-full bg-green-400 animate-pulse-slow" />
            <span className="text-sm text-ton-muted font-mono">{shortAddress(address)}</span>
            <button onClick={handleCopy} className="text-ton-muted hover:text-ton-lightblue transition-colors ml-1">
              {copied ? <Check size={13} className="text-green-400" /> : <Copy size={13} />}
            </button>
          </>
        ) : (
          <>
            <Wallet size={15} className="text-ton-muted" />
            <span className="text-sm text-ton-muted">No wallet connected</span>
          </>
        )}
      </div>
      <TonConnectButton />
    </div>
  );
}
