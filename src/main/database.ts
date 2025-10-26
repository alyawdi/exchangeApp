import Database from 'better-sqlite3';
import path from 'path';
import { app } from 'electron';
import {
  Customer,
  CurrencyPair,
  MarginRange,
  SettlementTerm,
  ExchangeTransaction,
} from '../renderer/src/types/trading';

let db: Database.Database | null = null;

export function initDatabase() {
  const userDataPath = app.getPath('userData');
  const dbPath = path.join(userDataPath, 'exchange.db');

  db = new Database(dbPath);
  db.pragma('journal_mode = WAL');

  // Create tables
  createTables();

  // Insert default data if tables are empty
  seedDefaultData();

  return db;
}

function createTables() {
  if (!db) return;

  // Customers table
  db.exec(`
    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT,
      level TEXT NOT NULL CHECK(level IN ('Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond')),
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1
    )
  `);

  // Currency Pairs table
  db.exec(`
    CREATE TABLE IF NOT EXISTS currency_pairs (
      id TEXT PRIMARY KEY,
      base_currency TEXT NOT NULL,
      quote_currency TEXT NOT NULL,
      buy_rate REAL NOT NULL,
      sell_rate REAL NOT NULL,
      spread REAL NOT NULL,
      last_updated INTEGER NOT NULL,
      provider TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      UNIQUE(base_currency, quote_currency)
    )
  `);

  // Margin Ranges table
  db.exec(`
    CREATE TABLE IF NOT EXISTS margin_ranges (
      id TEXT PRIMARY KEY,
      level TEXT NOT NULL CHECK(level IN ('Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond')),
      min_amount REAL NOT NULL,
      max_amount REAL NOT NULL,
      margin_percentage REAL NOT NULL,
      created_at INTEGER NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      UNIQUE(level)
    )
  `);

  // Settlement Terms table
  db.exec(`
    CREATE TABLE IF NOT EXISTS settlement_terms (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      description TEXT,
      days_count INTEGER NOT NULL,
      margin_adjustment REAL NOT NULL,
      adjustment_type TEXT NOT NULL CHECK(adjustment_type IN ('percentage', 'fixed')),
      is_active INTEGER NOT NULL DEFAULT 1
    )
  `);

  // Exchange Transactions table
  db.exec(`
    CREATE TABLE IF NOT EXISTS exchange_transactions (
      id TEXT PRIMARY KEY,
      customer_id TEXT NOT NULL,
      base_currency TEXT NOT NULL,
      quote_currency TEXT NOT NULL,
      side TEXT NOT NULL CHECK(side IN ('buy', 'sell')),
      base_amount REAL NOT NULL,
      quote_amount REAL NOT NULL,
      exchange_rate REAL NOT NULL,
      settlement_term_id TEXT NOT NULL,
      pair_margin REAL NOT NULL,
      level_margin REAL NOT NULL,
      settlement_margin REAL NOT NULL,
      total_margin REAL NOT NULL,
      conversion_path TEXT,
      timestamp INTEGER NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('pending', 'completed', 'cancelled')),
      notes TEXT,
      FOREIGN KEY (customer_id) REFERENCES customers(id),
      FOREIGN KEY (settlement_term_id) REFERENCES settlement_terms(id)
    )
  `);

  // Create indexes
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_customers_level ON customers(level);
    CREATE INDEX IF NOT EXISTS idx_customers_is_active ON customers(is_active);
    CREATE INDEX IF NOT EXISTS idx_currency_pairs_active ON currency_pairs(is_active);
    CREATE INDEX IF NOT EXISTS idx_transactions_customer ON exchange_transactions(customer_id);
    CREATE INDEX IF NOT EXISTS idx_transactions_timestamp ON exchange_transactions(timestamp);
    CREATE INDEX IF NOT EXISTS idx_transactions_status ON exchange_transactions(status);
  `);
}

function seedDefaultData() {
  if (!db) return;

  // Check if data already exists
  const customerCount = db.prepare('SELECT COUNT(*) as count FROM customers').get() as { count: number };
  if (customerCount.count > 0) return;

  // Insert default customers
  const insertCustomer = db.prepare(`
    INSERT INTO customers (id, name, email, phone, level, created_at, updated_at, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const now = Date.now();
  insertCustomer.run('1', 'ACME Corporation', 'treasury@acme.com', '+1-555-0123', 'Gold', now, now, 1);
  insertCustomer.run('2', 'Tech Solutions Ltd', 'finance@techsolutions.com', '+44-20-1234-5678', 'Platinum', now, now, 1);
  insertCustomer.run('3', 'Global Imports Inc', 'payments@globalimports.com', null, 'Silver', now, now, 1);

  // Insert default currency pairs
  const insertPair = db.prepare(`
    INSERT INTO currency_pairs (id, base_currency, quote_currency, buy_rate, sell_rate, spread, last_updated, provider, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertPair.run('1', 'EUR', 'USD', 1.0865, 1.0835, 0.003, now, 'Reuters', 1);
  insertPair.run('2', 'GBP', 'USD', 1.2654, 1.2619, 0.0035, now, 'Bloomberg', 1);
  insertPair.run('3', 'USD', 'JPY', 149.85, 149.45, 0.4, now, 'XE', 1);
  insertPair.run('4', 'USD', 'CHF', 0.8823, 0.8798, 0.0025, now, 'Reuters', 1);
  insertPair.run('5', 'USD', 'CAD', 1.3645, 1.3615, 0.003, now, 'Bloomberg', 1);
  insertPair.run('6', 'AUD', 'USD', 0.6512, 0.6489, 0.0023, now, 'XE', 1);

  // Insert default margin ranges
  const insertMargin = db.prepare(`
    INSERT INTO margin_ranges (id, level, min_amount, max_amount, margin_percentage, created_at, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  insertMargin.run('1', 'Bronze', 0, 10000, 0.5, now, 1);
  insertMargin.run('2', 'Silver', 0, 50000, 0.4, now, 1);
  insertMargin.run('3', 'Gold', 0, 100000, 0.3, now, 1);
  insertMargin.run('4', 'Platinum', 0, 500000, 0.2, now, 1);
  insertMargin.run('5', 'Diamond', 0, 1000000, 0.15, now, 1);

  // Insert default settlement terms
  const insertSettlement = db.prepare(`
    INSERT INTO settlement_terms (id, code, name, description, days_count, margin_adjustment, adjustment_type, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertSettlement.run('1', 'D0', 'Same Day', 'Settlement on the same trading day', 0, 0, 'percentage', 1);
  insertSettlement.run('2', 'D1', 'Next Day', 'Settlement on the next business day', 1, 0.1, 'percentage', 1);
  insertSettlement.run('3', 'D2', 'Two Days', 'Settlement in two business days', 2, 0.15, 'percentage', 1);
  insertSettlement.run('4', 'W1', 'One Week', 'Settlement in one week', 7, 0.25, 'percentage', 1);
  insertSettlement.run('5', 'W2', 'Two Weeks', 'Settlement in two weeks', 14, 0.35, 'percentage', 1);
  insertSettlement.run('6', 'M1', 'One Month', 'Settlement in one month', 30, 0.5, 'percentage', 1);
}

// Helper functions to convert between DB rows and app types
function rowToCustomer(row: any): Customer {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    level: row.level,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
    isActive: Boolean(row.is_active),
  };
}

function rowToCurrencyPair(row: any): CurrencyPair {
  return {
    id: row.id,
    baseCurrency: row.base_currency,
    quoteCurrency: row.quote_currency,
    buyRate: row.buy_rate,
    sellRate: row.sell_rate,
    spread: row.spread,
    lastUpdated: new Date(row.last_updated),
    provider: row.provider,
    isActive: Boolean(row.is_active),
  };
}

function rowToMarginRange(row: any): MarginRange {
  return {
    id: row.id,
    level: row.level,
    minAmount: row.min_amount,
    maxAmount: row.max_amount,
    marginPercentage: row.margin_percentage,
    createdAt: new Date(row.created_at),
    isActive: Boolean(row.is_active),
  };
}

function rowToSettlementTerm(row: any): SettlementTerm {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    description: row.description,
    daysCount: row.days_count,
    marginAdjustment: row.margin_adjustment,
    adjustmentType: row.adjustment_type,
    isActive: Boolean(row.is_active),
  };
}

// Customer CRUD operations
export function getAllCustomers(): Customer[] {
  if (!db) return [];
  const rows = db.prepare('SELECT * FROM customers ORDER BY name').all();
  return rows.map(rowToCustomer);
}

export function getCustomerById(id: string): Customer | null {
  if (!db) return null;
  const row = db.prepare('SELECT * FROM customers WHERE id = ?').get(id);
  return row ? rowToCustomer(row) : null;
}

export function createCustomer(customer: Omit<Customer, 'id'>): Customer {
  if (!db) throw new Error('Database not initialized');
  
  const id = Date.now().toString();
  const stmt = db.prepare(`
    INSERT INTO customers (id, name, email, phone, level, created_at, updated_at, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    id,
    customer.name,
    customer.email,
    customer.phone || null,
    customer.level,
    customer.createdAt.getTime(),
    customer.updatedAt.getTime(),
    customer.isActive ? 1 : 0
  );

  return { ...customer, id };
}

export function updateCustomer(id: string, customer: Partial<Customer>): Customer | null {
  if (!db) return null;

  const updates: string[] = [];
  const values: any[] = [];

  if (customer.name !== undefined) {
    updates.push('name = ?');
    values.push(customer.name);
  }
  if (customer.email !== undefined) {
    updates.push('email = ?');
    values.push(customer.email);
  }
  if (customer.phone !== undefined) {
    updates.push('phone = ?');
    values.push(customer.phone);
  }
  if (customer.level !== undefined) {
    updates.push('level = ?');
    values.push(customer.level);
  }
  if (customer.isActive !== undefined) {
    updates.push('is_active = ?');
    values.push(customer.isActive ? 1 : 0);
  }

  updates.push('updated_at = ?');
  values.push(Date.now());
  values.push(id);

  const stmt = db.prepare(`UPDATE customers SET ${updates.join(', ')} WHERE id = ?`);
  stmt.run(...values);

  return getCustomerById(id);
}

export function deleteCustomer(id: string): boolean {
  if (!db) return false;
  const stmt = db.prepare('DELETE FROM customers WHERE id = ?');
  const result = stmt.run(id);
  return result.changes > 0;
}

// Currency Pair CRUD operations
export function getAllCurrencyPairs(): CurrencyPair[] {
  if (!db) return [];
  const rows = db.prepare('SELECT * FROM currency_pairs ORDER BY base_currency, quote_currency').all();
  return rows.map(rowToCurrencyPair);
}

export function getCurrencyPairById(id: string): CurrencyPair | null {
  if (!db) return null;
  const row = db.prepare('SELECT * FROM currency_pairs WHERE id = ?').get(id);
  return row ? rowToCurrencyPair(row) : null;
}

export function getCurrencyPairBySymbols(baseCurrency: string, quoteCurrency: string): CurrencyPair | null {
  if (!db) return null;
  const row = db.prepare('SELECT * FROM currency_pairs WHERE base_currency = ? AND quote_currency = ?')
    .get(baseCurrency, quoteCurrency);
  return row ? rowToCurrencyPair(row) : null;
}

export function createCurrencyPair(pair: Omit<CurrencyPair, 'id'>): CurrencyPair {
  if (!db) throw new Error('Database not initialized');
  
  const id = Date.now().toString();
  const stmt = db.prepare(`
    INSERT INTO currency_pairs (id, base_currency, quote_currency, buy_rate, sell_rate, spread, last_updated, provider, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    id,
    pair.baseCurrency,
    pair.quoteCurrency,
    pair.buyRate,
    pair.sellRate,
    pair.spread,
    pair.lastUpdated.getTime(),
    pair.provider,
    pair.isActive ? 1 : 0
  );

  return { ...pair, id };
}

export function updateCurrencyPair(id: string, pair: Partial<CurrencyPair>): CurrencyPair | null {
  if (!db) return null;

  const updates: string[] = [];
  const values: any[] = [];

  if (pair.baseCurrency !== undefined) {
    updates.push('base_currency = ?');
    values.push(pair.baseCurrency);
  }
  if (pair.quoteCurrency !== undefined) {
    updates.push('quote_currency = ?');
    values.push(pair.quoteCurrency);
  }
  if (pair.buyRate !== undefined) {
    updates.push('buy_rate = ?');
    values.push(pair.buyRate);
  }
  if (pair.sellRate !== undefined) {
    updates.push('sell_rate = ?');
    values.push(pair.sellRate);
  }
  if (pair.spread !== undefined) {
    updates.push('spread = ?');
    values.push(pair.spread);
  }
  if (pair.provider !== undefined) {
    updates.push('provider = ?');
    values.push(pair.provider);
  }
  if (pair.isActive !== undefined) {
    updates.push('is_active = ?');
    values.push(pair.isActive ? 1 : 0);
  }

  updates.push('last_updated = ?');
  values.push(Date.now());
  values.push(id);

  const stmt = db.prepare(`UPDATE currency_pairs SET ${updates.join(', ')} WHERE id = ?`);
  stmt.run(...values);

  return getCurrencyPairById(id);
}

export function deleteCurrencyPair(id: string): boolean {
  if (!db) return false;
  const stmt = db.prepare('DELETE FROM currency_pairs WHERE id = ?');
  const result = stmt.run(id);
  return result.changes > 0;
}

// Margin Range CRUD operations
export function getAllMarginRanges(): MarginRange[] {
  if (!db) return [];
  const rows = db.prepare('SELECT * FROM margin_ranges ORDER BY margin_percentage DESC').all();
  return rows.map(rowToMarginRange);
}

export function getMarginRangeById(id: string): MarginRange | null {
  if (!db) return null;
  const row = db.prepare('SELECT * FROM margin_ranges WHERE id = ?').get(id);
  return row ? rowToMarginRange(row) : null;
}

export function getMarginRangeByLevel(level: string): MarginRange | null {
  if (!db) return null;
  const row = db.prepare('SELECT * FROM margin_ranges WHERE level = ?').get(level);
  return row ? rowToMarginRange(row) : null;
}

export function createMarginRange(range: Omit<MarginRange, 'id'>): MarginRange {
  if (!db) throw new Error('Database not initialized');
  
  const id = Date.now().toString();
  const stmt = db.prepare(`
    INSERT INTO margin_ranges (id, level, min_amount, max_amount, margin_percentage, created_at, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    id,
    range.level,
    range.minAmount,
    range.maxAmount,
    range.marginPercentage,
    range.createdAt.getTime(),
    range.isActive ? 1 : 0
  );

  return { ...range, id };
}

export function updateMarginRange(id: string, range: Partial<MarginRange>): MarginRange | null {
  if (!db) return null;

  const updates: string[] = [];
  const values: any[] = [];

  if (range.level !== undefined) {
    updates.push('level = ?');
    values.push(range.level);
  }
  if (range.minAmount !== undefined) {
    updates.push('min_amount = ?');
    values.push(range.minAmount);
  }
  if (range.maxAmount !== undefined) {
    updates.push('max_amount = ?');
    values.push(range.maxAmount);
  }
  if (range.marginPercentage !== undefined) {
    updates.push('margin_percentage = ?');
    values.push(range.marginPercentage);
  }
  if (range.isActive !== undefined) {
    updates.push('is_active = ?');
    values.push(range.isActive ? 1 : 0);
  }

  values.push(id);

  const stmt = db.prepare(`UPDATE margin_ranges SET ${updates.join(', ')} WHERE id = ?`);
  stmt.run(...values);

  return getMarginRangeById(id);
}

export function deleteMarginRange(id: string): boolean {
  if (!db) return false;
  const stmt = db.prepare('DELETE FROM margin_ranges WHERE id = ?');
  const result = stmt.run(id);
  return result.changes > 0;
}

// Settlement Term CRUD operations
export function getAllSettlementTerms(): SettlementTerm[] {
  if (!db) return [];
  const rows = db.prepare('SELECT * FROM settlement_terms ORDER BY days_count').all();
  return rows.map(rowToSettlementTerm);
}

export function getSettlementTermById(id: string): SettlementTerm | null {
  if (!db) return null;
  const row = db.prepare('SELECT * FROM settlement_terms WHERE id = ?').get(id);
  return row ? rowToSettlementTerm(row) : null;
}

export function createSettlementTerm(term: Omit<SettlementTerm, 'id'>): SettlementTerm {
  if (!db) throw new Error('Database not initialized');
  
  const id = Date.now().toString();
  const stmt = db.prepare(`
    INSERT INTO settlement_terms (id, code, name, description, days_count, margin_adjustment, adjustment_type, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    id,
    term.code,
    term.name,
    term.description,
    term.daysCount,
    term.marginAdjustment,
    term.adjustmentType,
    term.isActive ? 1 : 0
  );

  return { ...term, id };
}

export function updateSettlementTerm(id: string, term: Partial<SettlementTerm>): SettlementTerm | null {
  if (!db) return null;

  const updates: string[] = [];
  const values: any[] = [];

  if (term.code !== undefined) {
    updates.push('code = ?');
    values.push(term.code);
  }
  if (term.name !== undefined) {
    updates.push('name = ?');
    values.push(term.name);
  }
  if (term.description !== undefined) {
    updates.push('description = ?');
    values.push(term.description);
  }
  if (term.daysCount !== undefined) {
    updates.push('days_count = ?');
    values.push(term.daysCount);
  }
  if (term.marginAdjustment !== undefined) {
    updates.push('margin_adjustment = ?');
    values.push(term.marginAdjustment);
  }
  if (term.adjustmentType !== undefined) {
    updates.push('adjustment_type = ?');
    values.push(term.adjustmentType);
  }
  if (term.isActive !== undefined) {
    updates.push('is_active = ?');
    values.push(term.isActive ? 1 : 0);
  }

  values.push(id);

  const stmt = db.prepare(`UPDATE settlement_terms SET ${updates.join(', ')} WHERE id = ?`);
  stmt.run(...values);

  return getSettlementTermById(id);
}

export function deleteSettlementTerm(id: string): boolean {
  if (!db) return false;
  const stmt = db.prepare('DELETE FROM settlement_terms WHERE id = ?');
  const result = stmt.run(id);
  return result.changes > 0;
}

// Transaction operations
export function createTransaction(transaction: Omit<ExchangeTransaction, 'id'>): ExchangeTransaction {
  if (!db) throw new Error('Database not initialized');
  
  const id = Date.now().toString();
  const stmt = db.prepare(`
    INSERT INTO exchange_transactions (
      id, customer_id, base_currency, quote_currency, side, base_amount, quote_amount,
      exchange_rate, settlement_term_id, pair_margin, level_margin, settlement_margin,
      total_margin, conversion_path, timestamp, status, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    id,
    transaction.customerId,
    transaction.baseCurrency,
    transaction.quoteCurrency,
    transaction.side,
    transaction.baseAmount,
    transaction.quoteAmount,
    transaction.exchangeRate,
    transaction.settlementTermId,
    transaction.marginBreakdown.pairMargin,
    transaction.marginBreakdown.levelMargin,
    transaction.marginBreakdown.settlementMargin,
    transaction.marginBreakdown.totalMargin,
    transaction.conversionPath ? JSON.stringify(transaction.conversionPath) : null,
    transaction.timestamp.getTime(),
    transaction.status,
    transaction.notes || null
  );

  return { ...transaction, id };
}

export function getTransactionsByCustomer(customerId: string): ExchangeTransaction[] {
  if (!db) return [];
  const rows = db.prepare('SELECT * FROM exchange_transactions WHERE customer_id = ? ORDER BY timestamp DESC').all(customerId);
  return rows.map((row: any) => ({
    id: row.id,
    customerId: row.customer_id,
    baseCurrency: row.base_currency,
    quoteCurrency: row.quote_currency,
    side: row.side,
    baseAmount: row.base_amount,
    quoteAmount: row.quote_amount,
    exchangeRate: row.exchange_rate,
    settlementTermId: row.settlement_term_id,
    marginBreakdown: {
      pairMargin: row.pair_margin,
      levelMargin: row.level_margin,
      ruleMargins: [],
      settlementMargin: row.settlement_margin,
      totalMargin: row.total_margin,
    },
    conversionPath: row.conversion_path ? JSON.parse(row.conversion_path) : undefined,
    timestamp: new Date(row.timestamp),
    status: row.status,
    notes: row.notes,
  }));
}

export function closeDatabase() {
  if (db) {
    db.close();
    db = null;
  }
}
