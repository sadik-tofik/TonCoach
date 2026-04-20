export type MessageRole = 'user' | 'assistant';

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: Date;
  action?: SwapAction | StakeAction | PortfolioAction;
}

export interface SwapAction {
  type: 'swap';
  fromToken: string;
  fromAddress: string;
  toToken: string;
  toAddress: string;
  amount: string;
}

export interface StakeAction {
  type: 'stake';
  amount: string;
}

export interface PortfolioAction {
  type: 'portfolio';
}

export type AIAction = SwapAction | StakeAction | PortfolioAction;

export interface AIResponse {
  message: string;
  action?: AIAction;
}

export interface TokenBalance {
  symbol: string;
  address: string;
  balance: string;
  usdValue?: string;
  logoUrl?: string;
}

export interface PortfolioData {
  totalUsd: string;
  tokens: TokenBalance[];
}
