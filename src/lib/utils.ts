import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function toBaseUnits(amount: string, decimals: number = 9): string {
  const parsed = parseFloat(amount);
  if (isNaN(parsed)) return '0';
  return Math.floor(parsed * 10 ** decimals).toString();
}

export function fromBaseUnits(baseUnits: string, decimals: number = 9): string {
  const parsed = parseInt(baseUnits);
  if (isNaN(parsed)) return '0';
  return (parsed / 10 ** decimals).toFixed(4);
}

export function formatUSD(value: string | number): string {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (isNaN(num)) return '$0.00';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(num);
}

export function shortAddress(address: string): string {
  if (!address || address.length < 10) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}
