'use client';

import { Zap, TrendingUp, BookOpen, Sparkles } from 'lucide-react';

const CAPABILITIES = [
  { icon: Zap, label: 'Swap tokens', desc: 'Best price via Omniston', color: 'text-ton-blue' },
  { icon: TrendingUp, label: 'Stake TON', desc: 'Earn yield with Tonstakers', color: 'text-ton-purple' },
  { icon: BookOpen, label: 'Learn DeFi', desc: 'Plain-English explanations', color: 'text-ton-lightblue' },
  { icon: Sparkles, label: 'Get strategy', desc: 'Personalized advice', color: 'text-green-400' },
];

interface Props {
  onQuickAction: (msg: string) => void;
}

export function Sidebar({ onQuickAction }: Props) {
  return (
    <aside className="flex flex-col gap-6">
      {/* Logo */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-ton-blue to-ton-purple flex items-center justify-center shadow-glow-blue">
            <Sparkles size={16} className="text-white" />
          </div>
          <div>
            <h1 className="font-display font-bold text-white text-lg leading-none">TonCoach</h1>
            <p className="text-[10px] text-ton-muted">AI DeFi Copilot</p>
          </div>
        </div>
        <div className="flex gap-1.5 mt-3">
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-ton-blue/15 border border-ton-blue/30 text-ton-blue">STON.fi</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-ton-purple/15 border border-ton-purple/30 text-ton-purple">Tonstakers</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-ton-border text-ton-muted">TON</span>
        </div>
      </div>

      {/* Divider */}
      <div className="h-px bg-ton-border" />

      {/* Capabilities */}
      <div>
        <p className="text-[10px] uppercase tracking-widest text-ton-muted mb-3 font-medium">What I can do</p>
        <div className="flex flex-col gap-2">
          {CAPABILITIES.map(({ icon: Icon, label, desc, color }) => (
            <div key={label} className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-ton-card transition-colors cursor-default group">
              <div className={`mt-0.5 ${color}`}>
                <Icon size={14} />
              </div>
              <div>
                <p className="text-sm text-gray-300 font-medium leading-none mb-0.5">{label}</p>
                <p className="text-[11px] text-ton-muted">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="h-px bg-ton-border" />

      {/* Quick actions */}
      <div>
        <p className="text-[10px] uppercase tracking-widest text-ton-muted mb-3 font-medium">Quick actions</p>
        <div className="flex flex-col gap-1.5">
          {[
            'Swap 1 TON to USDT',
            'Stake 5 TON for yield',
            "What's my best move with 10 TON?",
            'Explain liquid staking',
          ].map(action => (
            <button
              key={action}
              onClick={() => onQuickAction(action)}
              className="text-left text-xs text-ton-muted hover:text-white hover:bg-ton-card px-3 py-2 rounded-lg transition-all duration-150 border border-transparent hover:border-ton-border"
            >
              {action}
            </button>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="mt-auto pt-4 border-t border-ton-border">
        <p className="text-[10px] text-ton-muted text-center leading-relaxed">
          Built on{' '}
          <a href="https://ton.org" target="_blank" rel="noopener noreferrer" className="text-ton-blue hover:underline">TON</a>
          {' '}·{' '}
          <a href="https://ston.fi" target="_blank" rel="noopener noreferrer" className="text-ton-blue hover:underline">STON.fi</a>
          {' '}·{' '}
          <a href="https://tonstakers.com" target="_blank" rel="noopener noreferrer" className="text-ton-purple hover:underline">Tonstakers</a>
        </p>
      </div>
    </aside>
  );
}
