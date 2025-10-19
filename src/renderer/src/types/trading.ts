// Beta Exchange - Core Trading System Types

export type CustomerLevel =
  | 'Bronze'
  | 'Silver'
  | 'Gold'
  | 'Platinum'
  | 'Diamond';

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone?: string;
  level: CustomerLevel;
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
}

export interface CurrencyPair {
  id: string;
  baseCurrency: string;
  quoteCurrency: string;
  buyRate: number;
  sellRate: number;
  spread: number;
  lastUpdated: Date;
  provider: string;
  isActive: boolean;
}

export interface MarginRange {
  id: string;
  level: CustomerLevel;
  minAmount: number;
  maxAmount: number;
  marginPercentage: number;
  createdAt: Date;
  isActive: boolean;
}

export interface PricingRule {
  id: string;
  name: string;
  scope: 'global' | 'pair-specific';
  currencyPair?: string;
  side: 'buy' | 'sell' | 'both';
  adjustmentType: 'percentage' | 'fixed';
  adjustmentValue: number;
  priority: number;
  validFrom: Date;
  validTo?: Date;
  isActive: boolean;
}

export interface SettlementTerm {
  id: string;
  code: string; // D0, D1, D2, D3, W1, W2, M1, CUSTOM
  name: string;
  description: string;
  daysCount: number;
  marginAdjustment: number; // percentage or fixed
  adjustmentType: 'percentage' | 'fixed';
  isActive: boolean;
}

export interface ExchangeTransaction {
  id: string;
  customerId: string;
  baseCurrency: string;
  quoteCurrency: string;
  side: 'buy' | 'sell';
  baseAmount: number;
  quoteAmount: number;
  exchangeRate: number;
  settlementTermId: string;
  marginBreakdown: {
    pairMargin: number;
    levelMargin: number;
    ruleMargins: number[];
    settlementMargin: number;
    totalMargin: number;
  };
  conversionPath?: string[]; // For multi-step conversions
  timestamp: Date;
  status: 'pending' | 'completed' | 'cancelled';
  notes?: string;
}

export interface ConversionPath {
  pairs: CurrencyPair[];
  steps: Array<{
    from: string;
    to: string;
    rate: number;
    pair: CurrencyPair;
  }>;
  finalRate: number;
  totalSpread: number;
}

export interface ExchangeCalculationParams {
  customerId: string;
  baseCurrency: string;
  quoteCurrency: string;
  amount: number;
  side: 'buy' | 'sell';
  settlementTermId: string;
  timestamp?: Date;
}

export interface ExchangeCalculationResult {
  baseAmount: number;
  quoteAmount: number;
  exchangeRate: number;
  conversionPath: ConversionPath;
  marginBreakdown: {
    pairMargin: number;
    levelMargin: number;
    ruleMargins: Array<{ ruleId: string; name: string; adjustment: number }>;
    settlementMargin: number;
    totalMargin: number;
  };
  breakdown: string[];
  canExecute: boolean;
  warnings?: string[];
}
