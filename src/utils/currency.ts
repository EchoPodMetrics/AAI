// AmorifyAI Currency Utilities - Manual Selection System
// Default: USD, Alternate: AUD, No auto-detection

const SYMBOLS: Record<string, string> = { 
  AUD: 'A$', 
  USD: '$' 
};

const RATES: Record<string, number> = {
  // Launch mode: static 1:1 for simplicity
  // Future: Replace with server-side conversion API
  AUD: 1,   // base currency
  USD: 1    // 1:1 for launch, can be adjusted later
};

export type Currency = 'AUD' | 'USD';

export function formatCents(valueInCents: number, currency: Currency = 'USD'): string {
  if (!valueInCents || valueInCents <= 0) return 'Free';
  
  const rate = RATES[currency] ?? 1;
  const converted = (valueInCents * rate) / 100;
  const symbol = SYMBOLS[currency] ?? '$';
  
  return `${symbol}${converted.toFixed(2)}`;
}

export function formatCentsWithInterval(
  valueInCents: number, 
  currency: Currency = 'USD', 
  interval: string = 'month'
): string {
  const amount = formatCents(valueInCents, currency);
  if (amount === 'Free') return amount;
  return `${amount} / ${interval}`;
}

export function formatPerRequestPrice(
  valueInCents: number, 
  currency: Currency = 'USD'
): string {
  const amount = formatCents(valueInCents, currency);
  if (amount === 'Free') return '';
  return `${amount} per request`;
}

// Currency persistence and selection
export function getUserCurrency(): Currency {
  if (typeof window === 'undefined') return 'USD';
  
  const stored = localStorage.getItem('amorify.currency');
  if (stored === 'AUD' || stored === 'USD') {
    return stored as Currency;
  }
  
  return 'USD'; // Default currency
}

export function setUserCurrency(currency: Currency): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('amorify.currency', currency);
}

export function getCurrencyInfo(currency: Currency) {
  return {
    code: currency,
    symbol: SYMBOLS[currency] ?? '$',
    name: currency === 'AUD' ? 'Australian Dollar' : 'US Dollar'
  };
}

export const AVAILABLE_CURRENCIES: Currency[] = ['AUD', 'USD'];