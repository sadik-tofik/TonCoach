'use client';

import { useState, useEffect } from 'react';
import { useRfq, SettlementMethod, Blockchain, GaslessSettlement, useOmniston, type QuoteResponseEvent_QuoteUpdated } from '@ston-fi/omniston-sdk-react';
import { useTonAddress, useTonConnectUI } from '@tonconnect/ui-react';
import { Zap, ArrowDown, CheckCircle, XCircle, Loader2, AlertTriangle } from 'lucide-react';
import { toBaseUnits, fromBaseUnits, cn } from '@/lib/utils';
import { SwapAction } from '@/types';

interface Props {
  action: SwapAction;
  onDismiss: () => void;
}

export function SwapCard({ action, onDismiss }: Props) {
  const walletAddress = useTonAddress();
  const [tonConnect] = useTonConnectUI();
  const omniston = useOmniston();
  const [status, setStatus] = useState<'idle' | 'pending' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const { data: quote, isLoading: quoteLoading } = useRfq(
    {
      settlementMethods: [SettlementMethod.SETTLEMENT_METHOD_SWAP],
      bidAssetAddress: { blockchain: Blockchain.TON, address: action.fromAddress },
      askAssetAddress: { blockchain: Blockchain.TON, address: action.toAddress },
      amount: { bidUnits: toBaseUnits(action.amount, 9) },
      settlementParams: {
        gaslessSettlement: GaslessSettlement.GASLESS_SETTLEMENT_POSSIBLE,
        maxPriceSlippageBps: 100,
      },
    },
    {
      enabled: !!action.fromAddress && !!action.toAddress && status === 'idle',
    }
  );

  const quoteData = quote && quote.type === 'quoteUpdated' ? quote : null;
  const receiveAmount = quoteData
    ? fromBaseUnits(quoteData.quote.askUnits, 9)
    : '—';

  const handleSwap = async () => {
    if (!quoteData || !walletAddress) return;
    setStatus('pending');
    setErrorMsg('');
    try {
      const tx = await omniston.buildTransfer({
        quote: (quoteData as QuoteResponseEvent_QuoteUpdated).quote,
        sourceAddress: { blockchain: Blockchain.TON, address: walletAddress },
        destinationAddress: { blockchain: Blockchain.TON, address: walletAddress },
        gasExcessAddress: { blockchain: Blockchain.TON, address: walletAddress },
        useRecommendedSlippage: false,
      });
      const messages = tx.ton?.messages || [];
      await tonConnect.sendTransaction({
        validUntil: Math.floor(Date.now() / 1000) + 300, // 5 min in UNIX seconds
        messages: messages.map(m => ({
          address: m.targetAddress,
          amount: m.sendAmount,
          payload: m.payload,
        })),
      });
      setStatus('success');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Transaction failed';
      setErrorMsg(msg.includes('User rejected') ? 'You rejected the transaction.' : msg);
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <div className="rounded-2xl bg-ton-card border border-green-500/30 p-4 flex flex-col items-center gap-3 text-center animate-fade-in">
        <CheckCircle size={36} className="text-green-400" />
        <p className="font-semibold text-green-300">Swap Submitted!</p>
        <p className="text-xs text-ton-muted">Transaction sent to the TON network. Check your wallet for confirmation.</p>
        <button onClick={onDismiss} className="text-xs text-ton-muted hover:text-white transition-colors">Dismiss</button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-ton-card border border-ton-blue/30 overflow-hidden animate-slide-up shadow-glow-blue">
      {/* Header */}
      <div className="px-4 py-3 bg-gradient-to-r from-ton-blue/10 to-ton-purple/10 border-b border-ton-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Zap size={14} className="text-ton-blue" />
          <span className="text-sm font-semibold text-white font-display">Confirm Swap</span>
        </div>
        {status === 'idle' && (
          <button onClick={onDismiss} className="text-ton-muted hover:text-white text-xs transition-colors">Cancel</button>
        )}
      </div>

      {/* Route */}
      <div className="p-4 flex flex-col items-center gap-2">
        <div className="w-full bg-ton-darker rounded-xl p-3 flex items-center justify-between">
          <span className="text-xs text-ton-muted">You send</span>
          <div className="text-right">
            <p className="font-bold text-white">{action.amount} {action.fromToken}</p>
          </div>
        </div>
        <div className="w-7 h-7 rounded-full bg-ton-border flex items-center justify-center">
          <ArrowDown size={14} className="text-ton-muted" />
        </div>
        <div className="w-full bg-ton-darker rounded-xl p-3 flex items-center justify-between">
          <span className="text-xs text-ton-muted">You receive</span>
          <div className="text-right">
            {quoteLoading
              ? <div className="w-20 h-5 bg-ton-border rounded animate-pulse" />
              : <p className="font-bold text-ton-lightblue">≈ {receiveAmount} {action.toToken}</p>
            }
          </div>
        </div>

        {quoteData && (
          <div className="w-full text-[10px] text-ton-muted flex justify-between px-1 mt-1">
            <span>Via {quoteData.quote.resolverName}</span>
            <span>Slippage 1%</span>
          </div>
        )}
      </div>

      {/* Error */}
      {status === 'error' && (
        <div className="mx-4 mb-3 p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 flex items-start gap-2">
          <AlertTriangle size={13} className="text-red-400 mt-0.5 flex-shrink-0" />
          <p className="text-xs text-red-300">{errorMsg}</p>
        </div>
      )}

      {/* CTA */}
      <div className="px-4 pb-4">
        {!walletAddress ? (
          <p className="text-xs text-center text-ton-muted">Connect your wallet to execute</p>
        ) : (
          <button
            onClick={handleSwap}
            disabled={!quoteData || status === 'pending'}
            className={cn(
              'w-full py-3 rounded-xl font-semibold text-sm transition-all duration-200',
              quoteData && status !== 'pending'
                ? 'bg-gradient-to-r from-ton-blue to-ton-purple text-white hover:opacity-90 active:scale-[0.98] glow-pulse'
                : 'bg-ton-border text-ton-muted cursor-not-allowed'
            )}
          >
            {status === 'pending' ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 size={15} className="animate-spin" /> Confirm in wallet...
              </span>
            ) : quoteLoading ? (
              'Getting best price...'
            ) : (
              `Swap ${action.amount} ${action.fromToken} → ${action.toToken}`
            )}
          </button>
        )}
      </div>
    </div>
  );
}
