'use client';

import { useRef, useEffect, useState } from 'react';
import { TonConnectUIProvider } from '@tonconnect/ui-react';
import { Omniston, OmnistonProvider } from '@ston-fi/omniston-sdk-react';

// Use a publicly hosted manifest URL that is guaranteed to be reachable
// from the Tonkeeper extension (which validates the manifest server-side).
// For local dev we use the same demo gist URL that STON.fi docs use.
// Before deploying to production, replace with your own hosted manifest.
const MANIFEST_URL =
  'https://gist.githubusercontent.com/mrruby/243180339f492a052aefc7a666cb14ee/raw/tonconnect-manifest.json';

export function Providers({ children }: { children: React.ReactNode }) {
  const omnistonRef = useRef<Omniston | null>(null);
  const [mounted, setMounted] = useState(false);

  if (!omnistonRef.current) {
    omnistonRef.current = new Omniston({ apiUrl: 'wss://omni-ws.ston.fi' });
  }

  useEffect(() => {
    setMounted(true);

    // Silence TonConnect analytics noise from dev error overlay
    const orig = console.error.bind(console);
    console.error = (...args: unknown[]) => {
      const s = String(args[0] ?? '');
      if (
        s.includes('TON_CONNECT') ||
        s.includes('TonConnectError') ||
        s.includes('analytics')
      ) return;
      orig(...args);
    };
    return () => {
      console.error = orig;
    };
  }, []);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-[#060710] flex items-center justify-center">
        <div className="flex gap-2">
          <span className="w-2 h-2 rounded-full bg-[#0180FF] animate-bounce [animation-delay:0ms]" />
          <span className="w-2 h-2 rounded-full bg-[#0180FF] animate-bounce [animation-delay:150ms]" />
          <span className="w-2 h-2 rounded-full bg-[#0180FF] animate-bounce [animation-delay:300ms]" />
        </div>
      </div>
    );
  }

  return (
    <TonConnectUIProvider manifestUrl={MANIFEST_URL}>
      <OmnistonProvider omniston={omnistonRef.current!}>
        {children}
      </OmnistonProvider>
    </TonConnectUIProvider>
  );
}
