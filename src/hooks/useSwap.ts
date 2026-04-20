'use client';

import { useState, useCallback } from 'react';
import {
  useRfq,
  SettlementMethod,
  Blockchain,
  GaslessSettlement,
  useOmniston,
  type QuoteResponseEvent_QuoteUpdated,
} from '@ston-fi/omniston-sdk-react';
import { useTonAddress, useTonConnectUI } from '@tonconnect/ui-react';
import { toBaseUnits } from '@/lib/utils';

interface SwapParams {
  fromAddress: string;
  toAddress: string;
  amount: string;
  fromDecimals?: number;
}

export function useSwap(params: SwapParams | null) {
  const walletAddress = useTonAddress();
  const [tonConnect] = useTonConnectUI();
  const omniston = useOmniston();
  const [isSwapping, setIsSwapping] = useState(false);
  const [swapStatus, setSwapStatus] = useState<'idle' | 'pending' | 'success' | 'error'>('idle');
  const [swapError, setSwapError] = useState<string | null>(null);

  const { data: quote, isLoading: quoteLoading } = useRfq(
    {
      settlementMethods: [SettlementMethod.SETTLEMENT_METHOD_SWAP],
      bidAssetAddress: params?.fromAddress
        ? { blockchain: Blockchain.TON, address: params.fromAddress }
        : undefined,
      askAssetAddress: params?.toAddress
        ? { blockchain: Blockchain.TON, address: params.toAddress }
        : undefined,
      amount: {
        bidUnits: params ? toBaseUnits(params.amount, params.fromDecimals ?? 9) : '0',
      },
      settlementParams: {
        gaslessSettlement: GaslessSettlement.GASLESS_SETTLEMENT_POSSIBLE,
        maxPriceSlippageBps: 100,
      },
    },
    {
      enabled:
        !!params?.fromAddress &&
        !!params?.toAddress &&
        !!params?.amount &&
        params.amount !== '0' &&
        !isSwapping,
    }
  );

  const executeSwap = useCallback(async () => {
    if (!quote || quote.type !== 'quoteUpdated' || !walletAddress) return;

    setIsSwapping(true);
    setSwapStatus('pending');
    setSwapError(null);

    try {
      const tx = await omniston.buildTransfer({
        quote: (quote as QuoteResponseEvent_QuoteUpdated).quote,
        sourceAddress: { blockchain: Blockchain.TON, address: walletAddress },
        destinationAddress: { blockchain: Blockchain.TON, address: walletAddress },
        gasExcessAddress: { blockchain: Blockchain.TON, address: walletAddress },
        useRecommendedSlippage: false,
      });

      const messages = tx.ton?.messages || [];

      await tonConnect.sendTransaction({
        validUntil: Date.now() + 1_000_000,
        messages: messages.map(m => ({
          address: m.targetAddress,
          amount: m.sendAmount,
          payload: m.payload,
        })),
      });

      setSwapStatus('success');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Transaction failed';
      setSwapError(msg);
      setSwapStatus('error');
    } finally {
      setIsSwapping(false);
    }
  }, [quote, walletAddress, omniston, tonConnect]);

  return { quote, quoteLoading, executeSwap, isSwapping, swapStatus, swapError };
}
