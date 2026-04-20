'use client';

import { useState, useEffect } from 'react';
import { useTonConnectUI, useTonAddress } from '@tonconnect/ui-react';
import { Tonstakers } from 'tonstakers-sdk';
import { toNano } from '@ton/core';
import { TrendingUp, CheckCircle, Loader2, AlertTriangle, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';
import { StakeAction } from '@/types';

interface Props {
  action: StakeAction;
  onDismiss: () => void;
}

/**
 * The Tonstakers SDK only calls setupWallet() (and sets ready=true) when the
 * wallet STATUS CHANGES after the instance is created. If the wallet is already
 * connected at construction time, onStatusChange never fires and ready stays false.
 *
 * Fix: manually call the private setupWallet() with the current wallet object
 * when the SDK is not ready after construction.
 */
async function buildReadySdk(tonConnect: ReturnType<typeof useTonConnectUI>[0]): Promise<Tonstakers> {
  const ts = new Tonstakers({ connector: tonConnect });

  if (!ts.ready) {
    const wallet = tonConnect.wallet;
    if (!wallet) throw new Error('Wallet not connected.');
    // Call the private setupWallet with the current wallet — bypasses TS private
    // at runtime since JS has no hard private fields here.
    await (ts as unknown as { setupWallet: (w: typeof wallet) => Promise<void> }).setupWallet(wallet);
  }

  return ts;
}

export function StakeCard({ action, onDismiss }: Props) {
  const walletAddress = useTonAddress();
  const [tonConnect] = useTonConnectUI();
  const [status, setStatus] = useState<'idle' | 'pending' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [apy, setApy] = useState('~4.8%');

  const amount = parseFloat(action.amount);
  const isBelowMinimum = amount < 1;

  // Fetch live APY when wallet is connected
  useEffect(() => {
    if (!walletAddress) return;
    let cancelled = false;
    buildReadySdk(tonConnect)
      .then(async (ts) => {
        if (cancelled) return;
        try {
          const currentApy = await ts.getCurrentApy();
          if (currentApy && !cancelled) setApy(`~${Number(currentApy).toFixed(1)}%`);
        } catch {}
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [tonConnect, walletAddress]);

  const handleStake = async () => {
    if (!walletAddress || isBelowMinimum) return;
    setStatus('pending');
    setErrorMsg('');

    try {
      const tonstakers = await buildReadySdk(tonConnect);
      await tonstakers.stake(toNano(amount.toString()));
      setStatus('success');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('reject') || msg.includes('cancel') || msg.includes('denied') || msg.includes('Reject')) {
        setErrorMsg('Transaction cancelled in wallet.');
      } else if (msg.includes('not connected') || msg.includes('Wallet not connected')) {
        setErrorMsg('Please connect your wallet first.');
      } else {
        console.error('Stake error:', err);
        setErrorMsg(`Failed: ${msg}`);
      }
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <div className="rounded-2xl bg-ton-card border border-green-500/30 p-4 flex flex-col items-center gap-3 text-center animate-fade-in">
        <CheckCircle size={36} className="text-green-400" />
        <p className="font-semibold text-green-300 text-base">Staking Submitted! 🎉</p>
        <p className="text-sm text-ton-muted">Your TON is staked. tsTON tokens will appear in Tonkeeper shortly.</p>
        <a href="https://app.tonstakers.com/account" target="_blank" rel="noopener noreferrer"
          className="text-sm text-ton-blue flex items-center gap-1 hover:underline">
          Track on Tonstakers <ExternalLink size={11} />
        </a>
        <button onClick={onDismiss} className="text-sm text-ton-muted hover:text-white transition-colors mt-1">Dismiss</button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-ton-card border border-ton-purple/30 overflow-hidden animate-slide-up shadow-glow-purple">
      <div className="px-4 py-3 bg-gradient-to-r from-ton-purple/10 to-ton-blue/10 border-b border-ton-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TrendingUp size={15} className="text-ton-purple" />
          <span className="text-base font-semibold text-white font-display">Stake via Tonstakers</span>
        </div>
        {status === 'idle' && (
          <button onClick={onDismiss} className="text-ton-muted hover:text-white text-sm transition-colors">Cancel</button>
        )}
      </div>

      <div className="p-4 flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-ton-darker rounded-xl p-3">
            <p className="text-sm text-ton-muted mb-1">You stake</p>
            <p className={cn('font-bold text-base', isBelowMinimum ? 'text-yellow-400' : 'text-white')}>
              {action.amount} TON
            </p>
          </div>
          <div className="bg-ton-darker rounded-xl p-3">
            <p className="text-sm text-ton-muted mb-1">You receive</p>
            <p className="font-bold text-ton-purple text-base">tsTON</p>
          </div>
        </div>

        <div className="bg-gradient-to-r from-ton-purple/10 to-ton-blue/10 rounded-xl p-3 flex items-center justify-between">
          <span className="text-sm text-ton-muted">Estimated APY</span>
          <span className="font-bold text-green-400 text-base">{apy}</span>
        </div>

        <div className="text-sm text-ton-muted space-y-1 px-1">
          <p>• tsTON is liquid — use in DeFi while earning yield</p>
          <p>• Keep ~0.1 TON extra for gas fees</p>
        </div>
      </div>

      {isBelowMinimum && (
        <div className="mx-4 mb-3 p-3 rounded-xl bg-yellow-500/10 border border-yellow-500/20">
          <p className="text-sm text-yellow-300">⚠️ Minimum deposit is <strong>1 TON</strong>.</p>
        </div>
      )}

      {status === 'error' && (
        <div className="mx-4 mb-3 p-3 rounded-xl bg-red-500/10 border border-red-500/20 flex items-start gap-2">
          <AlertTriangle size={14} className="text-red-400 mt-0.5 flex-shrink-0" />
          <p className="text-sm text-red-300">{errorMsg}</p>
        </div>
      )}

      <div className="px-4 pb-4">
        <button
          onClick={handleStake}
          disabled={status === 'pending' || isBelowMinimum || !walletAddress}
          className={cn(
            'w-full py-3 rounded-xl font-semibold text-base transition-all duration-200',
            isBelowMinimum || !walletAddress
              ? 'bg-ton-border text-ton-muted cursor-not-allowed'
              : status !== 'pending'
                ? 'bg-gradient-to-r from-ton-purple to-ton-blue text-white hover:opacity-90 active:scale-[0.98]'
                : 'bg-ton-border text-ton-muted cursor-not-allowed'
          )}
        >
          {status === 'pending' ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 size={16} className="animate-spin" /> Confirm in Tonkeeper...
            </span>
          ) : isBelowMinimum ? `Minimum is 1 TON` : `Stake ${action.amount} TON`}
        </button>
      </div>
    </div>
  );
}