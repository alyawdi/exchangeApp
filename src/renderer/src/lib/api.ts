import {
  Customer,
  CurrencyPair,
  MarginRange,
  SettlementTerm,
  ExchangeCalculationParams,
  ExchangeCalculationResult,
  ExchangeTransaction,
} from '@/types/trading';

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// Customer API
export const customerApi = {
  async getAll(): Promise<Customer[]> {
    const result = await window.electron.customer.getAll() as ApiResponse<Customer[]>;
    if (!result.success) throw new Error(result.error);
    return result.data || [];
  },

  async getById(id: string): Promise<Customer> {
    const result = await window.electron.customer.getById(id) as ApiResponse<Customer>;
    if (!result.success) throw new Error(result.error);
    if (!result.data) throw new Error('Customer not found');
    return result.data;
  },

  async create(customer: Omit<Customer, 'id'>): Promise<Customer> {
    const result = await window.electron.customer.create(customer) as ApiResponse<Customer>;
    if (!result.success) throw new Error(result.error);
    if (!result.data) throw new Error('Failed to create customer');
    return result.data;
  },

  async update(id: string, updates: Partial<Customer>): Promise<Customer> {
    const result = await window.electron.customer.update(id, updates) as ApiResponse<Customer>;
    if (!result.success) throw new Error(result.error);
    if (!result.data) throw new Error('Failed to update customer');
    return result.data;
  },

  async delete(id: string): Promise<boolean> {
    const result = await window.electron.customer.delete(id) as ApiResponse<boolean>;
    if (!result.success) throw new Error(result.error);
    return result.data || false;
  },
};

// Currency Pair API
export const currencyPairApi = {
  async getAll(): Promise<CurrencyPair[]> {
    const result = await window.electron.currencyPair.getAll() as ApiResponse<CurrencyPair[]>;
    if (!result.success) throw new Error(result.error);
    return result.data || [];
  },

  async getById(id: string): Promise<CurrencyPair> {
    const result = await window.electron.currencyPair.getById(id) as ApiResponse<CurrencyPair>;
    if (!result.success) throw new Error(result.error);
    if (!result.data) throw new Error('Currency pair not found');
    return result.data;
  },

  async getBySymbols(baseCurrency: string, quoteCurrency: string): Promise<CurrencyPair> {
    const result = await window.electron.currencyPair.getBySymbols(
      baseCurrency,
      quoteCurrency
    ) as ApiResponse<CurrencyPair>;
    if (!result.success) throw new Error(result.error);
    if (!result.data) throw new Error('Currency pair not found');
    return result.data;
  },

  async create(pair: Omit<CurrencyPair, 'id'>): Promise<CurrencyPair> {
    const result = await window.electron.currencyPair.create(pair) as ApiResponse<CurrencyPair>;
    if (!result.success) throw new Error(result.error);
    if (!result.data) throw new Error('Failed to create currency pair');
    return result.data;
  },

  async update(id: string, updates: Partial<CurrencyPair>): Promise<CurrencyPair> {
    const result = await window.electron.currencyPair.update(id, updates) as ApiResponse<CurrencyPair>;
    if (!result.success) throw new Error(result.error);
    if (!result.data) throw new Error('Failed to update currency pair');
    return result.data;
  },

  async delete(id: string): Promise<boolean> {
    const result = await window.electron.currencyPair.delete(id) as ApiResponse<boolean>;
    if (!result.success) throw new Error(result.error);
    return result.data || false;
  },

  async refreshRates(): Promise<CurrencyPair[]> {
    const result = await window.electron.currencyPair.refreshRates() as ApiResponse<CurrencyPair[]>;
    if (!result.success) throw new Error(result.error);
    return result.data || [];
  },
};

// Margin Range API
export const marginRangeApi = {
  async getAll(): Promise<MarginRange[]> {
    const result = await window.electron.marginRange.getAll() as ApiResponse<MarginRange[]>;
    if (!result.success) throw new Error(result.error);
    return result.data || [];
  },

  async getById(id: string): Promise<MarginRange> {
    const result = await window.electron.marginRange.getById(id) as ApiResponse<MarginRange>;
    if (!result.success) throw new Error(result.error);
    if (!result.data) throw new Error('Margin range not found');
    return result.data;
  },

  async getByLevel(level: string): Promise<MarginRange> {
    const result = await window.electron.marginRange.getByLevel(level) as ApiResponse<MarginRange>;
    if (!result.success) throw new Error(result.error);
    if (!result.data) throw new Error('Margin range not found');
    return result.data;
  },

  async create(range: Omit<MarginRange, 'id'>): Promise<MarginRange> {
    const result = await window.electron.marginRange.create(range) as ApiResponse<MarginRange>;
    if (!result.success) throw new Error(result.error);
    if (!result.data) throw new Error('Failed to create margin range');
    return result.data;
  },

  async update(id: string, updates: Partial<MarginRange>): Promise<MarginRange> {
    const result = await window.electron.marginRange.update(id, updates) as ApiResponse<MarginRange>;
    if (!result.success) throw new Error(result.error);
    if (!result.data) throw new Error('Failed to update margin range');
    return result.data;
  },

  async delete(id: string): Promise<boolean> {
    const result = await window.electron.marginRange.delete(id) as ApiResponse<boolean>;
    if (!result.success) throw new Error(result.error);
    return result.data || false;
  },
};

// Settlement Term API
export const settlementTermApi = {
  async getAll(): Promise<SettlementTerm[]> {
    const result = await window.electron.settlementTerm.getAll() as ApiResponse<SettlementTerm[]>;
    if (!result.success) throw new Error(result.error);
    return result.data || [];
  },

  async getById(id: string): Promise<SettlementTerm> {
    const result = await window.electron.settlementTerm.getById(id) as ApiResponse<SettlementTerm>;
    if (!result.success) throw new Error(result.error);
    if (!result.data) throw new Error('Settlement term not found');
    return result.data;
  },

  async create(term: Omit<SettlementTerm, 'id'>): Promise<SettlementTerm> {
    const result = await window.electron.settlementTerm.create(term) as ApiResponse<SettlementTerm>;
    if (!result.success) throw new Error(result.error);
    if (!result.data) throw new Error('Failed to create settlement term');
    return result.data;
  },

  async update(id: string, updates: Partial<SettlementTerm>): Promise<SettlementTerm> {
    const result = await window.electron.settlementTerm.update(id, updates) as ApiResponse<SettlementTerm>;
    if (!result.success) throw new Error(result.error);
    if (!result.data) throw new Error('Failed to update settlement term');
    return result.data;
  },

  async delete(id: string): Promise<boolean> {
    const result = await window.electron.settlementTerm.delete(id) as ApiResponse<boolean>;
    if (!result.success) throw new Error(result.error);
    return result.data || false;
  },
};

// Exchange API
export const exchangeApi = {
  async calculate(params: ExchangeCalculationParams): Promise<ExchangeCalculationResult> {
    const result = await window.electron.exchange.calculate(params) as ApiResponse<ExchangeCalculationResult>;
    if (!result.success) throw new Error(result.error);
    if (!result.data) throw new Error('Failed to calculate exchange');
    return result.data;
  },

  async execute(params: ExchangeCalculationParams): Promise<ExchangeTransaction> {
    const result = await window.electron.exchange.execute(params) as ApiResponse<ExchangeTransaction>;
    if (!result.success) throw new Error(result.error);
    if (!result.data) throw new Error('Failed to execute exchange');
    return result.data;
  },

  async getTransactionsByCustomer(customerId: string): Promise<ExchangeTransaction[]> {
    const result = await window.electron.exchange.getTransactionsByCustomer(
      customerId
    ) as ApiResponse<ExchangeTransaction[]>;
    if (!result.success) throw new Error(result.error);
    return result.data || [];
  },
};
