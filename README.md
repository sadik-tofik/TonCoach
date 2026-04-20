# TonCoach 🤖

> AI-powered DeFi copilot on TON — swap, stake, and learn in plain English.

Built for the STON.fi Vibe Coding Hackathon.

## ✨ Features

- 💬 **AI Chat Interface** — Powered by Llama 3.3 70B via Oxlo.ai
- ⚡ **Token Swaps** — Best-price routing via STON.fi Omniston SDK
- 📈 **Liquid Staking** — Stake TON via Tonstakers SDK
- 🔗 **TON Wallet** — Connect Tonkeeper or any TON wallet via TonConnect
- 🌙 **Stunning Dark UI** — TON blue/purple design system

## 🏆 Hackathon Tracks

- ✅ **STON.fi Track** — Omniston SDK integration for swaps
- ✅ **Tonstakers Track** — Tonstakers SDK for staking
- ✅ **Participation Pool** — Full working app with TON integration

## 🚀 Quick Start

### 1. Install dependencies

```bash
pnpm install
```

### 2. Set environment variables

The `.env.local` file is already configured with your Oxlo API key.

Optionally add a TonAPI key for balance features (free at https://tonapi.io).

### 3. Run development server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000)

### 4. Connect wallet

Install [Tonkeeper](https://tonkeeper.com) browser extension, then click **Connect Wallet** in the app.

## 📦 Tech Stack

| Layer | Tech |
|-------|------|
| Framework | Next.js 15 (App Router) |
| Styling | Tailwind CSS |
| AI | Oxlo.ai (Llama 3.3 70B, OpenAI-compatible) |
| Swaps | STON.fi Omniston SDK |
| Staking | Tonstakers Protocol |
| Wallet | TonConnect UI React |
| TON | @ton/core, @ton/ton |

## 🛠️ Project Structure

```
src/
├── app/
│   ├── api/chat/route.ts     # AI chat endpoint
│   ├── layout.tsx            # Providers (TonConnect + Omniston)
│   ├── page.tsx              # Main page
│   └── globals.css           # Design system
├── components/
│   ├── chat/                 # ChatMessage, ChatInput, TypingIndicator, ChatPanel
│   ├── swap/                 # SwapCard (Omniston), StakeCard (Tonstakers)
│   ├── wallet/               # WalletPanel (TonConnect)
│   └── ui/                   # Sidebar, ActionPanel
├── hooks/
│   ├── useChat.ts            # Chat state management
│   └── useSwap.ts            # Omniston swap logic
├── lib/
│   ├── oxlo.ts               # Oxlo AI client + system prompt
│   └── utils.ts              # Helpers
└── types/
    └── index.ts              # TypeScript types
```

## 🌐 Deploy to Vercel

```bash
pnpm build
vercel --prod
```

Set `OXLO_API_KEY` in Vercel environment variables.

Don't forget to update `public/tonconnect-manifest.json` with your real deployed URL!

## 📹 Demo Flow (for video)

1. Open app → show beautiful dark UI
2. Type: *"What can you do?"*
3. Type: *"I have 10 TON, what's my best move?"*
4. Type: *"Swap 1 TON to USDT"* → AI responds with swap card
5. Connect Tonkeeper wallet → execute the swap
6. Type: *"Now stake 2 TON for yield"* → Tonstakers card appears
7. Show both track integrations

## ⚠️ Notes

- Uses TON **mainnet** — use small amounts for testing
- The `tonconnect-manifest.json` URL must match your deployed domain
- Oxlo API key resets monthly — regenerate if expired
