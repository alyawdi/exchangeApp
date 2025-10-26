import { ipcMain } from 'electron';
import * as db from './database';
import {
  Customer,
  CurrencyPair,
  MarginRange,
  SettlementTerm,
  ExchangeCalculationParams,
  ExchangeCalculationResult,
} from '../renderer/src/types/trading';

export function setupIpcHandlers() {
  // ======================
  // CUSTOMER HANDLERS
  // ======================

  ipcMain.handle('customer:getAll', async () => {
    try {
      return { success: true, data: db.getAllCustomers() };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('customer:getById', async (_event, id: string) => {
    try {
      const customer = db.getCustomerById(id);
      if (!customer) {
        return { success: false, error: 'Customer not found' };
      }
      return { success: true, data: customer };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('customer:create', async (_event, customer: Omit<Customer, 'id'>) => {
    try {
      const newCustomer = db.createCustomer(customer);
      return { success: true, data: newCustomer };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('customer:update', async (_event, id: string, updates: Partial<Customer>) => {
    try {
      const updated = db.updateCustomer(id, updates);
      if (!updated) {
        return { success: false, error: 'Customer not found' };
      }
      return { success: true, data: updated };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('customer:delete', async (_event, id: string) => {
    try {
      const success = db.deleteCustomer(id);
      return { success, data: success };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  // ======================
  // CURRENCY PAIR HANDLERS
  // ======================

  ipcMain.handle('currencyPair:getAll', async () => {
    try {
      return { success: true, data: db.getAllCurrencyPairs() };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('currencyPair:getById', async (_event, id: string) => {
    try {
      const pair = db.getCurrencyPairById(id);
      if (!pair) {
        return { success: false, error: 'Currency pair not found' };
      }
      return { success: true, data: pair };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('currencyPair:getBySymbols', async (_event, baseCurrency: string, quoteCurrency: string) => {
    try {
      const pair = db.getCurrencyPairBySymbols(baseCurrency, quoteCurrency);
      if (!pair) {
        return { success: false, error: 'Currency pair not found' };
      }
      return { success: true, data: pair };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('currencyPair:create', async (_event, pair: Omit<CurrencyPair, 'id'>) => {
    try {
      const newPair = db.createCurrencyPair(pair);
      return { success: true, data: newPair };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('currencyPair:update', async (_event, id: string, updates: Partial<CurrencyPair>) => {
    try {
      const updated = db.updateCurrencyPair(id, updates);
      if (!updated) {
        return { success: false, error: 'Currency pair not found' };
      }
      return { success: true, data: updated };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('currencyPair:delete', async (_event, id: string) => {
    try {
      const success = db.deleteCurrencyPair(id);
      return { success, data: success };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('currencyPair:refreshRates', async () => {
    try {
      // Get all active currency pairs
      const pairs = db.getAllCurrencyPairs().filter(p => p.isActive);
      
      // Simulate rate refresh with small random changes
      const updated = pairs.map(pair => {
        const volatility = 0.0001; // 0.01% volatility
        const change = (Math.random() - 0.5) * volatility * 2;
        
        return db.updateCurrencyPair(pair.id, {
          buyRate: pair.buyRate * (1 + change),
          sellRate: pair.sellRate * (1 + change),
          lastUpdated: new Date(),
        });
      }).filter(p => p !== null);

      return { success: true, data: updated };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  // ======================
  // MARGIN RANGE HANDLERS
  // ======================

  ipcMain.handle('marginRange:getAll', async () => {
    try {
      return { success: true, data: db.getAllMarginRanges() };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('marginRange:getById', async (_event, id: string) => {
    try {
      const range = db.getMarginRangeById(id);
      if (!range) {
        return { success: false, error: 'Margin range not found' };
      }
      return { success: true, data: range };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('marginRange:getByLevel', async (_event, level: string) => {
    try {
      const range = db.getMarginRangeByLevel(level);
      if (!range) {
        return { success: false, error: 'Margin range not found' };
      }
      return { success: true, data: range };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('marginRange:create', async (_event, range: Omit<MarginRange, 'id'>) => {
    try {
      const newRange = db.createMarginRange(range);
      return { success: true, data: newRange };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('marginRange:update', async (_event, id: string, updates: Partial<MarginRange>) => {
    try {
      const updated = db.updateMarginRange(id, updates);
      if (!updated) {
        return { success: false, error: 'Margin range not found' };
      }
      return { success: true, data: updated };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('marginRange:delete', async (_event, id: string) => {
    try {
      const success = db.deleteMarginRange(id);
      return { success, data: success };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  // ======================
  // SETTLEMENT TERM HANDLERS
  // ======================

  ipcMain.handle('settlementTerm:getAll', async () => {
    try {
      return { success: true, data: db.getAllSettlementTerms() };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('settlementTerm:getById', async (_event, id: string) => {
    try {
      const term = db.getSettlementTermById(id);
      if (!term) {
        return { success: false, error: 'Settlement term not found' };
      }
      return { success: true, data: term };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('settlementTerm:create', async (_event, term: Omit<SettlementTerm, 'id'>) => {
    try {
      const newTerm = db.createSettlementTerm(term);
      return { success: true, data: newTerm };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('settlementTerm:update', async (_event, id: string, updates: Partial<SettlementTerm>) => {
    try {
      const updated = db.updateSettlementTerm(id, updates);
      if (!updated) {
        return { success: false, error: 'Settlement term not found' };
      }
      return { success: true, data: updated };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('settlementTerm:delete', async (_event, id: string) => {
    try {
      const success = db.deleteSettlementTerm(id);
      return { success, data: success };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  // ======================
  // EXCHANGE CALCULATION HANDLERS
  // ======================

  ipcMain.handle('exchange:calculate', async (_event, params: ExchangeCalculationParams) => {
    try {
      // Get customer
      const customer = db.getCustomerById(params.customerId);
      if (!customer) {
        return { success: false, error: 'Customer not found' };
      }

      // Get currency pair
      let pair = db.getCurrencyPairBySymbols(params.baseCurrency, params.quoteCurrency);
      let isInverse = false;
      
      if (!pair) {
        // Try inverse pair
        pair = db.getCurrencyPairBySymbols(params.quoteCurrency, params.baseCurrency);
        isInverse = true;
      }

      if (!pair) {
        return { success: false, error: 'Currency pair not found' };
      }

      // Get settlement term
      const settlementTerm = db.getSettlementTermById(params.settlementTermId);
      if (!settlementTerm) {
        return { success: false, error: 'Settlement term not found' };
      }

      // Get customer level margin
      const marginRange = db.getMarginRangeByLevel(customer.level);
      if (!marginRange) {
        return { success: false, error: 'Margin range not found for customer level' };
      }

      // Calculate base rate
      let baseRate: number;
      if (isInverse) {
        baseRate = params.side === 'buy' ? 1 / pair.sellRate : 1 / pair.buyRate;
      } else {
        baseRate = params.side === 'buy' ? pair.buyRate : pair.sellRate;
      }

      // Calculate margins
      const pairMargin = pair.spread; // in percentage
      const levelMargin = marginRange.marginPercentage / 100; // convert to decimal
      const settlementMargin = settlementTerm.marginAdjustment / 100; // convert to decimal
      const totalMargin = pairMargin + levelMargin + settlementMargin;

      // Apply margins to rate
      const finalRate = params.side === 'buy' 
        ? baseRate * (1 + totalMargin)
        : baseRate * (1 - totalMargin);

      // Calculate amounts
      const quoteAmount = params.amount * finalRate;

      const result: ExchangeCalculationResult = {
        baseAmount: params.amount,
        quoteAmount: quoteAmount,
        exchangeRate: finalRate,
        conversionPath: {
          pairs: [pair],
          steps: [{
            from: params.baseCurrency,
            to: params.quoteCurrency,
            rate: finalRate,
            pair: pair,
          }],
          finalRate: finalRate,
          totalSpread: pair.spread,
        },
        marginBreakdown: {
          pairMargin: pairMargin * 100,
          levelMargin: levelMargin * 100,
          ruleMargins: [],
          settlementMargin: settlementMargin * 100,
          totalMargin: totalMargin * 100,
        },
        breakdown: [
          `Base Rate: ${baseRate.toFixed(6)}`,
          `Pair Spread: ${(pairMargin * 100).toFixed(3)}%`,
          `Level Margin (${customer.level}): ${(levelMargin * 100).toFixed(3)}%`,
          `Settlement Margin (${settlementTerm.code}): ${(settlementMargin * 100).toFixed(3)}%`,
          `Total Margin: ${(totalMargin * 100).toFixed(3)}%`,
          `Final Rate: ${finalRate.toFixed(6)}`,
          `${params.amount.toFixed(2)} ${params.baseCurrency} = ${quoteAmount.toFixed(2)} ${params.quoteCurrency}`,
        ],
        canExecute: true,
      };

      return { success: true, data: result };
    } catch (error: any) {
      console.error('Exchange calculation error:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('exchange:execute', async (_event, params: ExchangeCalculationParams) => {
    try {
      // First calculate the exchange
      const calcResult = await ipcMain.handleOnce('exchange:calculate', async () => {
        return null;
      });

      // Use the same calculation logic
      const customer = db.getCustomerById(params.customerId);
      if (!customer) {
        return { success: false, error: 'Customer not found' };
      }

      let pair = db.getCurrencyPairBySymbols(params.baseCurrency, params.quoteCurrency);
      let isInverse = false;
      
      if (!pair) {
        pair = db.getCurrencyPairBySymbols(params.quoteCurrency, params.baseCurrency);
        isInverse = true;
      }

      if (!pair) {
        return { success: false, error: 'Currency pair not found' };
      }

      const settlementTerm = db.getSettlementTermById(params.settlementTermId);
      if (!settlementTerm) {
        return { success: false, error: 'Settlement term not found' };
      }

      const marginRange = db.getMarginRangeByLevel(customer.level);
      if (!marginRange) {
        return { success: false, error: 'Margin range not found for customer level' };
      }

      let baseRate: number;
      if (isInverse) {
        baseRate = params.side === 'buy' ? 1 / pair.sellRate : 1 / pair.buyRate;
      } else {
        baseRate = params.side === 'buy' ? pair.buyRate : pair.sellRate;
      }

      const pairMargin = pair.spread;
      const levelMargin = marginRange.marginPercentage / 100;
      const settlementMargin = settlementTerm.marginAdjustment / 100;
      const totalMargin = pairMargin + levelMargin + settlementMargin;

      const finalRate = params.side === 'buy' 
        ? baseRate * (1 + totalMargin)
        : baseRate * (1 - totalMargin);

      const quoteAmount = params.amount * finalRate;

      // Create transaction
      const transaction = db.createTransaction({
        customerId: params.customerId,
        baseCurrency: params.baseCurrency,
        quoteCurrency: params.quoteCurrency,
        side: params.side,
        baseAmount: params.amount,
        quoteAmount: quoteAmount,
        exchangeRate: finalRate,
        settlementTermId: params.settlementTermId,
        marginBreakdown: {
          pairMargin: pairMargin * 100,
          levelMargin: levelMargin * 100,
          ruleMargins: [],
          settlementMargin: settlementMargin * 100,
          totalMargin: totalMargin * 100,
        },
        timestamp: params.timestamp || new Date(),
        status: 'completed',
      });

      return { success: true, data: transaction };
    } catch (error: any) {
      console.error('Exchange execution error:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('exchange:getTransactionsByCustomer', async (_event, customerId: string) => {
    try {
      const transactions = db.getTransactionsByCustomer(customerId);
      return { success: true, data: transactions };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });
}
